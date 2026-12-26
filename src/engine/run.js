// Uma partida = estado JSON puro. Toda mudança passa por apply(run, action), que valida a ação,
// registra em run.actions e devolve os quadros (frames) para a UI animar.
// Sem DOM, sem Math.random, sem Date: o servidor roda este mesmo código para validar replays.
import * as R from '../content/rules.js';
import { DECKS } from '../content/decks.js';
import { ECO } from '../content/economy.js';
import { MODS, TEACHING, FINISHES, priceOf } from '../content/mods.js';
import { BOSSES } from '../content/bosses.js';
import { ladFx, clampLad, baseTarget, isEndlessVelha } from '../content/ladeira.js';
import { PASSIVAS } from '../content/passivas.js';
import { STOPS, EVENTS, EV as EVN, DIFICIL } from '../content/events.js';
import { hashSeed, int, shuffle } from './rng.js';
import { findShapes, descer, growBoard, cellsOf, isFull, isFixed, velaAcesa } from './board.js';
import { scoreShape, junta } from './score.js';
import { volta } from './baralho.js';

export const ENGINE_VERSION = '1.21.0';

const has = (run, id) => run.mods.some(m => m.id === id);
const passiva = (run, id) => (run.passiva === id ? PASSIVAS[id].n : 0); // tamanho do efeito, ou 0 se não é a escolhida
// T$ que a venda de uma Trapaça devolve (a UI mostra o mesmo valor)
export const sellValue = (run, m) => (has(run, 'reembolso') ? m.paid : Math.floor(m.paid / 2));

// Velhas (content/bosses.js): contexto de regra que findShapes/scoreShape precisam; a UI usa o mesmo nos previews
// Velha em efeito: a do desafio (run.boss) ou a da fase atual do mapa (run.pboss)
export const bossOf = run => run.pboss || run.boss; // Dona Risca (run.boss) tem a regra da Velha da fase (run.pboss)
const deckRules = run => DECKS[run.deckId || 'inicial'].rules;
export const rulesOf = run => ({ noDiag: bossOf(run) === 'reta', eclipse: bossOf(run) === 'eclipse', dull: bossOf(run) === 'desbotada' ? run.dull : undefined, lv: run.lv, monoX: deckRules(run).monoX, eq: deckRules(run).eq, orbita: deckRules(run).orbita, cadeia: deckRules(run).cadeia, vela: deckRules(run).vela, vale: (B, n, sh, rules) => scoreShape(B, n, sh, 0, run.mods, rules).pts });
// meta de uma fase no baralho da partida (Caos: +15 %)
// Ladeira: metas +x % (só quando há degrau, para lad 0 não mudar nem um número)
const sc = (v, pct) => (pct ? (v * (100 + pct)) / 100 : v);
export const targetOf = (run, b) => Math.round(sc(baseTarget(b, run.endless) * deckRules(run).tgt, ladFx(run.lad).tgt));
// meta da fase difícil: +30 % do degrau entre esta meta e a anterior
export const hardTarget = (b, m = 1, endless = false, pct = 0) => {
  const T = x => baseTarget(x, endless);
  return Math.round(sc(m * (T(b) + Math.round(DIFICIL.up * (T(b) - (b ? T(b - 1) : T(0))))), pct));
};
// fase 8 do mapa: a Velha final, que ninguém pula. Quem chega com pontos de sobra encontra uma meta mais alta
const velhaFinal = (run, b) => !!run.map && !run.endless && b === R.TARGETS.length - 1;
const calcMeta = (run, b, hard) => {
  if (hard) return hardTarget(b, deckRules(run).tgt, run.endless, ladFx(run.lad).tgt);
  const T = targetOf(run, b);
  return velhaFinal(run, b) ? Math.max(T, run.score + Math.round(R.VELHA_FINAL * (T - targetOf(run, b - 1)))) : T;
};
// meta da fase b do mapa (difícil ou não), igual à que startBlind usa: a UI mostra no mapa. A da Velha final fica fixada ao entrar nela
export const phaseTarget = (run, b, hard) => (velhaFinal(run, b) && b === run.blind ? run.target : calcMeta(run, b, hard));

