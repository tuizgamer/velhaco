// UI do jogo: desenha o estado do engine e transforma toques em ações. Não contém regra de jogo.
import './style.css';
import './ui/mapa.css';
import { ENGINE_VERSION, createRun, apply, isOver, findShapes, links, isFixed, cellsOf, isFull, isNum, allDiff, contrasteGaps, scoreShape, defeatTip, undo, shapeName, rulesOf, cardsPerTurn, bossOf, phaseTarget, targetOf, SPECIALS, evOk, sellValue } from './engine/index.js';
import { t, setLang, getLang } from './i18n.js';
import * as R from './content/rules.js';
import { MODS, modById, RARITY, FINISHES } from './content/mods.js';
import { BOSSES, bossById } from './content/bosses.js';
import { EV as EVN, DIFICIL } from './content/events.js';
import { DECKS, DECK_IDS } from './content/decks.js';
import { ECO } from './content/economy.js';
import { DEGREES, ladRules, ladFx } from './content/ladeira.js';
import { ACH, TIERS, EXCL } from './content/conquistas.js';
import { MOD_LOCKS } from './content/desbloqueios.js';
import * as CON from './meta/conquistas.js';
import * as COL from './meta/colecao.js';
import * as ARM from './meta/armazem.js';
import * as NUM from './meta/numeros.js';
import { TUTORIAL, TUTORIAL_RUN } from './content/tutorial.js';
import { snd, sound, toggleMute, vol, setSfxVol } from './ui/sound.js';
import { music, syncMusic, setMusicVol } from './ui/music.js';

