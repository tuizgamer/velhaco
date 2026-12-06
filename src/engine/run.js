// Uma partida = estado JSON puro. Toda mudança passa por apply(run, action), que valida a ação,
// registra em run.actions e devolve os quadros (frames) para a UI animar.
// Sem DOM, sem Math.random, sem Date: o servidor roda este mesmo código para validar replays.
import * as R from '../content/rules.js';
import { MODS, TEACHING } from '../content/mods.js';
import { hashSeed, int, shuffle } from './rng.js';
import { findShapes, gravity, growBoard, cellsOf, isFull } from './board.js';
import { scoreShape } from './score.js';

export const ENGINE_VERSION = '1.3.0';

const has = (run, id) => run.mods.includes(id);

function mkDeck(run) {
  const d = [];
  for (const c of R.COLORS) {
    for (const s of R.SYMBOLS) for (let k = 0; k < 3; k++) d.push({ c, s, n: int(run, 10) });
    d.push({ c, a: 'skip' }, { c, a: 'p2' });
  }
  for (let i = 0; i < 3; i++) d.push({ c: 'W', a: 'wild' }, { c: 'W', a: 'clear' });
  return shuffle(run, d);
}
function draw(run) {
  if (!run.deck.length) run.deck = mkDeck(run);
  return run.deck.pop();
}
function fill(run) {
  while (run.hand.length < R.HAND_SIZE) run.hand.push(draw(run));
}

function startBlind(run) {
  const m = has(run, 'big') ? 4 : 3;
  if (m !== run.size) { run.board = growBoard(run.board, run.size, m); run.size = m; }
  Object.assign(run, {
    moves: R.MOVES + (has(run, 'mv') ? 2 : 0),
    placed: 0,
    disc: R.DISCARDS + (has(run, 'dc') ? 2 : 0),
    grav: false,
    target: R.TARGETS[run.blind],
    phase: 'play',
  });
  fill(run);
}

export function createRun(seed) {
  const run = {
    v: ENGINE_VERSION, seed, rng: hashSeed(seed), actions: [],
    size: 3, blind: 0, coins: 0, mods: [], score: 0,
    deck: [], hand: [], board: Array(9).fill(null),
    offer: [], gain: 0, tutorial: false, best: 0, // best = maior forma feita (nº de cartas)
    moves: 0, placed: 0, disc: 0, grav: false, target: 0, phase: 'play', // preenchidos por startBlind
  };
  run.deck = mkDeck(run);
  startBlind(run);
  return run;
}

// Forma, pontua, some, gravidade, repete (cascata). Cada passo vira um frame para a UI.
function resolve(run) {
  const frames = [], log = [];
  if (run.grav) gravity(run.board, run.size);
  run.grav = false;
  for (let lvl = 0; ; lvl++) {
    const shapes = findShapes(run.board, run.size);
    if (!shapes.length) break;
    const clr = new Set(), pops = {}, shp = [];
    for (const sh of shapes) {
      const r = scoreShape(run.board, run.size, sh, lvl, run.mods);
      run.score += r.pts;
      log.push(r.text);
      pops[sh.idx[0]] = '+' + r.pts;
      shp.push({ k: sh.k, at: sh.idx[0], steps: r.steps, chips: r.chips, mult: r.mult, pts: r.pts });
      cellsOf(sh).forEach(i => clr.add(i));
      run.best = Math.max(run.best, cellsOf(sh).length);
    }
    frames.push({ board: run.board.slice(), clr: [...clr], pops, shapes: shp, lvl, score: run.score, wait: 600 });
    clr.forEach(i => (run.board[i] = null));
    gravity(run.board, run.size);
    frames.push({ board: run.board.slice(), score: run.score, wait: 250 });
  }
  return { frames, log };
}

const stuck = run => isFull(run.board) && !run.hand.some(h => h.a === 'clear') && !run.disc;

function endTurn(run) {
  run.moves--;
  run.placed = 0;
  if (!run.tutorial) fill(run);
  const res = resolve(run);
  res.resolved = true;
  if (run.tutorial) return res;
  if (run.score >= run.target) win(run);
  else if (run.moves <= 0 || stuck(run)) run.phase = 'lost';
  return res;
}