// ids de carta especial válidos nos espaços do baralho: 'x+' = versão fundida (3 iguais)
export const SPECIALS = ['ouro', 'vidro', 'pedra', 'ouro+', 'vidro+'];
// Cartas comuns do baralho escolhido (DECKS[id].comp) + exatamente as especiais de run.specials (as numeradas ganham `e`, a Pedra é carta extra)
function mkDeck(run) {
  const { cols, fixas, rep, skip, p2, wild, clear, pedra = 0, extra } = DECKS[run.deckId].comp, d = [];
  for (const c of cols) {
    if (fixas) [...fixas[c]].forEach((s, n) => d.push({ c, s, n }));
    for (const s of R.SYMBOLS) for (let k = 0; k < rep; k++) d.push({ c, s, n: int(run, 10) });
    for (let k = 0; k < skip; k++) d.push({ c, a: 'skip' });
    for (let k = 0; k < p2; k++) d.push({ c, a: 'p2' });
  }
  for (let i = 0; i < wild; i++) d.push({ c: 'W', a: 'wild' });
  for (let i = 0; i < clear; i++) d.push({ c: 'W', a: 'clear' });
  for (let i = 0; i < pedra; i++) d.push({ a: 'pedra' });
  for (let i = 0; i < extra; i++) d.push({ c: cols[i % cols.length], s: R.SYMBOLS[(i >> 2) % 4], n: int(run, 10) });
  const nums = d.flatMap((c, i) => (c.s ? [i] : []));
  for (const e of run.specials) {
    if (e === 'pedra') { d.push({ a: 'pedra' }); continue; }
    const k = int(run, nums.length), [i] = nums.splice(k, 1);
    d[i] = { ...d[i], e };
  }
  return shuffle(run, d);
}
function draw(run) {
  if (!run.deck.length) { // monte vazio: embaralha as usadas, com as melhoradas e as ganhas (sem usadas, só no treino e nos testes)
    run.deck = run.usadas.length ? shuffle(run, run.usadas) : mkDeck(run);
    run.usadas = [];
  }
  return run.deck.pop();
}
// a carta saiu de jogo (pontuou, Limpar ou descarte): volta como era quando o monte acabar. Gelo não é carta
function usar(run, c) {
  if (!isFixed(c) || c.a) run.usadas.push(volta(c));
}
function fill(run) {
  while (run.hand.length < R.HAND_SIZE) run.hand.push(draw(run));
}

function startBlind(run, node) {
  run.pboss = (node && node.boss) || run.ordem?.[run.blind] || null;
  run.hard = !!node && node.k === 'dificil';
  const bs = bossOf(run), nd = run.map ? run.map.nd : 0;
  if (run.map) run.map.nd = 0;
  const fx = ladFx(run.lad), m = has(run, 'big') ? 4 : 3;
  if (m !== run.size) { run.board = growBoard(run.board, run.size, m); run.size = m; }
  if (bs === 'gelo' || run.board.some(c => isFixed(c) && !c.a)) { // some o gelo anterior (também ao sair da fase do Gelo no mapa)
    run.board = run.board.map(c => (isFixed(c) && !c.a ? null : c)); // só o gelo some; a Pedra fica
  }
  if (bs === 'gelo') { // põe 2 blocos fixos em casas vazias sorteadas
    const free = run.board.flatMap((c, i) => (c ? [] : [i]));
    for (let k = 0; k < 2 && free.length; k++) run.board[free.splice(int(run, free.length), 1)[0]] = { x: 1 };
  }
  const { cols } = DECKS[run.deckId].comp; // só cores que o baralho tem (o Monocromo tem 2)
  run.dull = bs === 'desbotada' ? cols[int(run, cols.length)] : null;
  Object.assign(run, {
    moves: Math.max(1, Math.floor((R.MOVES + (has(run, 'mv') ? R.MV_EXTRA : 0) - fx.moves) / (bs === 'pressa' ? 2 : 1))) + (run.blind === R.TARGETS.length - 1 ? passiva(run, 'toco') : 0), // Pressa: metade; a jogada da passiva vem depois, inteira
    disc: Math.max(0, R.DISCARDS + (has(run, 'dc') ? 2 : 0) + (bs ? passiva(run, 'manga') : 0) + nd - fx.disc),
    target: calcMeta(run, run.blind, run.hard),
    phase: 'play',
  });
  fill(run);
}