const $ = id => document.getElementById(id);
const ANIM_KEY = 'velhaco.anim', VIB_KEY = 'velhaco.vib';
const anim = () => localStorage.getItem(ANIM_KEY) ?? '1'; // '1' | '2' | '0' (pular)
const speed = () => +anim() || 1;
let tap = false; // toque durante a animação pula para o fim
const skipping = () => tap || anim() === '0'; // PULAR mostra o estado final na hora
const sleep = t => (skipping() ? Promise.resolve() : new Promise(r => setTimeout(r, t / speed())));
const vib = p => { if (localStorage.getItem(VIB_KEY) !== '0' && navigator.vibrate) navigator.vibrate(p); };
const live = t => { const e = $('live'); e.textContent = ''; setTimeout(() => (e.textContent = t), 50); };
const ICO = (n, c = 'ic') => `<img class="${c}" src="/icons/ICO-${n}.png" alt="">`;
// verso: o do Tipógrafo equipado (b) vale sobre o do baralho
const verso = (id, b = col.backs.eq) => (b ? `<i class="pv vb-${b}"></i>` : id === 'inicial' ? '<img src="/brand/VERSO-1.png" alt="">' : '<i class="pv"></i>');
// carta de exemplo de cada especial (espaços do baralho, mesa de montagem, ficha)
const spCard = id => (id === 'pedra' ? { a: 'pedra' } : { c: id[0] === 'o' ? 'Y' : 'B', s: id[0] === 'o' ? 'a' : 'c', n: 7, e: id });
const symI = s => `<i class="mn in mn-${s}"></i>`;
const cardName = c => (c.x ? t(c.a ? 'card.' + c.a : 'card.ice') : c.a ? t('act.' + c.a) : `${t('color.' + c.c)}, ${t('sym.' + c.s)}, ${c.n}${c.e ? ', ' + t('card.' + c.e) : ''}`);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
addEventListener('pointerdown', () => { tap = true; });
// tremor da tela proporcional ao valor; slam = pancada maior quando o Xis entra
function shake(px, slam) {
  if (still || skipping()) return;
  const e = $('bw');
  e.style.setProperty('--sh', px + 'px');
  e.classList.remove('shk', 'slam');
  void e.offsetWidth;
  e.classList.add(slam ? 'slam' : 'shk');
}
// conta o placar até o valor final; cresce e esquenta com o ganho
async function countUp(from, to, gain) {
  const e = $('sc');
  if (!e || still || skipping() || to <= from) return;
  const g = Math.min(1, gain / 300), ms = (350 + 450 * g) / speed(), t0 = performance.now();
  e.style.color = `hsl(${40 - 40 * g},100%,${60 - 5 * g}%)`;
  e.style.transform = `scale(${1 + 0.5 * g})`;
  for (let t; (t = (performance.now() - t0) / ms) < 1 && !skipping();) {
    e.textContent = Math.round(from + (to - from) * t) + '/' + run.target;
    await sleep(16);
  }
  e.textContent = to + '/' + run.target;
  await sleep(120);
  e.style.color = e.style.transform = '';
}
// 4–8 quadradinhos na cor da carta saem da casa e somem. Nós soltos no body: sobrevivem ao render() e se removem sozinhos.
function burst(f) {
  if (still || skipping()) return;
  const bd = $('bd');
  for (const i of f.clr) {
    const el = bd.children[i], c = f.board[i];
    if (!el || !c) continue;
    const r = el.getBoundingClientRect();
    for (let k = 0, n = 4 + Math.floor(Math.random() * 5); k < n; k++) { // Math.random só na UI, nunca no engine
      const p = document.createElement('u'), a = Math.random() * 6.28, d = 30 + Math.random() * 40;
      p.className = 'pt k' + c.c;
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 15}px`;
      p.style.animationDuration = 0.6 / speed() + 's';
      p.onanimationend = () => p.remove();
      document.body.append(p);
    }
  }
}
// perto da meta (menos de 10 % faltando), ainda sem bater
const near = (sc = run.score) => run.phase === 'play' && !run.tutorial && sc < run.target && sc >= run.target * 0.9;
// mostra os passos da conta de cada forma, um por vez, com som subindo de tom
async function playSteps(f) {
  if (anim() === '0') return;
  const lines = f.shapes.map(s => [...s.steps, `O${s.chips}×X${s.mult}`]);
  const ms = f.lvl ? 90 : 150;
  for (let k = 0; k < Math.max(...lines.map(l => l.length)); k++) {
    ui.pops = {};
    let pts = 0, slam = false;
    f.shapes.forEach((s, j) => {
      const l = lines[j];
      ui.pops[s.at] = l[Math.min(k, l.length - 1)];
      if (k === l.length - 1) { slam = true; pts += s.pts; }
    });
    render();
    snd('tick', k + f.lvl * 2);
    shake(slam ? 4 + Math.min(12, pts / 25) : 1 + k * 0.4, slam);
    await sleep(slam ? ms * 2 : ms);
  }
  ui.pops = null;
}
const SAVE_KEY = 'velhaco.run', CB_KEY = 'velhaco.cb';
const cb = () => localStorage.getItem(CB_KEY) === '1';

let run;
// estado só de tela (não vai para o replay)
let ui = { sel: null, wc: 'R', busy: false, tut: null, frame: null, log: [] };

// ---------- partida ----------
function randomSeed() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0].toString(36).toUpperCase().padStart(6, '0').slice(-6);
}
// Mapa só a partir da 2ª partida normal (velhaco.played); a 1ª fica linear
const PLAYED_KEY = 'velhaco.played', MAPINTRO_KEY = 'velhaco.mapintro';
const normalOpts = () => (localStorage.getItem(PLAYED_KEY) === '1' ? { map: true } : undefined);
function newGame(seed = randomSeed(), opts) {
  const prev = loadSave(); // partida salva e não terminada, trocada por esta = abandonada
  if (prev && !isOver(prev) && !prev.dev) endRun(prev, 'abandon', run && run.seed === prev.seed ? Date.now() - t0 : 0);
  run = createRun(seed, opts);
  toasted.clear();
  lastEnd = null;
  setNum(NUM.start(num, run));
  t0 = Date.now();
  undos = 0;
  ui = { sel: null, wc: 'R', busy: false, tut: null, frame: null, log: [t('msg.start')] };
  save();
  render();
}
// Banco do jogador (T$ que sobram no fim da partida). Só no navegador, fora do engine; partida DEV não conta.
const DECK_KEY = 'velhaco.deckseen', TUT_KEY = 'velhaco.tutdone', BANK_KEY = 'velhaco.bank', BOSS_KEY = 'velhaco.bosses', banked = new WeakSet();
const bank = () => +localStorage.getItem(BANK_KEY) || 0;
const setBank = n => localStorage.setItem(BANK_KEY, n);
// Coleção (src/meta/colecao.js): especiais e baralhos do jogador, no aparelho (velhaco.col)
let col = COL.load();
const setCol = s => { col = s; COL.save(col); };
let mode = 'normal', ladSel = null; // tela de baralho: 'normal' | 'inf' (Feira sem fim); degrau escolhido (null = o mais alto aberto)
// Números e Compêndio (src/meta/numeros.js, velhaco.num). t0/undos: duração e desfazer da partida em curso (medidos aqui, a UI passa para o record)
if (!col.nw && NUM.load().g.won) col = { ...col, nw: 1 }; // quem já tinha vencido antes da Ladeira não perde o acesso
let num = NUM.load(), nbTab = 'num', cpTab = 'card', t0 = Date.now(), undos = 0;
const setNum = s => { if (s !== num) { num = s; NUM.save(num); } };
const seeAll = (kind, ids) => setNum(ids.reduce((a, id) => NUM.see(a, kind, id), num));
const cardId = c => (c.a || (c.x ? '' : c.c));
const endRun = (r, outcome, ms) => { setNum(NUM.coin(NUM.record(num, r, outcome, { ms, day: ARM.utcDay(), undos }), 'run', outcome === 'abandon' || !COL.banks(r) ? 0 : r.coins)); undos = 0; }; // abandonada: os T$ não vão para o Banco
let armTab = 'deck', mesaBack = 'deck', cfm = null, caosNew = false; // aba do Armazém, volta da mesa, ação a confirmar, Caos recém-liberado
const curLad = () => Math.min(ladSel ?? 99, COL.ladMax(col, col.sel)); // degrau da Ladeira da próxima partida (só os abertos)
const endlessOpts = () => ({ ...COL.deckOpts(col), ...CON.poolOpts(col), map: true, endless: true });
const gameOpts = () => ({ ...normalOpts(), ...COL.deckOpts(col), ...CON.poolOpts(col), lad: curLad() }); // partida normal: mapa (2ª em diante) + baralho escolhido e seus espaços
const beaten = () => { try { const a = JSON.parse(localStorage.getItem(BOSS_KEY)); return Array.isArray(a) ? a.filter((id, i) => BOSSES.some(b => b.id === id) && a.indexOf(id) === i) : []; } catch { return []; } }; // só ids de Velha conhecidos
// Conquistas e Trapaças liberadas ao fim da partida (chamar logo depois de atualizar as Velhas vencidas); abandono nunca passa por aqui
let lastEnd = null; // { ach, unl, coins, of: partida }: o resumo que a tela de fim mostra
const toasted = new Set(); // conquistas já avisadas na partida em curso
function grantEnd(outcome) {
  const g = CON.finish(col, run, outcome, beaten().length);
  lastEnd = { ...g, of: run };
  if (g.st !== col) { setCol(g.st); setBank(bank() + g.coins); }
}
// aviso no canto por 2 s: não pausa nem bloqueia (aria-live polite). É só um aviso: a conquista sai ao fim da partida
function toast(msg) {
  const p = document.createElement('p');
  p.className = 'toast';
  p.textContent = msg;
  $('toasts').append(p);
  setTimeout(() => p.remove(), 2000);
}
function heads() {
  if (!run || run.tutorial || run.dev) return;
  for (const id of CON.earned(run, run.phase === 'victory', beaten().length, col)) if (!toasted.has(id)) { toasted.add(id); toast(t('toast.ach', { name: t(`ach.${id}.n`) })); }
}
function save() {
  if (!run || run.tutorial) return;
  let outcome = null;
  if (isOver(run) && !run.dev && !banked.has(run)) { banked.add(run); outcome = run.phase === 'victory' ? 'win' : 'loss'; if (COL.banks(run)) localStorage.setItem(BANK_KEY, bank() + run.coins); endRun(run, run.phase === 'victory' ? 'win' : 'loss', Date.now() - t0); if (run.phase === 'victory') setCol(COL.recordWin(col, run)); }
  if (run.phase === 'victory' && run.boss && !run.endless && !run.dev && !beaten().includes(run.boss)) { // 1ª vitória sobre a Velha: recompensa pendente (salva, não dá para rerrolar) e Caos
    const nb = [...beaten(), run.boss];
    localStorage.setItem(BOSS_KEY, JSON.stringify(nb));
    setCol(ARM.setPending(col, run.boss, run.seed));
    const u = COL.unlockDecks(col, nb.length);
    if (u !== col) { caosNew = true; setCol(u); }
  }
  if (outcome) grantEnd(outcome);
  if (isOver(run) && !run.boss && !run.dev) localStorage.setItem(PLAYED_KEY, '1');
  if (isOver(run)) localStorage.removeItem(SAVE_KEY);
  else localStorage.setItem(SAVE_KEY, JSON.stringify(run));
}
function loadSave() {
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (r && r.v === ENGINE_VERSION) return r;
  } catch {}
  localStorage.removeItem(SAVE_KEY); // save de outra versão do engine usaria regras erradas
  return null;
}

// Aplica uma ação no engine e anima os frames. onOk roda antes da animação.
async function act(action, onOk) {
  if (ui.busy) return null;
  const before = run.phase, s0 = run.score;
  const res = apply(run, action);
  if (!res) { snd('bad'); return null; }
  onOk && onOk();
  if (res.frames.length) {
    ui.busy = true;
    tap = false;
    let prev = s0, pb = null, scored = false;
    for (const f of res.frames) {
      ui.fall = !f.clr && pb && new Set(f.board.flatMap((c, i) => (c && pb[i] !== c ? [i] : [])));
      pb = f.board;
      ui.frame = f;
      ui.disp = prev;
      if (f.clr) {
        if (!scored) snd('score', f.lvl);
        if (f.ctr.length) snd('contraste');
        scored = scored || anim() === '0'; // PULAR: um som curto só
        vib(Array.from({ length: Math.min(5, 1 + Math.floor(f.shapes.reduce((a, x) => a + x.pts, 0) / 40)) * 2 - 1 }, (_, k) => (k % 2 ? 40 : 25)));
        music.lvl = f.lvl;
        burst(f);
        await playSteps(f);
      }
      ui.disp = null;
      render();
      if (f.clr) await countUp(prev, f.score, f.score - prev);
      prev = f.score;
      await sleep(f.wait);
    }
    ui.frame = ui.pops = ui.fall = null;
    ui.busy = false;
    music.lvl = 0;
  }
  if (res.resolved) {
    ui.log = res.log.length ? res.log : [t('msg.none')];
    live(res.frames.flatMap(f => f.shapes || []).map(x => `${shapeName(x.k)}: O ${x.chips} × X ${x.mult} = ${x.pts}`).join('. ') || t('msg.none'));
  }
  save();
  heads();
  render();
  music.near = near();
  if (run.phase !== before) showEnd();
  else if (res.resolved && near()) snd('beat'); // uma batida por jogada
  return res;
}

async function play(i) {
  if (ui.busy || ui.sel == null || run.phase !== 'play') return;
  const h = ui.sel, card = run.hand[h], T = ui.tut != null && TUTORIAL[ui.tut];
  if (T && (!T.go || card.id !== T.go[0] || i !== T.go[1])) {
    snd('bad');
    ui.log = [t('msg.hint')];
    return render();
  }
  const action = { t: 'place', h, i };
  if (card.a === 'wild') action.wc = ui.wc;
  const res = await act(action, () => { ui.sel = null; snd('place'); vib(15); live(t('live.place', { card: cardName(card), n: i + 1 })); });
  if (!res) return;
  if (!res.resolved) { ui.log = [t('msg.more')]; live(t('live.placed', { n: run.placed, max: cardsPerTurn(run) })); }
  if (ui.tut != null) {
    tutAdv();
    if (res.resolved && TUTORIAL[ui.tut].end) tutAdv();
  }
  render();
}

async function endTurn() {
  if (ui.tut != null && !TUTORIAL[ui.tut].end) {
    snd('bad');
    ui.log = [t('msg.tuthint')];
    return render();
  }
  const res = await act({ t: 'end' });
  if (res && ui.tut != null && TUTORIAL[ui.tut].end) { tutAdv(); render(); }
}

function doUndo() {
  const r = !ui.busy && ui.tut == null && undo(run);
  if (!r) return snd('bad');
  run = r;
  undos++;
  ui.sel = null;
  ui.log = [t('msg.undo')];
  save();
  render();
  snd('sel');
  live(t('live.undo'));
}

function discard() {
  if (ui.busy || ui.sel == null || (ui.tut != null && !TUTORIAL[ui.tut].ds)) return;
  const before = run.phase;
  if (!apply(run, { t: 'discard', h: ui.sel })) return;
  ui.sel = null;
  if (ui.tut != null) tutAdv();
  save();
  render();
  if (run.phase !== before) showEnd();
}

// ---------- tutorial ----------
function tutAdv() {
  ui.tut++;
  const T = TUTORIAL[ui.tut];
  if (T && T.fin) localStorage.setItem(TUT_KEY, '1');
  if (T && T.give) T.give.forEach(c => run.hand.push({ ...c }));
}
function startTut() {
  run = { ...createRun('tutorial'), ...structuredClone(TUTORIAL_RUN) };
  ui = { sel: null, wc: 'R', busy: false, tut: 0, frame: null, log: [''] };
  $('ov').hidden = true;
  render();
}

// ---------- desenho ----------
// Carta no estilo FRENTE-num / FRENTE-num-casa (cell) / FRENTE-acao. Tudo em CSS, 1 px de arte = --u.
const ACT_MN = { skip: 'skip', wild: 'wild', clear: 'clear' }, ACT_ART = { skip: '<i class="art px-chev"></i>', wild: '<i class="pa pa-star"></i>', clear: '<i class="pa pa-broom"></i>' };
function cardEl(c, cell) {
  if (c.a === 'pedra') return `<div class="pc"><div class="card kA a-pedra${cell ? ' cn' : ''}"><span class="wn"><i class="rock"></i></span>${cell ? '' : `<span class="fm">${t('lbl.pedra')}</span>`}</div></div>`;
  // visual novo das numeradas (arte em pixel art pintada pelo CSS); daltonico mantem o antigo
  if (R.CARD_ART_PX && !c.a && !c.x && !document.body.classList.contains('cb')) {
    const sy = { a: 'circulo', b: 'triangulo', c: 'quadrado', d: 'losango' }[c.s], n = c.n;
    const co = `<i class="pxc"><i class="pxn">${n}</i><i class="pxs tint p-${sy}"></i></i>`;
    return `<div class="pc"><div class="card px k${c.c} a-n${cell ? ' cn' : ''}${c.e ? ' se e-' + c.e.replace('+', '') + (c.e.endsWith('+') ? ' pl' : '') : ''}"><i class="pxb tint ${cell ? 'f-qua' : 'f-ret'}"></i>${co}<i class="pxm${sy === 'triangulo' ? ' tri' : ''}"><i class="pxg tint g-${sy}"></i><b class="nm" data-n="${n}">${n}</b></i>${co.replace('pxc', 'pxc br')}${c.e ? `<i class="sl" aria-hidden="true">${c.e[0] === 'o' ? '✦' : '◇'}${c.e.endsWith('+') ? '+' : ''}</i>` : ''}</div></div>`;
  }
  const a = c.a, k = a ? ACT_MN[a] : c.s, name = t(a ? 'act.' + a : 'color.' + c.c), big = a === 'p2' ? '+2' : String(c.n);
  const ty = a === 'p2' ? '<i class="ty t2">+2</i>' : `<i class="ty"><i class="mn mn-${k}"></i></i>`;
  const win = `<span class="wn">${a && a !== 'p2' ? ACT_ART[a] : `<b class="nm" data-n="${big}">${big}</b>`}</span>`;
  return `<div class="pc"><div class="card k${c.c} a-${a || 'n'}${cell ? ' cn' : ''}${c.e ? ' se e-' + c.e.replace('+', '') + (c.e.endsWith('+') ? ' pl' : '') : ''}">${ty}${a || cell ? '' : `<i class="vl">${c.n}</i>`}${win}${cell ? '' : `<span class="fm">${name}${a === 'p2' ? '' : `<i class="mn mn-${k}"></i>`}</span>`}${c.e ? `<i class="sl" aria-hidden="true">${c.e[0] === 'o' ? '✦' : '◇'}${c.e.endsWith('+') ? '+' : ''}</i>` : ''}</div></div>`;
}
function badges(B, n, i) {
  const c = B[i];
  if (!c) return '';
  let h = '';
  const r = (i / n) | 0, x = i % n;
  for (const [dr, dc, cl] of [[0, 1, 'lr'], [1, 0, 'lb'], [1, 1, 'lbr'], [1, -1, 'lbl']]) {
    const y = r + dr, z = x + dc;
    if (y >= n || z < 0 || z >= n) continue;
    const o = B[y * n + z];
    if (!o) continue;
    const t = links(c, o, rulesOf(run).dull), s = (t.c ? '+' : '') + (t.s ? '×' : '') + (t.n ? '=' : ''), ne = !s && isNum(c) && isNum(o) && allDiff([c, o]) && !(rulesOf(run).noDiag && dr && dc);
    if (s || ne) h += `<i class="lk ${cl}${ne ? ' nq' : ''}">${s || '≠'}</i>`;
  }
  return h;
}
// mostra que ligação a carta selecionada faria naquela casa vazia
function ghost(B, n, i, sel) {
  if (!sel || ui.busy || sel.a === 'clear' || sel.a === 'pedra') return '';
  const r = (i / n) | 0, x = i % n, me = sel.a === 'wild' ? { ...sel, c: ui.wc } : sel, ops = new Set();
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const y = r + dr, z = x + dc;
      if (y < 0 || y >= n || z < 0 || z >= n) continue;
      const o = B[y * n + z];
      if (!o) continue;
      const t = links(me, o, rulesOf(run).dull);
      if (t.c) ops.add('+');
      if (t.s) ops.add('×');
      if (t.n) ops.add('=');
    }
  return ops.size ? `<span class="gh">${[...ops].join('')}</span>` : '';
}

// balão de uma vez só: a 1ª vez que um ≠ aparece no tabuleiro
const CTR_KEY = 'velhaco.contraste';
function ctrBalloon() {
  localStorage.setItem(CTR_KEY, '1');
  const b = document.createElement('div');
  b.className = 'cbl';
  b.setAttribute('role', 'status');
  b.textContent = t('ctr.tip');
  b.onclick = () => b.remove();
  document.body.append(b);
  setTimeout(() => b.remove(), 8000);
}

function render() {
  const a = document.activeElement, d = a && a.dataset, fq = d && (d.i != null ? `#bd [data-i="${d.i}"]` : d.h != null ? `#hd [data-h="${d.h}"]` : d.k != null ? `#pk [data-k="${d.k}"]` : null);
  const n = run.size, F = ui.frame, B = F ? F.board : run.board, score = ui.disp ?? (F ? F.score : run.score);
  const sel = run.hand[ui.sel], T = ui.tut != null ? TUTORIAL[ui.tut] : null, hint = T && T.go ? T.go[1] : -1;
  const rl = rulesOf(run), pv = ui.busy ? [] : findShapes(B, n, rl), pre = new Set(pv.flatMap(cellsOf)), tg = {};
  const clr = new Set(F && F.clr ? F.clr : []), pops = ui.pops || (F && F.pops) || {};
  pv.forEach(sh => (tg[sh.idx[0]] ??= sh.k === 'Quadrado' ? '2×2' : sh.k === 'T' ? 'T' : sh.k === 'Z' ? 'Z' : sh.k === 'Contraste' ? '≠' : 'L' + sh.idx.length));
  // Contraste: casas vazias que fechariam um par "tudo diferente" (apagado) e as que a carta selecionada fecharia (acesa)
  const gaps = ui.busy ? [] : contrasteGaps(B, n, rl.noDiag), ce = new Set(gaps.map(g => g.cell));
  const lit = new Set(isNum(sel) && !ui.busy ? gaps.filter(g => allDiff([B[g.pair[0]], B[g.pair[1]], sel])).map(g => g.cell) : []);
  const cx = new Set(F && F.ctr ? F.ctr : []);
  if ($('scr').hidden) { // Compêndio: só o que apareceu de verdade (não o fundo da tela inicial)
    seeAll('card', [...run.hand, ...B].filter(Boolean).flatMap(c => [cardId(c), c.e]));
    seeAll('shape', pv.map(sh => sh.k));
    if (bossOf(run)) seeAll('boss', [bossOf(run)]);
  }

  $('st').innerHTML =
    `<div>${ICO('fase', 'ic s')}<small>${t('st.phase')}</small><b>${run.blind + 1}${run.endless ? '' : '/' + R.TARGETS.length}</b>${run.endless ? '<small class="ldh" aria-hidden="true">∞</small>' : ''}${run.lad ? `<small class="ldh" aria-label="${t('lad.hud.aria', { n: run.lad })}">${dig(t('lad.hud', { n: run.lad }))}</small>` : ''}${run.dev ? ' <small>DEV</small>' : ''}${run.map ? `<button class="p mpt" data-mp="1" aria-label="${t('mp.hud.aria')}">${t('mp.hud')}</button>` : ''}</div>` +
    `<div>${ICO('pontos', 'ic s')}<small>${t('st.score')}</small><b id="sc">${score}/${run.target}</b><i class="bar${near(score) ? ' near' : ''}"><i></i></i></div>` +
    `<div>${ICO('tostao', 'ic s')}<b>${run.coins}</b></div>` +
    (bossOf(run) ? `<div class="bt" title="${bossById(bossOf(run)).rule}" aria-label="${bossLine(run, 1, 1)}"><span aria-hidden="true">${bossLine(run)}</span></div>` : '');
  $('st').querySelector('.bar i').style.width = Math.min(100, Math.round((score / run.target) * 100)) + '%'; // via CSSOM: a CSP não libera style="" inline

  // máximos não ficam no engine: derivam de rules.js + mods (mesma conta do startBlind)
  const fx = ladFx(run.lad), bonus = id => (run.mods.some(m => m.id === id) ? 2 : 0);
  const mvMax = Math.max(run.moves, R.MOVES + bonus('mv') - fx.moves), dcMax = Math.max(run.disc, R.DISCARDS + bonus('dc') - fx.disc);
  const ctr = (cls, label, ico, left, max) =>
    `<div class="ct ${cls}${left === 1 ? ' last' : ''}${left === 0 ? ' zero' : ''}" role="group" aria-label="${t('hud.' + cls + '.aria', { left, max })}"><span class="cl">${ico}${label}</span><b class="cn" aria-hidden="true">${left}</b><span class="pp" aria-hidden="true">${Array.from({ length: max }, (_, k) => `<i class="${k < left ? 'on' : ''}"></i>`).join('')}</span></div>`;
  const hudH = ctr('mv', t('hud.mv'), ICO('jogadas', 'ic s'), run.moves, mvMax) + ctr('dc', t('hud.dc'), ICO('descartes', 'ic s'), run.disc, dcMax);
  if ($('hud').innerHTML !== hudH) $('hud').innerHTML = hudH; // só troca o DOM se mudou: o pulso da última não reinicia
  const cpt = cardsPerTurn(run), cp = Math.min(run.placed, cpt);
  $('cs').setAttribute('aria-label', t('cs.aria', { n: cp, max: cpt }));
  $('cs').innerHTML = `<span class="cl">${t('cs.label')}</span><span class="sl" aria-hidden="true">${Array.from({ length: cpt }, (_, k) => `<i class="${k < cp ? 'on' : ''}"></i>`).join('')}</span><b aria-hidden="true">${t('cs.n', { n: cp, max: cpt })}</b>`;

  const bd = $('bd');
  bd.style.setProperty('--n', n);
  bd.className = 'board' + (n > 3 ? ' b4' : '');
  bd.innerHTML = B.map((c, i) => {
    const tt = sel && !ui.busy && (sel.a === 'clear' ? c : !c);
    return `<button class="cell${c ? ' f' : ''}${tt ? ' tgt' : ''}${clr.has(i) ? ' clr' : ''}${cx.has(i) ? ' ctr' : ''}${lit.has(i) ? ' ctl' : ''}${ui.fall && ui.fall.has(i) ? ' fall' : ''}${pre.has(i) ? ' pre' : ''}${hint === i ? ' hint' : ''}" data-i="${i}" tabindex="${i === (ui.fc | 0) ? 0 : -1}" aria-label="${t('cell.aria', { r: ((i / n) | 0) + 1, c: (i % n) + 1, what: c ? cardName(c) : t('cell.empty') })}">` +
      `${isFixed(c) ? `<i class="${c.a ? 'rock' : 'ice'}"></i>` : c ? cardEl(c, true) + badges(B, n, i) : ghost(B, n, i, sel) + (ce.has(i) ? `<i class="ne${lit.has(i) ? ' on' : ''}">≠</i>` : '')}${tg[i] ? `<i class="tag">${tg[i]}</i>` : ''}${pops[i] ? `<em class="pop">${pops[i]}</em>` : ''}</button>`;
  }).join('') + (cx.size ? `<b class="cx" aria-hidden="true">${t('ctr.big')}</b>` : '');
  if (!ui.busy && ui.tut == null && !localStorage.getItem(CTR_KEY) && bd.querySelector('.ne,.nq')) ctrBalloon();

  for (const id of ['bw', 'hd', 'cs']) for (const k of DECK_IDS) $(id).classList.toggle('d-' + k, run.deckId === k); // estilo do baralho: mão, tabuleiro e pilha
  $('hd').style.setProperty('--n', run.hand.length);
  const pileH = `<div class="pile" role="img" aria-label="${t('pile.aria', { n: run.deck.length })}">${verso(run.deckId)}<b aria-hidden="true">${run.deck.length}</b></div>`;
  $('cs').insertAdjacentHTML('beforeend', pileH);
  $('hd').innerHTML = run.hand.map((c, i) =>
    `<button class="h${i === ui.sel ? ' sel' : ''}${T && T.go && c.id === T.go[0] ? ' hint' : ''}" data-h="${i}" aria-pressed="${i === ui.sel}" aria-label="${cardName(c)}">${cardEl(c.a === 'wild' && i === ui.sel ? { ...c, c: ui.wc } : c)}</button>`).join('') + pileH;

  $('pk').hidden = !(sel && sel.a === 'wild');
  $('msg').hidden = !$('pk').hidden;
  $('pk').innerHTML = `<b>${t('pk')}</b> ` + R.COLORS.map(k => `<button class="sw k${k}${ui.wc === k ? ' on' : ''}" data-k="${k}" aria-pressed="${ui.wc === k}" aria-label="${t('color.' + k)}"></button>`).join('');
  $('msg').innerHTML =
    (sel && !sel.a ? `<div>${t('msg.sel', { what: `${t('color.' + sel.c)} ${symI(sel.s)} ${sel.n}` })}</div>` : '') +
    (sel && (sel.e || sel.a === 'pedra') ? `<div>${t('hint.' + (sel.e || 'pedra'))}</div>` : '') +
    pv.slice(0, 2).map(sh => `<div><b>${t('msg.prev', { text: scoreShape(B, n, sh, 0, run.mods, rl).text })}</b></div>`).join('') +
    (pv.length ? `<div>${t('msg.ready')}</div>` : '') +
    ui.log.slice(0, 2).map(l => `<div>${l}</div>`).join('');

  $('ds').setAttribute('aria-label', t('aria.discsel', { n: run.disc }));
  $('ds').disabled = ui.busy || ui.sel == null || !run.disc;
  $('un').disabled = ui.busy || ui.tut != null || !undo(run);
  $('et').disabled = ui.busy || (!run.placed && !isFull(run.board));
  $('et').className = 'p' + (T && T.end ? ' hint' : '') + (run.placed && !$('et').disabled ? ' go' : '');
  $('ds').className = 'p ico' + (T && T.ds ? ' hint' : '');
  $('mu').firstElementChild.src = `/icons/ICO-som-${sound.muted ? 'desligado' : 'ligado'}.png`;
  syncMusic(run.phase);

  const co = $('coach');
  co.hidden = !T;
  if (T) co.innerHTML = T.t + (T.fin ? '<br><button class="p pri" data-nx="1">' + t('tut.go') + '</button>' : '');
  document.body.classList.toggle('tut', !!T);
  if (fq) document.querySelector(fq)?.focus({ preventScroll: true });
}

// ---------- caixas: fim de fase, Mascate, regras ----------
function box(cls, html) {
  $('ob').className = cls;
  $('ob').innerHTML = html;
  $('ov').hidden = false;
  $('ob').querySelector('button:not(:disabled)')?.focus();
}
// resumo do fim da partida: conquistas ganhas (com T$ e verso) e Trapaças liberadas
function endSum() {
  const g = lastEnd && lastEnd.of === run ? lastEnd : null;
  if (!g || (!g.ach.length && !g.unl.length)) return '';
  const row = id => { const a = CON.achById(id), n = TIERS[a.tier], name = t(`ach.${id}.n`); return `<li>${dig(a.verso ? t('end.ach.v', { name, n, v: t('arm.t.' + a.verso) }) : t('end.ach.row', { name, n }))}</li>`; };
  return `<div class="sum">${g.ach.length ? `<b>${t('end.ach')}</b><ul>${g.ach.map(row).join('')}</ul>` : ''}${g.unl.length ? `<ul>${g.unl.map(id => `<li>${esc(t('end.unl', { name: modById(id).name }))}</li>`).join('')}</ul>` : ''}</div>`;
}
function showEnd() {
  if (run.phase === 'play') return;
  const { miss, tip } = defeatTip(run), lost = run.phase === 'lost', last = run.phase === 'victory', rwd = last && run.boss && col.pend?.boss === run.boss;
  snd(lost ? 'lose' : 'win');
  vib(lost ? [200, 80, 200, 80, 300] : [100, 60, 100, 60, 100, 60, 300]);
  live(lost ? t('live.lost', { score: run.score, target: run.target }) : last ? t('live.win') : t('live.phase'));
  const rw = `<div class="rw"><div>${ICO('fase', 'ic s')}<small>${t('st.phase')}</small><b>${run.blind + 1}</b></div><div>${ICO('pontos', 'ic s')}<small>${t('st.score')}</small><b>${run.score}</b></div></div>`;
  box('box', lost
    ? `${ICO('a-velha', 'ic vel')}<p class="tt">${t('end.lost')}</p><p>${t('end.lost.s', { score: run.score, target: run.target, n: run.blind + 1 })}</p>${run.endless ? `<p>${t('end.inf', { n: run.blind + 1 })}</p>` : ''}<p class="why"><b>${miss === 1 ? t('end.miss1') : t('end.miss', { n: miss })}.</b><br>${tip}</p>${rw}${endSum()}<button class="p pri" data-act="new">${t('end.retry')}</button><button class="p" data-act="menu">${ICO('menu', 'ic s')}${t('end.menu')}</button>`
    : `<p class="tt ok${last ? ' tx' : ''}">${last ? t('end.vic') : t('end.ph')}</p><p>${t('end.total', { score: run.score, target: run.target })} ${last ? t('end.won', { n: R.TARGETS.length }) : t('end.reward', { gain: gainText() })}</p>${rwd && caosNew ? `<p class="why"><b>${t('rw.caos')}</b></p>` : ''}${endSum()}<button class="p pri" data-act="${rwd ? 'reward' : last ? 'new' : run.map ? 'map' : 'shop'}">${rwd ? t('rw.go') : last ? t('end.new') : run.map ? `${ICO('fase', 'ic s')}${t('end.map')}` : `${ICO('mascate', 'ic s')}${t('end.shop')}`}</button>`);
}
// confirmação própria (nunca window.confirm); a ação roda no SIM
function confirmBox(msg, fn) {
  cfm = fn;
  box('box cf', `<p>${msg}</p><button class="p pri" data-act="cfyes">${t('cf.yes')}</button><button class="p" data-act="cfno">${t('cf.no')}</button>`);
}
// recompensa da 1ª vitória sobre uma Velha: 3 opções fixas (semente = Velha + seed), vale 1
function rewardBox() {
  const p = col.pend;
  if (!p) return;
  box('box rwd', `<p class="tt ok sm">${t('rw.title')}</p><p>${t('rw.msg', { name: bossById(p.boss)?.name ?? '' })}</p><div class="rwc">${ARM.rewardChoices(p.boss, p.seed).map(id => `<button data-rw="${id}"><span class="ac">${cardEl(spCard(id))}</span><span class="rtx"><b>${t('card.' + id)}</b><small>${strip(t('hint.' + id))}</small></span></button>`).join('')}</div>`);
}
const gainText = () => {
  const g = run.gains;
  return t(g.extra ? 'gain.x' : 'gain', { base: g.base, moves: g.moves, interest: g.interest, extra: g.extra, gain: run.gain });
};
// Carta de Trapaça (FRENTE-trapaca): moldura na cor do arquétipo; raridade = rótulo + losangos + moldura; acabamento = efeito sob o texto + etiqueta.
const ARCH_K = { Família: 'R', Tipo: 'B', Valor: 'G', Posição: 'Y', Cascata: 'P', Economia: 'E', Regra: 'A', Geral: 'A' };
const RAR_N = { comum: 1, incomum: 2, raro: 3 };
const cap = t => t[0] + t.slice(1).toLowerCase();
const modIco = m => (m.glyph ? `<b class="gl">${m.icon}</b>` : `<i class="pa pa-t-${m.id}"></i>`); // sem sprite: glifo de texto
const finTag = fin => (fin && fin !== 'base' ? `<em class="ar">${FINISHES[fin].name}</em>` : '');
function trapCard(m, fin, price) {
  const f = fin && fin !== 'base' ? fin : '';
  return `<div class="tc k${ARCH_K[m.arch]} r-${m.rarity}${f ? ' f-' + f : ''}" aria-hidden="true"><i class="fx"></i><span class="tn${m.name.length > 10 ? ' l' : ''}">${m.name}</span><span class="tw">${modIco(m)}</span>` +
    `<span class="tr">${'<i class="mn mn-d"></i>'.repeat(RAR_N[m.rarity])} ${RARITY[m.rarity].name}</span><span class="ta">${t('arch.' + m.arch)}</span><span class="td">${m.desc}</span>${price == null ? '' : `<span class="tp">T$${price}</span>`}${f ? `<em class="tf">${FINISHES[f].name}</em>` : ''}</div>`;
}
// Ficha do baralho: carta de exemplo + o que olhar e como entra na conta (dados em content/decks.js)
function deckCard(id = 'inicial') {
  const d = DECKS[id], k = (a, f) => t(`deck.${a.own && f === 'conta' ? id : 'inicial'}.${a.nome}.${f}`);
  return `<div class="dk d-${id}"><b>${t('deck.title', { name: t(`deck.${id}.name`).toUpperCase() })}</b><div class="dr">${cardEl(d.sample)}<ul>` +
    d.attrs.map(a => `<li>${t('deck.li', { nome: t('arch.' + a.nome), onde: k(a, 'onde'), sinal: a.sinal, conta: k(a, 'conta') })}</li>`).join('') +
    `<li>${t(`deck.${id}.rule`)}</li><li>${t('deck.ctr')}</li></ul></div><div class="dr dsp">${cardEl({ ...d.sample, e: 'ouro' })}${cardEl({ c: 'B', s: 'c', n: 3, e: 'vidro' })}${cardEl({ a: 'pedra' })}<p>${t('deck.spec')}</p></div></div>`;
}
// 4ª oferta do Mascate: Molde (miniatura da forma numa grade 3×3 + nível atual → próximo)
const MOLDE_CELLS = { Linha: [3, 4, 5], T: [1, 3, 4, 5], Quadrado: [0, 1, 3, 4], Z: [0, 1, 4, 5] };
function moldeRow(o, i) {
  const [chips, xis] = R.MOLDE_BONUS[o.molde], shape = t('molde.' + o.molde), lv = run.lv[o.molde] - (o.ok ? 1 : 0);
  const can = !o.ok && !run.bought && run.coins >= o.price, lock = !o.ok && run.bought, name = t('molde.name', { shape });
  return `<div class="it mo${can ? ' can' : ''}${o.ok ? ' got' : ''}${lock ? ' lock' : ''}"><div class="tc kA r-incomum" aria-hidden="true"><span class="tn l">${name}</span><span class="tw"><span class="mg">${Array.from({ length: 9 }, (_, k) => `<i${MOLDE_CELLS[o.molde].includes(k) ? ' class="on"' : ''}></i>`).join('')}</span></span>` +
    `<span class="tr">${t('molde.kind', { lv, next: lv + 1 })}</span><span class="td">${t('molde.short', { chips, xis })}</span><span class="tp">T$${o.price}</span></div>` +
    `<div class="tx"><b>${name}</b><small class="mt">${t('molde.kind', { lv, next: lv + 1 })}</small><small>${t('molde.desc', { chips, xis })}</small></div>` +
    `<button class="p" data-buy="${i}"${can ? '' : ' disabled'}>${o.ok ? t('shop.have') : lock ? t('shop.lock') : can ? t('shop.buy', { p: o.price }) : t('shop.need', { p: o.price - run.coins })}</button></div>`;
}
function shop() {
  seeAll('mod', [...run.offer.map(o => o.id), ...run.mods.map(o => o.id)]);
  const full = run.mods.length >= R.MAX_MODS;
  const rows = run.offer.map((o, i) => {
    if (o.molde) return moldeRow(o, i);
    const m = modById(o.id), can = !o.ok && !run.bought && !full && run.coins >= o.price;
    const lock = !o.ok && run.bought, fd = o.fin !== 'base';
    return `<div class="it${can ? ' can' : ''}${o.ok ? ' got' : ''}${lock ? ' lock' : ''}">${trapCard(m, o.fin, o.price)}<div class="tx"><b>${m.name}</b><small class="mt">${cap(RARITY[m.rarity].name)} · ${t('arch.' + m.arch)}${fd ? ` · ${FINISHES[o.fin].name}` : ''}</small><small>${m.desc}${fd ? ` <span class="fd">${FINISHES[o.fin].name}: ${FINISHES[o.fin].desc}.</span>` : ''}</small></div>` +
      `<button class="p" data-buy="${i}"${can ? '' : ' disabled'}>${o.ok ? t('shop.have') : lock ? t('shop.lock') : full ? t('shop.full') : can ? t('shop.buy', { p: o.price }) : t('shop.need', { p: o.price - run.coins })}</button></div>`;
  }).join('');
  const rc = R.REROLL_BASE + run.rerolls;
  const owned = run.mods.length
    ? `<div class="mi" role="group" aria-label="${t('shop.mods.aria', { n: run.mods.length, max: R.MAX_MODS })}">${run.mods.map((o, i) => `<span><i>${modIco(modById(o.id))}${modById(o.id).name}${finTag(o.fin)}</i>${o.id === 'big' ? '' : `<button class="p" data-sell="${i}" aria-label="${t('shop.sell.aria', { name: modById(o.id).name })}">${t('shop.sell', { p: sellValue(run, o) })}</button>`}</span>`).join('')}</div>`
    : '';
  const moldes = `<div class="mi" role="group" aria-label="${t('shop.moldes.aria')}"><b class="mh">${t('shop.moldes')}</b>${R.MOLDES.map(k => `<span><i>${t('molde.' + k)}${t('shape.lv', { lv: run.lv[k] })}</i></span>`).join('')}</div>`;
  box('box sh',
    `<div class="shp"><div class="shl"><div class="hd">${ICO('mascate')}${t('shop.title')}</div>` +
    `<div class="wl" aria-label="${t('shop.wallet', { n: run.coins })}">${ICO('tostao')}T$ ${run.coins}</div>` +
    (run.gain ? `<p class="gn">${t('shop.gained', { gain: gainText() })}</p>` : '') +
    `<p class="gn">${run.bought ? t('shop.bought') : t('shop.rules')}</p>` +
    (full && !run.bought ? `<p class="gn warn">${t('shop.fullw', { n: run.mods.length, max: R.MAX_MODS })}</p>` : '') +
    `<button class="p rr" data-reroll="1"${run.bought || run.coins < rc ? ' disabled' : ''}>${ICO('descartar', 'ic s')}${t('shop.reroll', { p: rc })}</button>${owned ? `<p class="gn">${t('shop.owned', { n: run.mods.length, max: R.MAX_MODS })}</p>` : ''}${owned}${moldes}` +
    `<div class="ft"><button class="p pri" data-act="next" aria-label="${t('shop.next.aria', { n: run.blind + 2 })}">${t('shop.next')}${ICO('fase')}</button></div></div><div class="sho">${rows}</div></div>`);
}

// ---------- mapa (Caminho da Feira) ----------
const STOP_G = { evento: '?', banco: '¤', tesouro: '✦' };
const MAPS = k => t('mp.s.' + k), MAPD = k => t('mp.s.' + k + '.d');
// nó de fase: botão quando dá para escolher, senão só um quadro; rótulo acessível explica meta, prêmio e risco
function phaseNode(f, n, i, st) {
  const b = n.boss && bossById(n.boss), goal = phaseTarget(run, f, n.k === 'dificil');
  const label = n.k === 'normal' ? t('mp.n.normal', { n: f + 1, goal }) : t(n.k === 'dificil' ? 'mp.n.dificil' : 'mp.n.velha', { n: f + 1, goal, reward: DIFICIL.reward, boss: b.name, rule: b.rule });
  const inner = `<b>${n.k === 'normal' ? f + 1 : b.icon}</b><small>${goal}</small>${n.k === 'normal' ? '' : `<em>${t(n.k === 'dificil' ? 'mp.tag.hard' : 'mp.tag.velha')}</em>`}`;
  return st.can ? `<button class="p nd ${n.k} ${st.c}" data-go="${i}" aria-label="${label}">${inner}</button>` : `<div class="nd ${n.k} ${st.c}" role="img" aria-label="${label}${st.pk ? t('mp.done') : ''}${st.cur ? t('mp.cur') : ''}">${inner}</div>`;
}
function stopNode(k, i, st) {
  const label = `${MAPS(k)}: ${MAPD(k)}`, inner = `<b>${k === 'mascate' ? ICO('mascate', 'ic s') : STOP_G[k]}</b><small>${MAPS(k)}</small>${st.can ? `<span>${MAPD(k)}</span>` : ''}`;
  return st.can ? `<button class="p nd mst ${k} ${st.c}" data-go="${i}" aria-label="${label}">${inner}</button>` : `<div class="nd mst ${k} ${st.c}" role="img" aria-label="${label}${st.pk ? t('mp.done') : ''}">${inner}</div>`;
}
const resLine = x => x.k === 'coins' ? t('mp.r.coins', { n: (x.n > 0 ? '+' : '') + x.n }) : x.k === 'lv' ? t('mp.r.lv', { shape: t('molde.' + x.m), n: x.n }) : x.k === 'card' ? t('mp.r.card', { card: t('card.' + x.e) }) : t('mp.r.disc', { n: (x.n > 0 ? '+' : '') + x.n });
// ro = só para ver (botão do HUD durante a fase); senão escolhe a parada e depois a próxima fase
function mapBox(ro) {
  const M = run.map;
  if (!M) return;
  const pick = !ro && run.phase === 'map', sStop = pick && M.step === 'stop', sPh = pick && M.step === 'phase', rows = [];
  for (let f = M.phases.length - 1; f >= 0; f--) {
    const can = sPh && f === run.blind + 1;
    rows.push(`<div class="mr${can ? ' mq' : ''}${f === run.blind ? ' mcur' : ''}">${M.phases[f].map((n, i) => phaseNode(f, n, i, { can, cur: f === run.blind, pk: M.pick[f] === i, c: M.pick[f] === undefined ? (can ? 'mgo' : '') : M.pick[f] === i ? 'mpk' + (f === run.blind ? ' mcur' : '') : 'mdim' })).join('')}</div>`);
    if (f) { // intervalo entre os andares f-1 e f
      const s = f - 1, can2 = sStop && s === run.blind, done = M.stop[s] !== undefined;
      rows.push(`<div class="mr ms${can2 ? ' mq' : ''}">${M.stops[s].map((k, i) => stopNode(k, i, { can: can2, pk: M.stop[s] === i, c: !done ? (can2 ? 'mgo' : '') : M.stop[s] === i ? 'mpk' : 'mdim' })).join('')}</div>`);
    }
  }
  const intro = pick && !localStorage.getItem(MAPINTRO_KEY);
  if (intro) localStorage.setItem(MAPINTRO_KEY, '1');
  box('box mp', `<div class="hd">${ICO('fase')}${t('mp.title')}</div>` +
    (intro ? `<p class="bn">${t('mp.intro')}</p>` : '') +
    (pick ? `<p class="tt ok sm">${t(sStop ? 'mp.pick.stop' : 'mp.pick.phase')}</p>` : `<p>${t('mp.ro', { n: run.blind + 1 })}</p>`) +
    (sPh && M.res.length ? `<p class="gn">${t('mp.got')} ${M.res.map(resLine).join(' · ')}</p>` : '') +
    `<div class="mp-map" role="group" aria-label="${t('mp.title')}">${rows.join('')}</div>` + (pick ? '' : `<button class="p" data-act="close">${t('close')}</button>`));
  $('ob').querySelector('.mq,.mcur')?.scrollIntoView({ block: 'center' });
}
// evento/Banco: opções (travadas quando não dá para pagar) e seguir sem escolher
function evBox() {
  const id = run.ev, opts = id === 'banco' ? [t('ev.banco.o0'), ...R.MOLDES.map(k => t('ev.banco.m', { shape: t('molde.' + k), lv: run.lv[k], next: run.lv[k] + 1 }))] : [0, 1].map(o => t(`ev.${id}.o${o}`, { n: Array.isArray(EVN[id]) ? EVN[id][o] : EVN[id] }));
  box('box ev', `<p class="tt ok sm">${t(`ev.${id}.name`)}</p><p>${t(`ev.${id}.text`)}</p>` +
    opts.map((x, o) => `<button class="p big${evOk(run, o) ? ' pri' : ''}" data-ev="${o}"${evOk(run, o) ? '' : ' disabled'}>${x}</button>`).join('') +
    `<button class="p" data-ev="-1">${t('ev.skip')}</button>`);
}
// o que está pendente na partida (retomar um save no meio do caminho)
function flow() {
  if (run.phase === 'shop') shop();
  else if (run.phase === 'map') mapBox();
  else if (run.phase === 'event') evBox();
}
function doGo(no) {
  if (ui.busy || !apply(run, { t: 'go', no })) return snd('bad');
  snd('sel');
  save();
  heads();
  if (run.phase !== 'play') return flow();
  $('ov').hidden = true;
  render();
  showScr('intro');
}
function doEv(o) {
  if (ui.busy || !apply(run, { t: 'ev', o })) return snd('bad');
  snd(o < 0 ? 'sel' : 'buy');
  save();
  mapBox();
}

// ---------- telas ----------
// linha da Velha ativa (ícone, nome e, na Desbotada, a cor apagada); rule = com a regra; plain = sem ícone (aria-label)
const bossLine = (r, rule, plain) => { const b = bossById(bossOf(r)); return `${plain ? '' : b.icon + ' '}${b.name}${r.dull ? ` (${t('color.' + r.dull)})` : ''}${rule ? ': ' + b.rule : ''}`; };
const vrow = (k, v) => `<div class="vr"><label for="v-${k}">${t('cfg.' + k)}</label><b id="vp-${k}">${v * 10}%</b><input id="v-${k}" type="range" min="0" max="10" step="1" value="${v}"></div>`;
const grp = (k, h) => `<div class="cg" role="group" aria-labelledby="g-${k}"><h3 id="g-${k}">${t('cfg.' + k)}</h3>${h}</div>`;
const mb = (s, ico, t) => `<button class="p big" data-s="${s}">${ICO(ico, 'ic')}${t}</button>`;
// Continuar / Nova partida / Feira sem fim (trancada mostra o motivo): no menu do celular e na página JOGAR do livro
const jb = saved => `${saved ? mb('cont', 'fase', t('m.cont')) : ''}${mb('play', 'encerrar', t('m.new'))}${COL.ladOpen(col) ? mb('inf', 'fase', t('m.inf')) : `<button class="p big lkd" data-s="inf" aria-disabled="true" aria-describedby="inf-why">${ICO('fase', 'ic')}${t('m.inf')}</button><small class="lkn" id="inf-why">${t('inf.lock')}</small>`}`;
// escolha do baralho: tiles com uma carta de exemplo no estilo de cada um; os bloqueados ficam cinza com a condição
const strip = h => h.replace(/<[^>]+>/g, '');
function deckScr() {
  const n = beaten().length, sel = col.sel, d = col.decks[sel], rule = t(`deck.${sel}.rule`);
  const u = COL.unlockDecks(col, n); // vencer Velhas libera o Caos
  if (u !== col) setCol(u);
  const tile = id => {
    const own = COL.ownsDeck(col, id), name = t('dk.name.' + id), why = own ? '' : id === 'caos' ? t('dk.lock.caos', { n: ECO.CAOS_UNLOCK_BOSSES, have: Math.min(n, ECO.CAOS_UNLOCK_BOSSES) }) : t('dk.lock.shop');
    return `<button class="dkt d-${id}${own ? '' : ' lk0'}" data-d="${id}" aria-pressed="${sel === id}" aria-disabled="${!own}" aria-label="${t('dk.tile.aria', { name, rule: strip(t(`deck.${id}.rule`)) })}${sel === id ? ', ' + t('dk.tile.sel') : ''}${own ? '' : ', ' + t('dk.tile.lock', { why })}">${cardEl(DECKS[id].sample)}<span class="nmz">${name}</span>${sel === id ? `<small class="ck">${t('dk.tile.sel')}</small>` : ''}${own ? '' : `<small>${why}</small>`}</button>`;
  };
  const inf = mode === 'inf', lm = inf ? 0 : COL.ladMax(col, sel), lv = curLad();
  const lad = lm ? `<div class="dkp ladp"><b>${t('lad.title')}</b><div class="ldb" role="group" aria-label="${t('lad.title')}">${Array.from({ length: lm + 1 }, (_, i) => `<button class="p ld" data-lad="${i}" aria-pressed="${i === lv}" aria-label="${t('lad.btn.aria', { n: i })}">${i}</button>`).join('')}</div>` +
    (lv ? `<p>${dig(t('lad.cur', { n: lv }))}</p><ul class="lrl">${ladRules(lv).map(i => `<li>${dig(t('lad.r.' + i, { p: DEGREES[i - 1].tgt }))}</li>`).join('')}</ul>` : `<p>${t('lad.0')}</p>`) + '</div>' : '';
  return `<div class="pg wide"><h2 class="lg sm">${t(inf ? 'dk.title.inf' : 'dk.title')}</h2><div class="dks">${DECK_IDS.map(tile).join('')}</div>` +
    `<div class="dkp d-${sel}"><p>${rule}</p><p>${dig(t('dk.slots', { n: d.slots.length, max: ECO.SLOTS }))}</p><div class="sls">${Array.from({ length: ECO.SLOTS }, (_, k) => d.slots[k] ? `<span role="img" aria-label="${cardName(spCard(d.slots[k]))}">${cardEl(spCard(d.slots[k]))}</span>` : `<span class="em">${t('dk.empty')}</span>`).join('')}</div></div>` + (inf ? `<div class="dkp"><p>${dig(t('dk.inf'))}</p></div>` : lad) +
    `<button class="p big pri" data-s="start">${t('dk.play')}</button><button class="p big" data-s="mesa">${t('dk.build')}</button><button class="p big" data-s="menu">${t('back')}</button></div>`;
}
// ---------- Caderno: Números e Compêndio ----------
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtMs = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };
const dig = x => esc(x).replace(/\d+|\bZ\b/g, '<span class="dg">$&</span>'); // números e o Z na fonte de display (o 5 da fonte de texto parece S, o Z parece 2)
const nbRow = (label, v) => `<div class="nbr"><span>${dig(label)}</span><b>${dig(v)}</b></div>`;
const nbStat = (k, v) => nbRow(t('s.' + k), v);
const nbGroup = (k, h) => `<section class="nbg" aria-labelledby="ng-${k}"><h3 id="ng-${k}">${t('nb.g.' + k)}</h3>${h}</section>`;
const nbSub = (k, rows) => `<h4>${t('s.' + k)}</h4>` + (rows.length ? rows.join('') : `<p class="nbe">${t('s.none')}</p>`);
function numPanel() {
  const n = num, g = n.g, fin = g.won + g.lost;
  const geral = nbStat('started', g.started) + nbStat('finished', fin) + nbStat('aband', g.aband) + nbStat('won', g.won) + nbStat('pct', fin ? Math.round((100 * g.won) / fin) + '%' : '—') +
    nbStat('streak', g.streak) + nbStat('best', g.best) + nbStat('time', fmtMs(g.ms)) + nbStat('avg', g.n ? fmtMs(g.ms / g.n) : '—') + nbStat('days', g.days);
  const rec = nbStat('rscore', n.rec.score) + nbStat('rplay', n.rec.play) + nbStat('rform', n.rec.form) + nbStat('rcasc', n.rec.casc) + nbSub('inf', DECK_IDS.filter(id => n.inf[id]).map(id => nbRow(t('dk.name.' + id), t('s.ph', { n: n.inf[id] }))));
  const mx = Math.max(1, ...n.lossAt);
  const jogo = `<h4>${t('s.shapes')}</h4>` + NUM.SHAPES.map(k => nbRow(shapeName(k), n.sh[k])).join('') + nbStat('cards', n.cards) + nbStat('disc', n.disc) + nbStat('undo', n.undo) + nbStat('gold', n.gold) + nbStat('glass', n.glass) +
    `<h4>${t('s.lossat')}</h4>` + n.lossAt.map((v, i) => `<div class="nbr"><span>${dig(t('s.ph', { n: i + 1 }))}</span><meter class="nbm" min="0" max="${mx}" value="${v}" aria-label="${t('s.ph', { n: i + 1 })}: ${v}"></meter><b>${dig(v)}</b></div>`).join('');
  const esco = nbSub('decks', DECK_IDS.filter(id => n.decks[id].p).map(id => nbRow(t('dk.name.' + id), t('s.deck', n.decks[id])))) +
    nbSub('ladh', DECK_IDS.filter(id => n.decks[id].p).map(id => nbRow(t('dk.name.' + id), t('s.lad', { n: n.decks[id].lad })))) +
    nbSub('bosses', BOSSES.filter(b => n.bosses[b.id].a).map(b => nbRow(b.name, t('s.boss', n.bosses[b.id])))) +
    nbSub('mods', MODS.filter(m => n.mods[m.id].b).map(m => nbRow(m.name, t('s.mod', n.mods[m.id])))) +
    nbStat('moldes', n.moldes) + nbStat('trades', n.trades) + nbStat('rr', n.rr) + nbStat('stops', n.stops) + nbStat('evs', n.evs);
  const eco = nbStat('coinrun', 'T$' + n.coins.run) + nbStat('armin', 'T$' + n.coins.armIn) + nbStat('armout', 'T$' + n.coins.armOut);
  return nbGroup('g', geral) + nbGroup('rec', rec) + nbGroup('play', jogo) + nbGroup('ch', esco) + nbGroup('eco', eco) + `<p class="nbn">${t('nb.note')}</p><button class="p big" data-nberase="1">${t('nb.erase')}</button>`;
}
// Conquistas: as 20, com estado, degrau, prêmio e (Velhas) progresso
function achPanel() {
  const got = id => col.ach.includes(id), bosses = beaten().length;
  const row = a => {
    const n = TIERS[a.tier], done = got(a.id), pr = a.prog ? ` · ${t('ach.prog', { n: Math.min(bosses, a.prog), max: a.prog })}` : '';
    const rw = a.verso ? t('ach.reward.v', { n, name: t('arm.t.' + a.verso) }) : t('ach.reward', { n });
    return `<li class="cpr ${done ? 'aok' : 'ano'}"><span class="cpv" aria-hidden="true"><b class="cpg">${n}</b><small>T$</small></span><div class="bx"><b>${dig(t(`ach.${a.id}.n`))}</b><small>${dig(t(`ach.${a.id}.d`))}</small><small class="ast">${dig(`${t(done ? 'ach.done' : 'ach.todo')} · ${t('ach.tier.' + a.tier)}${done ? '' : pr}`)}</small><small>${dig(rw)}</small></div></li>`;
  };
  return `<p class="nbn">${dig(t('ach.count', { n: ACH.filter(a => got(a.id)).length, max: ACH.length }))}</p><ul class="cpl">${ACH.map(row).join('')}</ul><p class="nbn">${t('ach.note')}</p>`;
}
// Compêndio: visto = descrição; não visto = "?" com dica
const SHAPE_G = { 'Linha de 3': 'L3', 'Linha de 4': 'L4', 'Linha de 5': 'L5', T: 'T', Quadrado: '2×2', Z: 'Z', Contraste: '≠' };
const ACT_SAMPLE = { skip: { c: 'R', a: 'skip' }, p2: { c: 'R', a: 'p2' }, wild: { c: 'W', a: 'wild' }, clear: { c: 'W', a: 'clear' } };
function cpPanel() {
  const seen = (kind, id) => num.seen[kind].includes(id);
  const row = (kind, id, hint, vis, name, desc, cls = '', un = '?') => seen(kind, id)
    ? `<li class="cpr"><span class="cpv ${cls}" aria-hidden="true">${vis}</span><div class="bx"><b>${dig(name)}</b><small>${dig(desc)}</small></div></li>`
    : `<li class="cpr un" aria-label="${esc(un)}. ${t('cp.unseen')}. ${t(hint)}"><span class="cpv" aria-hidden="true"><b class="cpg">?</b></span><div class="bx"><b aria-hidden="true">${esc(un)}</b><small>${t(hint)}</small></div></li>`;
  const count = (kind, ids) => `<p class="nbn">${dig(t('cp.count', { n: ids.filter(id => seen(kind, id)).length, max: ids.length }))}</p>`;
  const list = (kind, ids, f) => count(kind, ids) + `<ul class="cpl">${ids.map(f).join('')}</ul>`;
  if (cpTab === 'card') {
    const sub = (k, ids, f) => `<h4>${t('cp.sub.' + k)}</h4><ul class="cpl">${ids.map(f).join('')}</ul>`;
    const all = NUM.CARDS;
    return count('card', all) +
      sub('common', R.COLORS, id => row('card', id, 'cp.h.card', cardEl({ c: id, s: 'a', n: 7 }), t('color.' + id), t('cp.d.fam'), 'ac')) +
      sub('action', Object.keys(ACT_SAMPLE), id => row('card', id, 'cp.h.action', cardEl(ACT_SAMPLE[id]), t('act.' + id), t('cp.d.' + id), 'ac')) +
      sub('special', SPECIALS, id => row('card', id, 'cp.h.special', cardEl(spCard(id)), t('card.' + id), strip(t('hint.' + id)), 'ac'));
  }
  if (cpTab === 'shape') return list('shape', NUM.SHAPES, k => row('shape', k, 'cp.h.shape', `<b class="cpg">${SHAPE_G[k]}</b>`, shapeName(k), k.startsWith('Linha') ? t('cp.d.line', { n: k.slice(9) }) : t('cp.d.' + k)));
  if (cpTab === 'mod') { // por arquétipo; a Trapaça não vista mostra só arquétipo e raridade
    const archs = [...new Set(MODS.map(m => m.arch))];
    return count('mod', MODS.map(m => m.id)) + archs.map(a => `<h4>${t('arch.' + a)}</h4><ul class="cpl">${MODS.filter(m => m.arch === a).map(m => CON.locked(col, m.id) ? `<li class="cpr un" aria-label="${esc(t('cp.locked'))}. ${esc(t('unl.' + m.id))}"><span class="cpv" aria-hidden="true"><b class="cpg">?</b></span><div class="bx"><b aria-hidden="true">${esc(t('cp.locked'))} · ${esc(cap(RARITY[m.rarity].name))}</b><small>${dig(t('unl.' + m.id))}</small></div></li>` : row('mod', m.id, 'cp.h.mod', `<b class="cpg">${esc(m.icon)}</b>`, `${m.name} · ${cap(RARITY[m.rarity].name)}`, m.desc, '', `${t('arch.' + a)} · ${cap(RARITY[m.rarity].name)}`)).join('')}</ul>`).join('');
  }
  if (cpTab === 'boss') return list('boss', BOSSES.map(b => b.id), id => { const b = bossById(id); return row('boss', id, 'cp.h.boss', `<b class="cpg">${esc(b.icon)}</b>`, b.name, b.rule); });
  return list('deck', DECK_IDS, id => row('deck', id, 'cp.h.deck', cardEl(DECKS[id].sample), t('dk.name.' + id), strip(t(`deck.${id}.rule`)), 'ac d-' + id));
}
function nbScr() {
  const tab = (id, label, attr, cur, cls = '') => `<button class="tb${cls}" role="tab" id="${attr}-${id}" data-${attr}="${id}" aria-selected="${cur === id}" aria-controls="${attr}-p"><span>${label}</span></button>`;
  const inner = nbTab === 'cmp' ? `<div class="tabs sub" role="tablist" aria-label="${t('cp.tabs')}">${['card', 'shape', 'mod', 'boss', 'deck'].map(k => tab(k, t('cp.tab.' + k), 'cptab', cpTab, ' sm')).join('')}</div><div id="cptab-p" role="tabpanel" aria-labelledby="cptab-${cpTab}">${cpPanel()}</div>` : nbTab === 'ach' ? achPanel() : numPanel();
  return `<div class="pg nb"><h2 class="lg sm">${t('m.nb')}</h2><div class="tabs" role="tablist" aria-label="${t('nb.tabs')}">${tab('num', t('nb.tab.num'), 'nbtab', nbTab)}${tab('ach', t('nb.tab.ach'), 'nbtab', nbTab)}${tab('cmp', t('nb.tab.cmp'), 'nbtab', nbTab)}</div>` +
    `<div class="tp" id="nbtab-p" role="tabpanel" aria-labelledby="nbtab-${nbTab}">${inner}</div><button class="p big" data-s="menu">${t('back')}</button></div>`;
}
// mesa de montagem: toque numa carta do espaço para tirar, numa livre para colocar; cada troca custa SWAP_FEE e some do Banco
function mesaScr() {
  const sel = col.sel, d = col.decks[sel], bal = bank(), fee = ECO.SWAP_FEE;
  const why = w => t('mt.why.' + w, { n: w === 'max' ? ECO.MAX_COPIES : fee });
  const free = SPECIALS.filter(id => COL.freeCount(col, id) > 0);
  return `<div class="pg wide d-${sel}"><h2 class="lg sm">${t('mt.title')}</h2><p class="bk">${t('mt.bank', { n: bal, fee })}</p><p>${t('mt.msg')}</p>` +
    `<div class="dkp"><b>${t('mt.slots', { name: t(`deck.${sel}.name`), n: d.slots.length, max: ECO.SLOTS })}</b><div class="sls">${Array.from({ length: ECO.SLOTS }, (_, k) => {
      const id = d.slots[k], w = id && COL.canUnslot(col, sel, k, bal);
      return id ? `<button class="sx" data-rm="${k}" aria-disabled="${!!w}" aria-label="${t('mt.rm', { name: cardName(spCard(id)) })}. ${t('mt.fee', { n: fee })}${w ? '. ' + why(w) : ''}">${cardEl(spCard(id))}</button>` : `<span class="em">${t('dk.empty')}</span>`;
    }).join('')}</div></div>` +
    `<div class="dkp"><b>${t('mt.free')}</b>${free.length ? `<div class="fr">${free.map(id => {
      const w = COL.canSlot(col, sel, id, bal);
      return `<div class="fi"><button data-sp="${id}" aria-disabled="${!!w}" aria-label="${t('mt.add', { name: cardName(spCard(id)) })}. ${t('mt.fee', { n: fee })}${w ? '. ' + why(w) : ''}">${cardEl(spCard(id))}</button><small>${t('mt.left', { n: COL.freeCount(col, id) })} · ${t('mt.fee', { n: fee })}</small>${w ? `<small class="why">${why(w)}</small>` : ''}</div>`;
    }).join('')}</div>` : `<p>${t('mt.none')}</p>`}</div>` +
    `<button class="p big pri" data-s="${mesaBack}">${t('mt.done')}</button></div>`;
}
// Armazém: 4 vendedores em abas; cada linha é um item com preço visível (nada de pacote sorteado)
const GL = { deck: '▦', gold: '◆', type: '✎', thrift: '⚖' };
function armScr() {
  const bal = bank(), nb = beaten().length, d = ARM.utcDay(), ac = (id, cls = '') => `<span class="ac ${cls}">${cardEl(spCard(id))}</span>`;
  const row = (ico, name, sub, ctl, cls = '') => `<div class="bs${cls}">${ico}<div class="bx"><b>${name}</b>${sub}</div>${ctl}</div>`;
  const need = p => (bal < p ? `<small class="why">${t('arm.why.coins', { n: p - bal })}</small>` : '');
  const buy = (attr, p, off) => `<button class="p pri" data-${attr}${off || bal < p ? ' disabled' : ''}>${t('arm.buy', { n: p })}</button>`;
  const tabs = `<div class="tabs" role="tablist" aria-label="${t('arm.tabs')}">${Object.keys(GL).map(k => `<button class="tb" role="tab" data-tab="${k}" aria-selected="${armTab === k}"><span class="gl" aria-hidden="true">${GL[k]}</span>${t('arm.tab.' + k)}</button>`).join('')}</div>`;
  let h = '';
  if (armTab === 'deck') {
    h = DECK_IDS.map(id => {
      const own = COL.ownsDeck(col, id), name = t('dk.name.' + id), p = ECO.DECK_PRICE[id], ico = `<span class="ac d-${id}">${cardEl(DECKS[id].sample)}</span>`, rule = `<small>${strip(t(`deck.${id}.rule`))}</small>`;
      if (own) return row(ico, name, rule, `<div class="rt"><b class="ok">✓ ${t('arm.own')}</b><button class="p" data-md="${id}">${t('arm.mesa')}</button></div>`);
      if (!p) return row(ico, name, `<small>${t('dk.lock.caos', { n: ECO.CAOS_UNLOCK_BOSSES, have: Math.min(nb, ECO.CAOS_UNLOCK_BOSSES) })}</small>`, '', ' gr');
      return row(ico, name, rule + need(p), buy('bd="' + id + '"', p));
    }).join('');
  } else if (armTab === 'gold') {
    const n = ARM.boughtToday(col, d), lim = n >= ECO.OURIVES_DAILY;
    h = `<small>${t('arm.g.intro')}</small><p class="pr">${t('arm.g.today', { n, max: ECO.OURIVES_DAILY })}${lim ? ' · ' + t('arm.g.sold') : ''}</p>` +
      ARM.stock(d).map(id => { const p = ARM.price(col, id); return row(ac(id), t('card.' + id), `<small>${strip(t('hint.' + id))}</small><span class="pr">${t('arm.g.next', { n: p })}</span>${need(p)}`, buy('bg="' + id + '"', p, lim)); }).join('') +
      `<small>${t('arm.fuse.h', { n: ECO.FUSE_N })}</small>` +
      Object.entries(ECO.FUSE).map(([id, to]) => row(ac(to), t('card.' + to), `<small>${t('arm.fuse.have', { have: COL.freeCount(col, id), n: ECO.FUSE_N })} (${t('card.' + id)})</small>`, `<button class="p pri" data-fu="${id}"${ARM.canFuse(col, id) ? ' disabled' : ''}>${t('arm.fuse')}</button>`)).join('') + `<small>${t('arm.fuse.no')}</small>`;
  } else if (armTab === 'type') {
    const eq = col.backs.eq, bk = id => `<span class="vbp">${verso(col.sel, id)}</span>`, tg = (id, on) => `<button class="p" data-eq="${id}" aria-pressed="${on}">${t(on ? 'arm.equipped' : 'arm.equip')}</button>`;
    h = `<small>${t('arm.t.intro')}</small>` + row(`<span class="vbp d-${col.sel}">${verso(col.sel, '')}</span>`, t('arm.t.def'), '', tg('', !eq)) +
      Object.keys(ECO.BACK_PRICE).map(id => { const own = col.backs.own.includes(id), p = ECO.BACK_PRICE[id]; return row(bk(id), t('arm.t.' + id), own ? '' : `<span class="pr">T$${p}</span>${need(p)}`, own ? tg(id, eq === id) : buy('bb="' + id + '"', p)); }).join('') +
      Object.keys(EXCL).filter(id => col.backs.own.includes(id)).map(id => row(bk(id), t('arm.t.' + id), `<small>${t('arm.t.excl')}</small>`, tg(id, eq === id))).join(''); // exclusivos: só aparecem depois de ganhos, sem preço
  } else {
    const have = SPECIALS.filter(id => col.cards[id] > 0);
    h = `<small>${t('arm.b.intro', { pct: Math.round(ECO.BRECHO_PCT * 100) })}</small>` + (have.length ? have.map(id => {
      const f = COL.freeCount(col, id), sub = `<small>${t('arm.b.free', { free: f, n: col.cards[id] })}${f < col.cards[id] ? ' · ' + t('arm.inuse') : ''}</small>`;
      return row(ac(id), t('card.' + id), sub, f ? `<button class="p" data-sl="${id}">${t('arm.sell', { n: ARM.sellPrice(id) })}</button>` : `<small>${t('arm.inuse')}</small>`, f ? '' : ' gr');
    }).join('') : `<p>${t('arm.b.none')}</p>`);
  }
  return `<div class="pg arm"><h2 class="lg sm">${t('arm.title')}</h2><p class="bk">${t('arm.bank', { n: bal })}</p>${tabs}<div class="tp" role="tabpanel">${h}</div><button class="p big" data-s="menu">${t('back')}</button></div>`;
}
// aplica o resultado de uma operação do Armazém: debita/credita o Banco, salva a coleção e redesenha
function armDo(r, q, s) {
  if (r.why) return snd('bad');
  setBank(bank() - (r.cost ?? 0) + (r.gain ?? 0));
  setNum(NUM.coin(NUM.coin(num, 'armOut', r.cost), 'armIn', r.gain));
  setCol(r.st);
  snd(s);
  rescr('arm', q);
}
const rescr = (k, q) => { showScr(k); $('scr').querySelector(q)?.focus(); };
// ---------- livro: baú e caderno (desktop deitado; no celular o menu continua como era) ----------
const LIVRO = matchMedia('(min-width:900px) and (min-aspect-ratio:4/3)');
const SEEN_KEY = 'velhaco.seen.secoes', SECS = [['jogar', 'm.play'], ['arm', 'm.arm'], ['cfg', 'm.opt'], ['nb', 'm.nb']];
const SEC_OF = { jogar: 'jogar', deck: 'jogar', boss: 'jogar', arm: 'arm', mesa: 'arm', cfg: 'cfg', nb: 'nb' };
const seenSecs = () => { try { const a = JSON.parse(localStorage.getItem(SEEN_KEY)); return Array.isArray(a) ? SECS.map(x => x[0]).filter(id => a.includes(id)) : []; } catch { return []; } }; // só ids conhecidos
// escala: 1 px de arte = k/dpr px de CSS (k inteiro, pelo menos 1); n = blocos de 72 da página; bt = topo do livro
function escala() {
  const dpr = devicePixelRatio || 1, px = Math.max(1, Math.floor(innerHeight * dpr / 1080)) / dpr, W = innerWidth / px, H = innerHeight / px;
  const n = Math.max(6, Math.min(8, Math.floor((H - 266) / 72))), r = document.documentElement;
  r.style.setProperty('--px', px + 'px');
  r.style.setProperty('--n', n);
  r.style.setProperty('--bt', 108 + Math.max(0, Math.floor((H - 178 - 88 - 72 * n) / 2)));
  r.classList.toggle('folga', W >= 1700); // sem espaço nas laterais: some lamparina, saco, moedas e giz
}
const sp = c => `<i class="s ${c}"></i>`;
const BAU = '<div class="bau"><i class="m"></i><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><i class="c1 ca"></i><i class="c1 cb"></i><i class="c1 cc"></i><i class="c1 cd"></i><i class="fc fa"></i><i class="fc fb"></i></div>';
const mesaHtml = () => `<div class="mz" aria-hidden="true">${sp('j3')}${sp('j2')}${sp('j1')}<p class="giz">${esc(t('m.bank', { n: bank() }))}</p>${sp('k1')}${sp('k2')}${sp('k3')}</div><div class="lm" aria-hidden="true">${sp('ha')}${sp('lp')}<i class="ch"></i>${sp('lf')}</div>`;
// livro aberto: capa, 2 páginas, dobra, fita, abinhas e corvo; ct = conteúdo (colunas .ct1/.ct2 ou .cont nas duas páginas)
function livro(k, ct) {
  const cur = SEC_OF[k], v = seenSecs();
  if (cur && !v.includes(cur)) { v.push(cur); localStorage.setItem(SEEN_KEY, JSON.stringify(v)); }
  const ab = SECS.map(([id, key]) => `<button class="tab" data-s="${id}" aria-label="${esc(t('m.go', { n: t(key) }))}"${cur === id ? ' aria-current="page"' : ''}><span aria-hidden="true">${v.includes(id) ? esc([...t(key)][0]) : '?'}</span></button>`).join('');
  return `${BAU}${mesaHtml()}<div class="lv"><i class="cv"></i><div class="pgs"><i class="pa"></i><i class="pb"></i><i class="db"></i>${ct}</div><i class="fita"></i><i class="fl"></i><i class="fl2"></i><nav class="ab">${ab}</nav>${sp('gc')}</div>`;
}
const titulo = () => `${BAU}${mesaHtml()}<div class="lv fe"><i class="cv"></i><div class="eg"><img src="/ui/F1_logo.png" alt="VELHACO"></div><p class="giz bl">${t('title.tap')}</p></div>`;
const menuLivro = () => {
  const it = (c, s, x) => `<button class="itm ${c}" data-s="${s}">${x}</button>`, et = (id, ico) => `<div class="er">${sp(ico)}<button class="eb" data-nbtab="${id}"><span>${t('nb.tab.' + id)}</span></button></div>`;
  return livro('menu', `<div class="ct1"><img class="lgo" src="/ui/F1_logo.png" alt="VELHACO"><p class="bk bkp">${esc(t('m.bank', { n: bank() }))}</p><div class="mnl">${it('ig', 'jogar', t('m.play'))}${it('iv', 'arm', t('m.arm'))}${it('ia', 'cfg', t('m.opt'))}${col.pend ? it('ir', 'rw', t('rw.pend')) : ''}</div>${sp('k4')}${sp('k5')}</div>` +
    `<div class="ct2">${et('num', 'l1')}${et('ach', 'k6')}${et('cmp', 'l4')}${sp('j6')}${sp('j4')}${sp('j5')}</div>`);
};
// troca de tela: no livro, a página vira (encolhe em 6 passos, mostra o verso e abre do outro lado)
function showScr(k) {
  const e = $('scr'), L = LIVRO.matches && k !== 'intro', old = e.querySelector('.lv');
  if (L && old && !e.hidden && e.dataset.k !== k && anim() !== '0' && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const d = 300 / speed();
    e.style.setProperty('--d', d / 2 + 'ms');
    old.classList.add('v1');
    snd('page');
    return void setTimeout(() => { desenha(k, L); const n = e.querySelector('.lv'); n.classList.add('v2'); setTimeout(() => n.classList.remove('v2'), d / 2); }, d / 2);
  }
  desenha(k, L);
}
function desenha(k, L) {
  const e = $('scr');
  document.body.classList.toggle('anim0', anim() === '0'); // chama da lamparina parada no quadro 1
  e.hidden = false;
  e.dataset.k = k;
  e.className = k + (L ? ' livro' : '');
  const mini = `<img src="/brand/VERSO-1.png" alt="">${cardEl({ c: 'R', s: 'a', n: 7 })}${cardEl({ c: 'W', a: 'wild' })}`;
  const logo = '<img class="lgi" src="/brand/LOGO-A-vertical-transparente.png" alt="VELHACO">';
  const saved = loadSave();
  if (k === 'boss') seeAll('boss', BOSSES.map(b => b.id));
  if (k === 'deck') seeAll('deck', DECK_IDS.filter(id => COL.ownsDeck(col, id)));
  let h = { deck: deckScr, mesa: mesaScr, arm: armScr, nb: nbScr }[k]?.() ?? {
    title: `${logo}<div class="dm">${mini}</div><p class="bl">${t('title.tap')}</p>`,
    menu: `<div class="sp">${logo}<p class="bk">${t('m.bank', { n: bank() })}</p>${jb(saved)}${col.pend ? mb('rw', 'fase', t('rw.pend')) : ''}${mb('boss', 'a-velha', t('m.boss'))}${mb('arm', 'mascate', t('m.arm'))}${mb('nb', 'menu', t('m.nb'))}${mb('tut', 'ajuda', localStorage.getItem(TUT_KEY) ? t('m.tutdone') : t('m.tut'))}${mb('cfg', 'config', t('m.cfg'))}</div><div class="sc"><div class="dm">${mini}</div><p class="sub">${t('m.sub')}</p></div>`,
    jogar: `<div class="pg"><h2 class="lg sm">${t('m.play')}</h2>${jb(saved)}${mb('boss', 'a-velha', t('m.boss'))}<button class="p big" data-s="menu">${t('back')}</button></div>`,
    cfg: `<div class="pg"><h2 class="lg sm">${t('m.cfg')}</h2>` +
      grp('snd', vrow('sfx', vol.sfx) + vrow('mus', music.vol)) +
      grp('lang', mb('lang', 'config', t('m.lang', { v: getLang().toUpperCase() }))) +
      grp('acc', mb('cb', 'config', t('m.cb', { v: cb() ? 'ON' : 'OFF' })) + mb('anm', 'config', t('m.anm', { v: { 1: '1×', 2: '2×', 0: t('m.skip') }[anim()] })) + ('vibrate' in navigator ? mb('vib', 'config', t('m.vib', { v: localStorage.getItem(VIB_KEY) === '0' ? 'OFF' : 'ON' })) : '')) +
      (L ? mb('tut', 'ajuda', localStorage.getItem(TUT_KEY) ? t('m.tutdone') : t('m.tut')) : '') +
      `<button class="p big" data-s="menu">${t('back')}</button></div>`,
    boss: `<div class="pg"><h2 class="lg sm">${t('m.boss')}</h2>` +
      BOSSES.map(b => `<div class="bs"><span class="bi" aria-hidden="true">${b.icon}</span><div class="bx"><b>${b.name}${beaten().includes(b.id) ? ` <span class="ok" aria-label="${t('boss.done')}">✓</span>` : ''}</b><small>${b.rule}</small></div><button class="p" data-b="${b.id}">${t('boss.play')}</button></div>`).join('') +
      `<button class="p big" data-s="menu">${t('back')}</button></div>`,
    intro: `<div class="lg sm">${(run.endless ? t('in.phase.inf', { n: run.blind + 1 }) : t('in.phase', { n: run.blind + 1, max: R.TARGETS.length }))}</div><div class="pn">${t('in.goal')}<b>${run.target}</b></div><div class="pn">${t('in.moves')}<b>${run.moves}</b></div><div class="pn">${t('in.disc')}<b>${run.disc}</b></div><div class="pn">${t('in.board')}<b>${run.size}×${run.size}</b></div><div class="pn">${t('in.seed')}<b>${run.seed}</b></div>${bossOf(run) ? `<div class="bn">${run.hard ? `<b>${t('in.hard', { n: DIFICIL.reward })}</b><br>` : run.map ? `<b>${t('in.final')}</b><br>` : ''}${bossLine(run, 1)}</div>` : ''}<button class="p big pri" data-s="go">${t('in.go')}</button>`,
  }[k];
  if (L) h = k === 'title' ? titulo() : k === 'menu' ? menuLivro() : livro(k, `<div class="cont">${h}</div>`);
  e.innerHTML = h;
  e.querySelector('button')?.focus();
}