function win(run) {
  if (run.blind === R.TARGETS.length - 1) { run.phase = 'victory'; return; }
  run.phase = 'shop';
  run.gain = R.BLIND_REWARD + run.moves;
  run.coins += run.gain;
  const ids = shuffle(run, MODS.filter(m => !has(run, m.id)).map(m => m.id));
  // 1ª loja da partida: garante um mod que ensina uma interação (PRD L4)
  const teach = run.blind === 0 && ids.find(id => TEACHING.includes(MODS.find(m => m.id === id).arch));
  const pick = ids.slice(0, R.SHOP_OFFERS);
  if (teach && !pick.includes(teach)) pick[R.SHOP_OFFERS - 1] = teach;
  run.offer = pick.map(id => ({ id, ok: 0 }));
}

const HANDLERS = {
  // { h: índice na mão, i: casa, wc?: cor do coringa }
  place(run, { h, i, wc }) {
    const card = run.hand[h];
    if (run.phase !== 'play' || !card || !(i >= 0 && i < run.board.length)) return null;
    if (card.a === 'clear') {
      if (!run.board[i]) return null;
      run.board[i] = null;
      run.grav = true;
    } else {
      if (run.board[i]) return null;
      if (card.a === 'wild' && !R.COLORS.includes(wc)) return null;
      run.board[i] = card.a === 'wild' ? { ...card, c: wc } : card;
    }
    run.hand.splice(h, 1);
    if (card.a === 'p2') for (let k = 0; k < 2; k++) if (run.hand.length < R.HAND_MAX) run.hand.push(draw(run));
    if (card.a !== 'skip') run.placed++;
    if (run.placed < R.CARDS_PER_TURN) return { frames: [], log: [] };
    return endTurn(run);
  },
  end(run) {
    if (run.phase !== 'play' || (!run.placed && !isFull(run.board))) return null;
    return endTurn(run);
  },
  discard(run, { h }) {
    if (run.phase !== 'play' || !run.hand[h] || !run.disc) return null;
    run.hand[h] = draw(run);
    run.disc--;
    if (!run.tutorial && stuck(run)) run.phase = 'lost';
    return { frames: [], log: [] };
  },
  buy(run, { o }) {
    const m = run.offer[o], mod = m && MODS.find(x => x.id === m.id);
    if (run.phase !== 'shop' || !mod || m.ok || run.coins < mod.cost) return null;
    run.coins -= mod.cost;
    run.mods.push(mod.id);
    m.ok = 1;
    return { frames: [], log: [] };
  },
  next(run) {
    if (run.phase !== 'shop') return null;
    run.blind++;
    startBlind(run);
    return { frames: [], log: [] };
  },
};

// Devolve null se a ação for inválida (nada muda), senão { frames, log, resolved? }.
export function apply(run, action) {
  const fn = HANDLERS[action && action.t];
  const res = fn ? fn(run, action) : null;
  if (res) run.actions.push(action);
  return res;
}

// Refaz a partida inteira. Lança erro na 1ª ação inválida (usado pelo servidor contra trapaça).
export function replay(seed, actions) {
  const run = createRun(seed);
  actions.forEach((a, k) => {
    if (!apply(run, a)) throw new Error(`ação inválida #${k}: ${JSON.stringify(a)}`);
  });
  return run;
}

// Desfaz a última carta jogada, só se a jogada (turno) ainda não terminou. Devolve a partida refeita ou null.
// Tutorial e menu DEV mexem no estado fora do log, então não dá para refazer: recusa.
export function undo(run) {
  const last = run.actions[run.actions.length - 1];
  if (run.tutorial || run.dev || run.phase !== 'play' || !last || last.t !== 'place') return null;
  const r = replay(run.seed, run.actions.slice(0, -1));
  return r.moves === run.moves ? r : null; // moves menor = a carta fechou a jogada e pontuou
}

export const isOver = run => run.phase === 'lost' || run.phase === 'victory';

// desafio diário: todo mundo joga a mesma seed no mesmo dia (UTC, formato AAAA-MM-DD)
export const dailySeed = day => 'D-' + day;