// Contadores para os Números (meta/numeros.js). Só contam; não mudam regra nem pontuação. Vivem no estado, então o replay os refaz.
// sh = formas por nome interno; cards = cartas jogadas; disc = descartes; big = maior pontuação numa jogada; casc = maior cascata (nº de rodadas);
// gold = T$ da Dourada; glass = Vidros quebrados; moldes/rr/trades = compras de Molde, rerrolagens, compras+vendas de Trapaça; stops/evs = paradas do mapa e opções de evento; mb = Trapaças compradas por id;
// mono/rb = formas de 1 Família / de 4 Famílias; zc = Z feitos em cascata; maxc = mais T$ que o jogador segurou (Conquistas e Trapaças, E4 3/3)
const mkStats = () => ({ sh: {}, cards: 0, disc: 0, big: 0, casc: 0, gold: 0, glass: 0, moldes: 0, rr: 0, trades: 0, stops: 0, evs: 0, mb: {}, mono: 0, rb: 0, zc: 0, maxc: 0 });

export function createRun(seed, opts = {}) {
  const run = {
    v: ENGINE_VERSION, seed, rng: hashSeed(seed), actions: [], boss: opts.boss || null, dull: null, // boss = id da Velha do desafio
    lad: opts.boss || opts.endless ? 0 : clampLad(opts.lad), endless: !!opts.endless && !opts.boss, // lad = degrau da Ladeira; endless = Feira sem fim (Desafios não usam nenhum)
    deckId: DECKS[opts.deck] ? opts.deck : 'inicial', specials: (opts.specials ?? ECO.GIFT.slots).filter(e => SPECIALS.includes(e)).slice(0, ECO.SLOTS), // baralho e especiais dos espaços (sem opts = presente inicial)
    size: 3, blind: 0, coins: 0, mods: [], lv: { Linha: 0, T: 0, Quadrado: 0, Z: 0 }, score: 0,
    pool: Array.isArray(opts.pool) ? [...new Set(opts.pool.filter(id => MODS.some(m => m.id === id)))].sort() : null, // Mascate só oferece estas Trapaças (null = todas); a UI passa as liberadas (E4 3/3)
    deck: [], usadas: [], hand: [], board: Array(9).fill(null),
    offer: [], rounds: 0, gain: 0, gains: { base: 0, moves: 0, interest: 0 }, bought: 0, rerolls: 0, tutorial: false, best: 0, // best = maior forma feita (nº de cartas)
    moves: 0, disc: 0, target: 0, phase: 'play', // preenchidos por startBlind
    st: mkStats(),
    passiva: Object.hasOwn(PASSIVAS, opts.passiva) ? opts.passiva : null, gratis: 0, desconto: 0, // gratis = rerrolagens sem custo que restam; desconto = T$ a menos até a 1ª compra
  };
  run.coins = passiva(run, 'troco');
  run.gratis = passiva(run, 'conversa');
  run.desconto = passiva(run, 'pechincha');
  if (run.pool && !run.pool.length) run.pool = null;
  run.deck = mkDeck(run);
  if (run.boss === 'risca') run.ordem = mkOrdem(run); // só Dona Risca gasta RNG aqui: as outras partidas seguem iguais
  if ((opts.map || run.endless) && !opts.boss) run.map = mkMap(run); // a Feira sem fim sempre tem mapa (as Velhas vêm dele)
  startBlind(run, run.map && run.map.phases[0][0]);
  return run;
}