// ---------- eventos ----------
$('bd').onclick = e => { const b = e.target.closest('[data-i]'); if (b) play(+b.dataset.i); };
$('hd').onclick = e => {
  const b = e.target.closest('[data-h]');
  if (!b || ui.busy || run.phase !== 'play') return;
  const h = +b.dataset.h;
  ui.sel = ui.sel === h ? null : h;
  snd('sel');
  render();
};
$('pk').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { ui.wc = b.dataset.k; render(); } };
$('et').onclick = () => endTurn();
$('un').onclick = () => doUndo();
$('bd').onfocusin = e => {
  const b = e.target.closest('[data-i]');
  if (b) { ui.fc = +b.dataset.i; [...$('bd').children].forEach((c, k) => (c.tabIndex = k === ui.fc ? 0 : -1)); }
};
$('bd').onkeydown = e => {
  const n = run.size, i = +e.target.dataset.i;
  const d = { ArrowLeft: i % n ? -1 : 0, ArrowRight: i % n < n - 1 ? 1 : 0, ArrowUp: i >= n ? -n : 0, ArrowDown: i < n * (n - 1) ? n : 0 }[e.key];
  if (d === undefined) return;
  e.preventDefault();
  $('bd').children[i + d]?.focus();
};
// atalhos: E encerra, D descarta, Z desfaz, Esc solta a carta
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || (e.ctrlKey && e.key.toLowerCase() !== 'z')) return;
  if (!$('scr').hidden) { if ($('scr').dataset.k === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showScr('menu'); } return; }
  if (!$('ov').hidden) return;
  const k = e.key.toLowerCase();
  if (k === 'e' && !$('et').disabled) endTurn();
  else if (k === 'd') discard();
  else if (k === 'z') doUndo();
  else if (e.key === 'Escape' && ui.sel != null) { ui.sel = null; render(); }
});
$('ds').onclick = () => discard();
$('mn').onclick = () => showScr('menu');
$('mu').onclick = () => { toggleMute(); render(); };
$('rb').onclick = () => box('box rl', $('rl').innerHTML + deckCard(run.deckId) + `<button class="p" data-act="close">${t('close')}</button>`);
$('coach').onclick = e => { if (e.target.closest('[data-nx]')) { newGame(undefined, gameOpts()); showScr('intro'); } };
$('st').onclick = e => { if (e.target.closest('[data-mp]') && !ui.busy) mapBox(true); };
$('ob').onclick = e => {
  const d = e.target.closest('button')?.dataset || {};
  if (d.buy !== undefined) return act({ t: 'buy', o: +d.buy }, () => snd('buy')).then(r => r && shop());
  if (d.reroll) return act({ t: 'reroll' }, () => snd('sel')).then(r => r && shop());
  if (d.sell !== undefined) return act({ t: 'sell', m: +d.sell }, () => snd('coin')).then(r => r && shop());
  if (d.act === 'close') return ($('ov').hidden = true);
  if (d.act === 'cfyes' || d.act === 'cfno') { $('ov').hidden = true; const f = d.act === 'cfyes' && cfm; cfm = null; return f && f(); }
  if (d.act === 'reward') return rewardBox();
  if (d.rw) { setCol(ARM.claim(col, d.rw)); caosNew = false; snd('buy'); return box('box cf', `<p class="tt ok sm">${t('rw.got', { name: t('card.' + d.rw) })}</p><button class="p pri" data-act="menu">${t('rw.ok')}</button>`); }
  if (d.act === 'menu') { $('ov').hidden = true; return showScr('menu'); }
  if (d.act === 'shop') { snd('coin'); return shop(); }
  if (d.act === 'next') { apply(run, { t: 'next' }); save(); if (run.phase === 'map') return mapBox(); $('ov').hidden = true; render(); return showScr('intro'); }
  if (d.act === 'map') { snd('coin'); return mapBox(); }
  if (d.go !== undefined || d.ev !== undefined) return d.go !== undefined ? doGo(+d.go) : doEv(+d.ev);
  if (d.act === 'new') { $('ov').hidden = true; newGame(undefined, run.phase === 'lost' && run.boss ? { boss: run.boss, deck: run.deckId, specials: run.specials, ...CON.poolOpts(col) } : run.endless ? endlessOpts() : gameOpts()); return showScr('intro'); } // derrota: tenta a mesma Velha
};
// volumes: aplica na hora; efeitos tocam um 'sel' para ouvir o nível
$('scr').oninput = e => {
  const i = e.target, v = +i.value, k = i.id.slice(2);
  $('vp-' + k).textContent = v * 10 + '%';
  if (k === 'sfx') { setSfxVol(v); snd('sel'); } else { setMusicVol(v); syncMusic(run.phase); }
};
$('scr').onclick = e => {
  const k = $('scr').dataset.k, a = e.target.closest('button')?.dataset.s;
  if (e.target.closest('input')) return; // slider de volume: tratado no oninput
  snd('sel');
  if (k === 'title') return showScr('menu');
  if (a === 'cont') { run = loadSave(); toasted.clear(); lastEnd = null; t0 = Date.now(); undos = 0; ui = { sel: null, wc: 'R', busy: false, tut: null, frame: null, log: [t('msg.resumed')] }; render(); if (run.phase === 'play') return showScr('intro'); $('scr').hidden = true; return flow(); }
  if (a === 'play' || a === 'inf') {
    if (a === 'inf' && !COL.ladOpen(col)) return snd('bad'); // trancada: o motivo já está escrito embaixo do botão
    mode = a === 'inf' ? 'inf' : 'normal';
    ladSel = null;
    return showScr('deck');
  }
  if (a === 'jogar') return showScr('jogar');
  if (a === 'deck') return showScr('deck');
  if (a === 'start') { newGame(undefined, mode === 'inf' ? endlessOpts() : gameOpts()); return showScr('intro'); }
  if (a === 'mesa') { mesaBack = 'deck'; return showScr('mesa'); }
  if (a === 'arm') return showScr('arm');
  if (a === 'nb') return showScr('nb');
  if (a === 'rw') return rewardBox();
  const x = e.target.closest('button')?.dataset || {}, nm = id => t('card.' + id);
  if (x.nbtab) { nbTab = x.nbtab; return rescr('nb', `[data-nbtab="${nbTab}"]`); }
  if (x.cptab) { cpTab = x.cptab; return rescr('nb', `[data-cptab="${cpTab}"]`); }
  if (x.nberase !== undefined) return confirmBox(t('nb.cf'), () => { NUM.clear(); num = NUM.fresh(); rescr('nb', '[data-nberase]'); live(t('nb.erased')); });
  if (x.tab) { armTab = x.tab; return rescr('arm', `[data-tab="${x.tab}"]`); }
  if (x.md) { setCol(COL.pickDeck(col, x.md)); mesaBack = 'arm'; return showScr('mesa'); }
  if (x.bd) return confirmBox(t('arm.cf.deck', { name: t('dk.name.' + x.bd), n: ECO.DECK_PRICE[x.bd] }), () => armDo(ARM.buyDeck(col, x.bd, bank(), beaten().length), `[data-md="${x.bd}"]`, 'buy'));
  if (x.bg) return armDo(ARM.buyCard(col, x.bg, bank(), ARM.utcDay()), `[data-bg="${x.bg}"]`, 'buy');
  if (x.fu) return confirmBox(t('arm.cf.fuse', { n: ECO.FUSE_N, name: nm(x.fu), to: nm(ECO.FUSE[x.fu]) }), () => {
    const r = ARM.fuse(col, x.fu), g = r.st ? CON.grant(r.st, 'fundir') : null; // Fundir uma carta: a conquista sai na hora
    if (g && g.coins) { setBank(bank() + g.coins); r.st = g.st; toast(t('toast.got', { name: t('ach.fundir.n'), n: g.coins })); }
    armDo(r, `[data-fu="${x.fu}"]`, 'buy');
  });
  if (x.bb) return armDo(ARM.buyBack(col, x.bb, bank()), `[data-eq="${x.bb}"]`, 'buy');
  if (x.eq !== undefined) { setCol(ARM.equipBack(col, x.eq || col.backs.eq)); snd('sel'); return rescr('arm', `[data-eq="${x.eq}"]`); }
  if (x.sl) return confirmBox(t('arm.cf.sell', { name: nm(x.sl), n: ARM.sellPrice(x.sl) }), () => armDo(ARM.sell(col, x.sl), '[data-tab="thrift"]', 'coin'));
  if (x.lad !== undefined) { ladSel = +x.lad; return rescr('deck', `[data-lad="${x.lad}"]`); }
  const dd = e.target.closest('[data-d]'), rm = e.target.closest('[data-rm]'), sp = e.target.closest('[data-sp]');
  if (dd) { if (!COL.ownsDeck(col, dd.dataset.d)) return snd('bad'); setCol(COL.pickDeck(col, dd.dataset.d)); ladSel = null; return rescr('deck', `[data-d="${dd.dataset.d}"]`); }
  if (rm || sp) { // troca na mesa: a taxa sai do Banco
    const id = rm ? col.decks[col.sel].slots[+rm.dataset.rm] : sp.dataset.sp;
    const r = rm ? COL.removeFromSlot(col, col.sel, +rm.dataset.rm, bank()) : COL.addToSlot(col, col.sel, id, bank());
    if (r.why) { snd('bad'); return live(t('mt.why.' + r.why, { n: r.why === 'max' ? ECO.MAX_COPIES : ECO.SWAP_FEE })); }
    setBank(bank() - r.fee);
    setNum(NUM.coin(num, 'armOut', r.fee));
    setCol(r.st);
    snd('coin');
    return rescr('mesa', `[data-sp="${id}"]`);
  }
  if (a === 'tut') { $('scr').hidden = true; return startTut(); }
  if (a === 'menu') return showScr('menu');
  if (a === 'cfg' || a === 'boss') return showScr(a);
  if (e.target.closest('[data-b]')) { newGame(undefined, { boss: e.target.closest('[data-b]').dataset.b, ...COL.deckOpts(col), ...CON.poolOpts(col) }); return showScr('intro'); }
  if (a === 'cb') { localStorage.setItem(CB_KEY, cb() ? '0' : '1'); document.body.classList.toggle('cb', cb()); return showScr('cfg'); }
  if (a === 'lang') { const L = ['pt', 'en', 'es']; const l = L[(L.indexOf(getLang()) + 1) % 3]; localStorage.setItem(LANG_KEY, l); applyLang(l); render(); return showScr('cfg'); }
  if (a === 'anm') { localStorage.setItem(ANIM_KEY, { 1: '2', 2: '0', 0: '1' }[anim()]); return showScr('cfg'); }
  if (a === 'vib') { localStorage.setItem(VIB_KEY, localStorage.getItem(VIB_KEY) === '0' ? '1' : '0'); vib(30); return showScr('cfg'); }
  if (a === 'go') {
    $('scr').hidden = true;
    if (run.phase !== 'play') flow();
    else if (!localStorage.getItem(DECK_KEY)) { localStorage.setItem(DECK_KEY, '1'); box('box rl', deckCard(run.deckId) + `<button class="p" data-act="close">${t('deck.ok')}</button>`); } // 1ª partida: mostra a ficha uma vez
  }
};