// Dona Risca: 8 fases sem mapa, cada uma com a regra de uma Velha. As 6 primeiras são todas, em ordem sorteada; a 7ª e a 8ª repetem duas diferentes entre si
const mkOrdem = run => { const ids = BOSSES.map(b => b.id); return [...shuffle(run, [...ids]), ...shuffle(run, ids).slice(0, 2)]; };
// Mapa (opts.map): 8 andares de fase + 7 intervalos com 2 paradas. Tudo sorteado no RNG da partida (replay reproduz).
const bossId = run => BOSSES[int(run, BOSSES.length)].id;
// andar do mapa: normal ou, do 3º em diante, 1 em 2 com uma opção difícil
const mkFloor = (run, f) => (f >= 2 && int(run, 2) ? [{ k: 'normal' }, { k: 'dificil', boss: bossId(run) }] : [{ k: 'normal' }]);
// as 2 paradas de um intervalo, sorteadas por peso; loja = uma delas é o Mascate (1º intervalo: é a loja que ensina)
function mkStops(run, loja) {
  const pool = Object.keys(STOPS), pick = [];
  for (let k = 0; k < 2; k++) {
    let x = int(run, pool.reduce((a, id) => a + STOPS[id], 0));
    const id = pool.find(q => (x -= STOPS[q]) < 0);
    pick.push(id);
    pool.splice(pool.indexOf(id), 1);
  }
  if (loja && !pick.includes('mascate')) pick[1] = 'mascate';
  return pick;
}
function mkMap(run) {
  const last = R.TARGETS.length - 1, fx = ladFx(run.lad), phases = [[{ k: 'normal' }]], stops = [];
  for (let f = 1; f < last; f++) phases.push(mkFloor(run, f));
  const fb = fx.finalBoss; // Ladeira 3: a Velha da fase 8 sai só das difíceis
  phases.push([{ k: 'velha', boss: fb ? fb[int(run, fb.length)] : bossId(run) }]);
  for (let f = 0; f < last; f++) stops.push(mkStops(run, f === 0));
  for (let k = 0; k < fx.hard; k++) { // Ladeira 7: mais um andar com opção difícil (depois de tudo, para não mudar o resto do sorteio)
    const c = phases.flatMap((p, f) => (f >= 2 && f < last && p.length === 1 ? [f] : []));
    if (c.length) phases[c[int(run, c.length)]].push({ k: 'dificil', boss: bossId(run) });
  }
  // at = andar atual; step = 'stop' (escolhe a parada) | 'phase' (escolhe a próxima fase); pick/stop = escolhas feitas; nd = descartes da próxima fase; res = o que a parada deu
  return { phases, stops, at: 0, step: 'stop', pick: [0], stop: [], nd: 0, res: [] };
}
// Feira sem fim: ao vencer a fase b, o mapa ganha a parada seguinte e a fase b+1 (Velha a cada ENDLESS.velhaEvery)
function extendMap(run) {
  const M = run.map;
  while (M.stops.length <= run.blind) M.stops.push(mkStops(run));
  while (M.phases.length <= run.blind + 1) {
    const f = M.phases.length;
    M.phases.push(isEndlessVelha(f) ? [{ k: 'velha', boss: bossId(run) }] : mkFloor(run, f));
  }
}

// Forma, pontua, some, desce, repete (cascata). Cada passo vira um frame para a UI.
function resolve(run) {
  const frames = [], log = [];
  const rules = rulesOf(run);
  for (let lvl = 0; ; lvl++) {
    const shapes = findShapes(run.board, run.size, rules);
    if (!shapes.length) break;
    if (lvl > 0 && has(run, 'cofre')) run.coins += 1;
    const clr = new Set(), ctr = new Set(), pops = {}, shp = [], ag = [];
    run.st.casc = Math.max(run.st.casc, lvl + 1);
    for (const sh of shapes) {
      // Vidro: 1 em 4 (Vidro+: 1 em 8) quebra antes de pontuar (sem o ×2)
      const broken = new Set(cellsOf(sh).filter(i => /^vidro/.test(run.board[i].e) && int(run, run.board[i].e === 'vidro+' ? 8 : 4) === 0));
      const r = scoreShape(run.board, run.size, sh, lvl, run.mods, { ...rules, broken });
      r.ag.forEach(a => junta(ag, { ...a }));
      run.score += r.pts;
      run.coins += r.coins;
      run.st.sh[sh.k] = (run.st.sh[sh.k] | 0) + 1;
      run.st.glass += broken.size;
      const kc = new Set(cellsOf(sh).map(i => run.board[i].c)).size;
      if (kc === 1) run.st.mono++;
      if (kc === 4) run.st.rb++;
      if (sh.k === 'Z' && lvl > 0) run.st.zc++;
      run.st.gold += cellsOf(sh).reduce((a, i) => a + (run.board[i].e === 'ouro' ? 1 : run.board[i].e === 'ouro+' ? 2 : 0), 0);
      log.push(r.text);
      pops[sh.idx[0]] = '+' + r.pts;
      shp.push({ k: sh.k, at: sh.idx[0], steps: r.steps, chips: r.chips, mult: r.mult, pts: r.pts, cadeia: r.cadeia });
      cellsOf(sh).forEach(i => clr.add(i));
      if (sh.k === 'Contraste') sh.idx.forEach(i => ctr.add(i));
      run.best = Math.max(run.best, cellsOf(sh).length);
    }
    const cofre = lvl > 0 ? run.mods.findIndex(m => (m.id ?? m) === 'cofre') : -1;
    if (cofre >= 0) junta(ag, { i: cofre, op: 'T$', n: 1 });
    const sai = [...clr].filter(i => !velaAcesa(run.board[i], rules));
    frames.push({ board: run.board.slice(), clr: sai, ctr: [...ctr], pops, shapes: shp, ag, lvl, score: run.score });
    clr.forEach(i => {
      if (sai.includes(i)) { usar(run, run.board[i]); run.board[i] = null; }
      else run.board[i] = { ...run.board[i], u: 1 }; // a vela fica na casa, apagada: na próxima vez que pontuar, sai (por isso a cascata sempre acaba)
    });
    const caiu = descer(run.board, run.size, sai);
    frames.push({ board: run.board.slice(), caiu, score: run.score });
  }
  return { frames, log };
}

const stuck = run => isFull(run.board) && !run.hand.some(h => h.a === 'clear') && !run.disc;
// mesa vazia e mão só de Limpar: não há o que jogar. Sem trocas, ganha 1 (só acontece de verdade no Caos)
const soLimpar = run => run.hand.every(h => h.a === 'clear') && run.board.every(c => !c);
const destravar = run => { if (!run.tutorial && run.phase === 'play' && !run.disc && soLimpar(run)) run.disc = 1; };

// Fecha a jogada: completa a mão, pontua e vê se a fase acabou. free = não gasta jogada (Pular). Exportada só para os testes.
export function endTurn(run, free) {
  if (!free) run.moves--;
  if (!run.tutorial) fill(run);
  const s0 = run.score, res = resolve(run);
  run.st.big = Math.max(run.st.big, run.score - s0);
  res.resolved = true;
  if (run.tutorial) return res;
  if (run.score >= run.target) win(run);
  else if (run.moves <= 0 || stuck(run)) run.phase = 'lost';
  destravar(run);
  return res;
}

// Vitrine do Mascate: R.SHOP_OFFERS Trapaças (+ 1 Molde no fim) que o jogador ainda não tem, sorteadas por raridade
// (pesos em R.RARITY_W) e com o preço da fase. Só usa o RNG da partida, então o replay reproduz a vitrine.
function stock(run, first) {
  const w = R.RARITY_W[run.blind >= 3 ? 'late' : 'early'], n = R.SHOP_OFFERS - ladFx(run.lad).shop; // Ladeira 6: 1 oferta a menos
  const pool = MODS.filter(m => !has(run, m.id) && (!run.pool || run.pool.includes(m.id))), pick = [];
  while (pick.length < n && pool.length) {
    const rars = R.RARITIES.filter(r => pool.some(m => m.rarity === r)); // só raridades que ainda têm Trapaça
    let x = int(run, rars.reduce((a, r) => a + w[r], 0));
    const r = rars.find(q => (x -= w[q]) < 0), c = pool.filter(m => m.rarity === r), m = c[int(run, c.length)];
    pick.push(m);
    pool.splice(pool.indexOf(m), 1);
  }
  // 1ª loja da partida: garante um mod comum que ensina uma interação (PRD L4)
  if (first && run.blind === 0 && !pick.some(m => TEACHING.includes(m.arch))) {
    const t = pool.filter(m => m.rarity === 'comum' && TEACHING.includes(m.arch));
    if (t.length) pick[n - 1] = t[int(run, t.length)];
  }
  const preco = p => Math.max(1, p - run.desconto); // o desconto já sai na etiqueta; na próxima vitrine ele não existe mais
  const offers = pick.map(m => {
    let x = int(run, 100), fin = 'base'; // sempre 1 sorteio por oferta, para a vitrine não depender do acabamento
    for (const f of Object.keys(R.FINISH_ODDS)) if ((x -= R.FINISH_ODDS[f]) < 0) { fin = f; break; }
    return { id: m.id, fin, price: preco(priceOf(m, run.blind + 1) + FINISHES[fin].cost), ok: 0 };
  });
  // 4ª oferta: um Molde (sobe o nível de uma forma). Não ocupa espaço de Trapaça; sorteio depois das Trapaças.
  offers.push({ molde: R.MOLDES[int(run, R.MOLDES.length)], price: preco(Math.round(R.MOLDE_BASE * (1 + R.PRICE_STEP * run.blind))), ok: 0 });
  return offers;
}
// Abre o Mascate: uma rodada = 1 compra, e o rerrolar volta a T$1. rounds = rodadas de seleção desta visita (1 por fase vencida).
export function openShop(run, rounds = 1) {
  run.rounds = rounds;
  run.phase = 'shop';
  run.bought = 0;
  run.rerolls = 0;
  run.offer = stock(run, true);
}