{ const c = document.createElement('div'); c.id = 'toasts'; c.setAttribute('aria-live', 'polite'); document.body.append(c); } // avisos no canto (não bloqueiam toque)
document.addEventListener('visibilitychange', () => syncMusic(run.phase));
document.body.classList.toggle('cb', cb());
// PWA: só em produção. Aviso aparece quando há worker novo esperando (atualização, não 1ª instalação)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  let clicked = false;
  const sc = navigator.serviceWorker, upd = w => {
    if ($('upd')) return;
    const b = document.createElement('button');
    b.id = 'upd'; b.textContent = t('upd');
    b.onclick = () => { save(); clicked = true; w.postMessage('skip'); };
    document.body.append(b);
  };
  sc.oncontrollerchange = () => clicked && location.reload();
  sc.register('/sw.js').then(reg => {
    if (reg.waiting && sc.controller) upd(reg.waiting);
    reg.onupdatefound = () => { const w = reg.installing; w.onstatechange = () => w.state === 'installed' && sc.controller && upd(w); };
  });
}
// shortcut: test build shows DEV to anyone with the URL; require server-side admin role once accounts exist (PRD E5).
if (import.meta.env.DEV || import.meta.env.VITE_DEV_MENU === '1')
  import('./ui/dev.js').then(m => m.default({ getRun: () => run, render, save, shop, showEnd, newGame }));

// idioma: salvo > navegador (pt, es, senão en). Texto fixo do index.html é reescrito aqui.
const LANG_KEY = 'velhaco.lang', HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es' };
function applyLang(l) {
  setLang(l);
  document.documentElement.lang = HTML_LANG[l];
  $('et').lastChild.textContent = t('btn.end');
  for (const [id, k] of [['et', 'end'], ['ds', 'disc'], ['un', 'undo'], ['rb', 'rules'], ['mn', 'menu'], ['mu', 'sound']]) $(id).setAttribute('aria-label', t('aria.' + k));
  $('rl').innerHTML = '<ul>' + [1, 2, 3, 4, 5, 6, 7, 8].map(i => `<li>${t('rl.' + i)}</li>`).join('') + '</ul>';
}
const nav = (navigator.language || '').slice(0, 2), sl = localStorage.getItem(LANG_KEY);
applyLang(HTML_LANG[sl] ? sl : nav === 'pt' ? 'pt' : nav === 'es' ? 'es' : 'en');

escala();
addEventListener('resize', escala);
LIVRO.onchange = () => { if (!$('scr').hidden) showScr($('scr').dataset.k); };
// fundo da tela inicial; não salva, para não apagar uma partida guardada
run = createRun(randomSeed());
render();
showScr('title');