// T$ do próximo rerrolar (a UI mostra o mesmo valor)
export const rerollCost = run => (run.gratis ? 0 : R.REROLL_BASE + run.rerolls);

function win(run) {
  const last = R.TARGETS.length - 1;
  if (run.blind === last && !run.endless) { run.phase = 'victory'; return; }
  // juros sobre o que o jogador guardou ANTES desta recompensa
  const interest = Math.floor(Math.min(has(run, 'agio') ? R.INTEREST_CAP_AGIO : R.INTEREST_CAP, Math.floor(run.coins / R.INTEREST_EVERY)) * ladFx(run.lad).interest); // Ladeira 2: metade dos juros
  const moves = Math.floor(run.moves / R.MOVES_PER_COIN) * (has(run, 'bolso') ? 2 : 1);
  const extra = run.hard ? DIFICIL.reward : 0;
  // os pontos já batem a meta das próximas fases: passa todas agora, com o prêmio de cada uma e um bônus
  let pulo = 0;
  while ((run.blind < last || run.endless) && !velhaFinal(run, run.blind + 1) && run.score >= targetOf(run, run.blind + 1)) {
    if (run.map) { if (run.endless) extendMap(run); run.map.stop[run.blind] = -1; run.map.pick[run.blind + 1] = 0; }
    run.target = targetOf(run, ++run.blind);
    pulo++;
  }
  if (run.map) run.map.at = run.blind;
  const bonus = pulo * (R.BLIND_REWARD + R.SKIP_BONUS);
  // o que o Bolso e o Ágio renderam, já dentro de moves e interest (o extrato separa em linhas com o nome)
  const bolso = has(run, 'bolso') ? moves / 2 : 0;
  const agio = interest - Math.floor(Math.min(R.INTEREST_CAP, Math.floor(run.coins / R.INTEREST_EVERY)) * ladFx(run.lad).interest);
  run.gains = { base: R.BLIND_REWARD, moves, interest, ...(extra ? { extra } : {}), ...(pulo ? { pulo, bonus } : {}), ...(bolso > 0 ? { bolso } : {}), ...(agio > 0 ? { agio } : {}) };
  run.gain = R.BLIND_REWARD + moves + interest + extra + bonus;
  run.coins += run.gain;
  if (pulo && run.blind === last && !run.endless) { run.phase = 'victory'; return; }
  if (run.map) {
    if (run.endless) extendMap(run);
    Object.assign(run, { phase: 'map', offer: [] }); Object.assign(run.map, { step: 'stop', res: [] });
  }
  if (!run.map || pulo) openShop(run, 1 + pulo); // pulou fase: o Mascate é garantido, com 1 rodada por fase vencida
}

// Efeitos dos eventos: ok = a opção está liberada; go = aplica e devolve os itens para a UI mostrar (map.res)
const cheap = run => run.mods.reduce((b, m, i) => (m.id !== 'big' && (b < 0 || m.paid < run.mods[b].paid) ? i : b), -1); // Trapaça mais barata (a 4x4 não sai)
const plain = run => run.deck.flatMap((c, i) => (c.s && !c.e ? [i] : []));
const molde = (run, n, k = R.MOLDES[int(run, R.MOLDES.length)]) => ((run.lv[k] += n), { k: 'lv', m: k, n });
const gild = (run, e = 'ouro') => { const l = plain(run), i = l[int(run, l.length)]; run.deck[i] = { ...run.deck[i], e }; return { k: 'card', e }; };
const pay = (run, n) => ((run.coins -= n), { k: 'coins', n: -n });
const EV = {
  troca: [{ ok: r => cheap(r) >= 0, go: r => (r.mods.splice(cheap(r), 1), (r.coins += EVN.troca), [{ k: 'coins', n: EVN.troca }]) }, { ok: r => cheap(r) >= 0, go: r => (r.mods.splice(cheap(r), 1), [molde(r, 1)]) }],
  ourives: [{ ok: r => plain(r).length > 0, go: r => (r.map.nd--, [gild(r), { k: 'disc', n: -1 }]) }, { ok: r => plain(r).length > 0 && r.coins >= EVN.ourives, go: r => [pay(r, EVN.ourives), gild(r)] }],
  afiador: [{ ok: r => r.coins >= EVN.afiador[0], go: r => [pay(r, EVN.afiador[0]), molde(r, 1)] }, { ok: r => r.coins >= EVN.afiador[1], go: r => [pay(r, EVN.afiador[1]), molde(r, 2)] }],
  banco: [{ ok: () => 1, go: r => (r.map.nd++, [{ k: 'disc', n: 1 }]) }, ...R.MOLDES.map(k => ({ ok: () => 1, go: r => [molde(r, 1, k)] }))],
};
// Tesouro: 1 nível de Molde ou 1 carta especial (Dourada/Vidro) em posição aleatória do baralho
function treasure(run) {
  if (int(run, 2)) return [molde(run, 1)];
  const e = ['ouro', 'vidro'][int(run, 2)];
  const { cols, fixas } = DECKS[run.deckId].comp; // só Famílias que o baralho tem
  const lugar = int(run, run.deck.length + 1), c = cols[int(run, cols.length)], s = R.SYMBOLS[int(run, 4)], n = int(run, 10);
  run.deck.splice(lugar, 0, { c, s: fixas ? fixas[c][n] : s, n, e }); // nas cartas fixas, o Tipo é o do desenho
  return [{ k: 'card', e }];
}

const HANDLERS = {
  // { h: índice na mão, i: casa, wc?: cor do coringa }
  place(run, { h, i, wc }) {
    const card = run.hand[h];
    if (run.phase !== 'play' || !card || !(i >= 0 && i < run.board.length)) return null;
    if (card.a === 'clear') {
      if (!run.board[i]) return null;
      usar(run, run.board[i]);
      usar(run, card);
      run.board[i] = null;
    } else {
      if (run.board[i]) return null;
      if (card.a === 'wild' && !R.COLORS.includes(wc)) return null;
      run.board[i] = card.a === 'wild' ? { ...card, c: wc } : card.a === 'pedra' ? { x: 1, a: 'pedra' } : card; // Pedra vira bloco fixo
    }
    run.hand.splice(h, 1);
    run.st.cards++;
    if (card.a === 'p2') for (let k = 0; k < 2; k++) if (run.hand.length < R.HAND_MAX) run.hand.push(draw(run));
    return endTurn(run, card.a === 'skip'); // cada carta é uma jogada
  },
  discard(run, { h }) {
    if (run.phase !== 'play' || !run.hand[h] || !run.disc) return null;
    usar(run, run.hand[h]);
    run.hand[h] = draw(run);
    run.disc--;
    run.st.disc++;
    if (bossOf(run) === 'ladra') run.coins = Math.max(0, run.coins - 1);
    if (!run.tutorial && stuck(run)) run.phase = 'lost';
    destravar(run);
    return { frames: [], log: [] };
  },
  buy(run, { o }) {
    const m = run.offer[o];
    if (run.phase !== 'shop' || !m || m.ok || run.bought || (!m.molde && run.mods.length >= R.MAX_MODS) || run.coins < m.price) return null;
    run.coins -= m.price;
    run.desconto = 0;
    if (m.molde) { run.lv[m.molde]++; run.st.moldes++; }
    else { run.mods.push({ id: m.id, paid: m.price, fin: m.fin }); run.st.mb[m.id] = (run.st.mb[m.id] | 0) + 1; run.st.trades++; }
    run.bought = 1; // 1 compra por visita: as outras ofertas travam
    m.ok = 1;
    return { frames: [], log: [] };
  },
  reroll(run) {
    const cost = rerollCost(run);
    if (run.phase !== 'shop' || run.bought || run.coins < cost) return null;
    run.coins -= cost;
    if (run.gratis) run.gratis--; // a grátis não encarece a próxima
    else run.rerolls++;
    run.st.rr++;
    run.offer = stock(run, false);
    return { frames: [], log: [] };
  },
  // { m: índice em run.mods }. Devolve sellValue: metade do preço pago (tudo com o reembolso).
  sell(run, { m }) {
    const o = run.mods[m];
    if (run.phase !== 'shop' || !o || o.id === 'big') return null; // Mapa 4×4 não se vende: o tabuleiro não encolhe
    run.coins += sellValue(run, o);
    run.mods.splice(m, 1);
    run.st.trades++;
    return { frames: [], log: [] };
  },
  // { a, b }: troca duas Trapaças suas de lugar (elas agem na ordem de run.mods)
  order(run, { a, b }) {
    const { mods } = run;
    if (run.phase !== 'shop' || a === b || ![a, b].every(i => Number.isInteger(i) && mods[i])) return null;
    [mods[a], mods[b]] = [mods[b], mods[a]];
    return { frames: [], log: [] };
  },
  next(run) {
    if (run.phase !== 'shop') return null;
    if (run.rounds > 1) { openShop(run, run.rounds - 1); return { frames: [], log: [] }; } // próxima rodada de seleção
    run.rounds = 0;
    run.offer = [];
    run.bought = run.rerolls = 0;
    if (run.map) { run.phase = 'map'; run.map.step = 'phase'; run.map.stop[run.blind] ??= -1; return { frames: [], log: [] }; } // do Mascate volta ao mapa para escolher a fase
    run.blind++;
    startBlind(run);
    return { frames: [], log: [] };
  },
  // { no }: no mapa, 1º a parada (índice em map.stops[blind]), depois a próxima fase (índice em map.phases[blind + 1])
  go(run, { no }) {
    const M = run.map;
    if (run.phase !== 'map' || !M || !Number.isInteger(no)) return null;
    if (M.step === 'phase') {
      const node = M.phases[run.blind + 1][no];
      if (!node) return null;
      M.pick[++run.blind] = no;
      M.at = run.blind;
      startBlind(run, node);
      return { frames: [], log: [] };
    }
    const k = M.stops[run.blind][no];
    if (!k) return null;
    M.stop[run.blind] = no;
    run.st.stops++;
    M.step = 'phase';
    if (k === 'mascate') openShop(run);
    else if (k === 'tesouro') M.res = treasure(run);
    else { run.phase = 'event'; run.ev = k === 'banco' ? 'banco' : EVENTS[int(run, EVENTS.length)]; }
    return { frames: [], log: [] };
  },
  // { o }: opção do evento/Banco; -1 = seguir sem nada
  ev(run, { o }) {
    const E = run.phase === 'event' && EV[run.ev];
    if (!E || !Number.isInteger(o) || o < -1 || o >= E.length || (o >= 0 && !E[o].ok(run))) return null;
    if (o >= 0) run.st.evs++;
    run.map.res = o < 0 ? [] : E[o].go(run);
    run.phase = 'map';
    run.ev = null;
    return { frames: [], log: [] };
  },
};

// Devolve null se a ação for inválida (nada muda), senão { frames, log, resolved? }.
export function apply(run, action) {
  const fn = HANDLERS[action && action.t];
  const res = fn ? fn(run, action) : null;
  if (res) {
    run.actions.push(action);
    if (run.st) run.st.maxc = Math.max(run.st.maxc | 0, run.coins);
  }
  return res;
}

// Refaz a partida inteira. Lança erro na 1ª ação inválida (usado pelo servidor contra trapaça).
export function replay(seed, actions, opts) {
  const run = createRun(seed, opts);
  actions.forEach((a, k) => {
    if (!apply(run, a)) throw new Error(`ação inválida #${k}: ${JSON.stringify(a)}`);
  });
  return run;
}

// opção do evento atual está liberada? (UI)
export const evOk = (run, o) => !!(EV[run.ev] && EV[run.ev][o] && EV[run.ev][o].ok(run));
export const isOver = run => run.phase === 'lost' || run.phase === 'victory';

// desafio diário: todo mundo joga a mesma seed no mesmo dia (UTC, formato AAAA-MM-DD)
export const dailySeed = day => 'D-' + day;
