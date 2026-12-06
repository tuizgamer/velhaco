// UI do jogo: desenha o estado do engine e transforma toques em ações. Não contém regra de jogo.
import './style.css';
import { ENGINE_VERSION, createRun, apply, isOver, findShapes, links, cellsOf, isFull, scoreShape, defeatTip, undo } from './engine/index.js';
import * as R from './content/rules.js';
import { modById, RARITY, FINISHES } from './content/mods.js';
import { DECKS } from './content/decks.js';
import { TUTORIAL, TUTORIAL_RUN } from './content/tutorial.js';
import { snd, sound, toggleMute } from './ui/sound.js';
import { music, syncMusic, toggleMusic } from './ui/music.js';

const $ = id => document.getElementById(id);
const ANIM_KEY = 'velhaco.anim', VIB_KEY = 'velhaco.vib';
const anim = () => localStorage.getItem(ANIM_KEY) ?? '1'; // '1' | '2' | '0' (pular)
const speed = () => +anim() || 1;
let tap = false; // toque durante a animação pula para o fim
const skipping = () => tap || anim() === '0'; // PULAR mostra o estado final na hora
const sleep = t => (skipping() ? Promise.resolve() : new Promise(r => setTimeout(r, t / speed())));
const vib = p => { if (localStorage.getItem(VIB_KEY) !== '0' && navigator.vibrate) navigator.vibrate(p); };
const live = t => { const e = $('live'); e.textContent = ''; setTimeout(() => (e.textContent = t), 50); };
const SYM_NAME = { a: 'círculo', b: 'triângulo', c: 'quadrado', d: 'losango' };
const ICO = (n, c = 'ic') => `<img class="${c}" src="/icons/ICO-${n}.png" alt="">`;
const symI = s => `<i class="mn in mn-${s}"></i>`;
const cardName = c => (c.a ? R.ACTION_CARDS[c.a][1] : `${R.COLOR_NAME[c.c]}, ${SYM_NAME[c.s]}, ${c.n}`);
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
function newGame(seed = randomSeed()) {
  run = createRun(seed);
  ui = { sel: null, wc: 'R', busy: false, tut: null, frame: null, log: ['Escolha uma carta e depois uma casa.'] };
  save();
  render();
}
// Banco do jogador (T$ que sobram no fim da partida). Só no navegador, fora do engine; partida DEV não conta.
const DECK_KEY = 'velhaco.deckseen', TUT_KEY = 'velhaco.tutdone', BANK_KEY = 'velhaco.bank', banked = new WeakSet();
const bank = () => +localStorage.getItem(BANK_KEY) || 0;
function save() {
  if (!run || run.tutorial) return;
  if (isOver(run) && !run.dev && !banked.has(run)) { banked.add(run); localStorage.setItem(BANK_KEY, bank() + run.coins); }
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
    ui.log = res.log.length ? res.log : ['Nenhuma forma foi feita.'];
    live(res.frames.flatMap(f => f.shapes || []).map(x => `${x.k}: O ${x.chips} × X ${x.mult} = ${x.pts}`).join('. ') || 'Nenhuma forma foi feita.');
  }
  save();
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
    ui.log = ['Siga a dica: toque na carta e na casa que estão piscando.'];
    return render();
  }
  const action = { t: 'place', h, i };
  if (card.a === 'wild') action.wc = ui.wc;
  const res = await act(action, () => { ui.sel = null; snd('place'); vib(15); live(`${cardName(card)} na casa ${i + 1}.`); });
  if (!res) return;
  if (!res.resolved) { ui.log = ['Jogue outra carta ou toque em ENCERRAR.']; live(`${run.placed} de ${R.CARDS_PER_TURN} cartas nesta jogada.`); }
  if (ui.tut != null) {
    tutAdv();
    if (res.resolved && TUTORIAL[ui.tut].end) tutAdv();
  }
  render();
}

async function endTurn() {
  if (ui.tut != null && !TUTORIAL[ui.tut].end) {
    snd('bad');
    ui.log = ['Siga a dica do treino.'];
    return render();
  }
  const res = await act({ t: 'end' });
  if (res && ui.tut != null && TUTORIAL[ui.tut].end) { tutAdv(); render(); }
}

function doUndo() {
  const r = !ui.busy && ui.tut == null && undo(run);
  if (!r) return snd('bad');
  run = r;
  ui.sel = null;
  ui.log = ['Jogada desfeita.'];
  save();
  render();
  snd('sel');
  live('Carta desfeita.');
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
  const a = c.a, k = a ? ACT_MN[a] : c.s, name = a ? R.ACTION_CARDS[a][1] : R.COLOR_NAME[c.c], big = a === 'p2' ? '+2' : String(c.n);
  const ty = a === 'p2' ? '<i class="ty t2">+2</i>' : `<i class="ty"><i class="mn mn-${k}"></i></i>`;
  const win = `<span class="wn">${a && a !== 'p2' ? ACT_ART[a] : `<b class="nm" data-n="${big}">${big}</b>`}</span>`;
  return `<div class="pc"><div class="card k${c.c} a-${a || 'n'}${cell ? ' cn' : ''}">${ty}${a || cell ? '' : `<i class="vl">${c.n}</i>`}${win}${cell ? '' : `<span class="fm">${name}${a === 'p2' ? '' : `<i class="mn mn-${k}"></i>`}</span>`}</div></div>`;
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
    const t = links(c, o), s = (t.c ? '+' : '') + (t.s ? '×' : '') + (t.n ? '=' : '');
    if (s) h += `<i class="lk ${cl}">${s}</i>`;
  }
  return h;
}
// mostra que ligação a carta selecionada faria naquela casa vazia
function ghost(B, n, i, sel) {
  if (!sel || ui.busy || sel.a === 'clear') return '';
  const r = (i / n) | 0, x = i % n, me = sel.a === 'wild' ? { ...sel, c: ui.wc } : sel, ops = new Set();
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const y = r + dr, z = x + dc;
      if (y < 0 || y >= n || z < 0 || z >= n) continue;
      const o = B[y * n + z];
      if (!o) continue;
      const t = links(me, o);
      if (t.c) ops.add('+');
      if (t.s) ops.add('×');
      if (t.n) ops.add('=');
    }
  return ops.size ? `<span class="gh">${[...ops].join('')}</span>` : '';
}

function render() {
  const a = document.activeElement, d = a && a.dataset, fq = d && (d.i != null ? `#bd [data-i="${d.i}"]` : d.h != null ? `#hd [data-h="${d.h}"]` : d.k != null ? `#pk [data-k="${d.k}"]` : null);
  const n = run.size, F = ui.frame, B = F ? F.board : run.board, score = ui.disp ?? (F ? F.score : run.score);
  const sel = run.hand[ui.sel], T = ui.tut != null ? TUTORIAL[ui.tut] : null, hint = T && T.go ? T.go[1] : -1;
  const pv = ui.busy ? [] : findShapes(B, n), pre = new Set(pv.flatMap(cellsOf)), tg = {};
  const clr = new Set(F && F.clr ? F.clr : []), pops = ui.pops || (F && F.pops) || {};
  pv.forEach(sh => (tg[sh.idx[0]] = sh.k === 'Quadrado' ? '2×2' : sh.k === 'T' ? 'T' : sh.k === 'Z' ? 'Z' : 'L' + sh.idx.length));

  $('st').innerHTML =
    `<div>${ICO('fase', 'ic s')}<small>FASE</small><b>${run.blind + 1}/${R.TARGETS.length}</b>${run.dev ? ' <small>DEV</small>' : ''}</div>` +
    `<div>${ICO('pontos', 'ic s')}<small>PONTOS</small><b id="sc">${score}/${run.target}</b><i class="bar${near(score) ? ' near' : ''}"><i></i></i></div>` +
    `<div>${ICO('tostao', 'ic s')}<b>${run.coins}</b></div>`;
  $('st').querySelector('.bar i').style.width = Math.min(100, Math.round((score / run.target) * 100)) + '%'; // via CSSOM: a CSP não libera style="" inline

  // máximos não ficam no engine: derivam de rules.js + mods (mesma conta do startBlind)
  const mvMax = Math.max(run.moves, R.MOVES + (run.mods.includes('mv') ? 2 : 0)), dcMax = Math.max(run.disc, R.DISCARDS + (run.mods.includes('dc') ? 2 : 0));
  const ctr = (cls, label, ico, left, max, txt) =>
    `<div class="ct ${cls}${left === 1 ? ' last' : ''}${left === 0 ? ' zero' : ''}" role="group" aria-label="${left} de ${max} ${txt} restantes"><span class="cl">${ico}${label}</span><b class="cn" aria-hidden="true">${left}</b><span class="pp" aria-hidden="true">${Array.from({ length: max }, (_, k) => `<i class="${k < left ? 'on' : ''}"></i>`).join('')}</span></div>`;
  const hudH = ctr('mv', 'JOGADAS', ICO('jogadas', 'ic s'), run.moves, mvMax, 'jogadas') + ctr('dc', 'DESCARTES', ICO('descartes', 'ic s'), run.disc, dcMax, 'descartes');
  if ($('hud').innerHTML !== hudH) $('hud').innerHTML = hudH; // só troca o DOM se mudou: o pulso da última não reinicia
  const cp = Math.min(run.placed, R.CARDS_PER_TURN);
  $('cs').setAttribute('aria-label', `${cp} de ${R.CARDS_PER_TURN} cartas nesta jogada`);
  $('cs').innerHTML = `<span class="cl">CARTAS NESTA JOGADA</span><span class="sl" aria-hidden="true">${Array.from({ length: R.CARDS_PER_TURN }, (_, k) => `<i class="${k < cp ? 'on' : ''}"></i>`).join('')}</span><b aria-hidden="true">${cp} de ${R.CARDS_PER_TURN}</b>`;

  const bd = $('bd');
  bd.style.setProperty('--n', n);
  bd.className = 'board' + (n > 3 ? ' b4' : '');
  bd.innerHTML = B.map((c, i) => {
    const t = sel && !ui.busy && (sel.a === 'clear' ? c : !c);
    return `<button class="cell${c ? ' f' : ''}${t ? ' tgt' : ''}${clr.has(i) ? ' clr' : ''}${ui.fall && ui.fall.has(i) ? ' fall' : ''}${pre.has(i) ? ' pre' : ''}${hint === i ? ' hint' : ''}" data-i="${i}" tabindex="${i === (ui.fc | 0) ? 0 : -1}" aria-label="Linha ${((i / n) | 0) + 1}, coluna ${(i % n) + 1}: ${c ? cardName(c) : 'vazia'}">` +
      `${c ? cardEl(c, true) + badges(B, n, i) : ghost(B, n, i, sel)}${tg[i] ? `<i class="tag">${tg[i]}</i>` : ''}${pops[i] ? `<em class="pop">${pops[i]}</em>` : ''}</button>`;
  }).join('');

  $('hd').style.setProperty('--n', run.hand.length);
  const pileH = `<div class="pile" role="img" aria-label="Baralho: ${run.deck.length} cartas restantes"><img src="/brand/VERSO-1.png" alt=""><b aria-hidden="true">${run.deck.length}</b></div>`;
  $('cs').insertAdjacentHTML('beforeend', pileH);
  $('hd').innerHTML = run.hand.map((c, i) =>
    `<button class="h${i === ui.sel ? ' sel' : ''}${T && T.go && c.id === T.go[0] ? ' hint' : ''}" data-h="${i}" aria-pressed="${i === ui.sel}" aria-label="${cardName(c)}">${cardEl(c.a === 'wild' && i === ui.sel ? { ...c, c: ui.wc } : c)}</button>`).join('') + pileH;

  $('pk').hidden = !(sel && sel.a === 'wild');
  $('msg').hidden = !$('pk').hidden;
  $('pk').innerHTML = '<b>FAMÍLIA:</b> ' + R.COLORS.map(k => `<button class="sw k${k}${ui.wc === k ? ' on' : ''}" data-k="${k}" aria-pressed="${ui.wc === k}" aria-label="${R.COLOR_NAME[k]}"></button>`).join('');
  $('msg').innerHTML =
    (sel && !sel.a ? `<div><b>${R.COLOR_NAME[sel.c]} ${symI(sel.s)} ${sel.n}</b> · liga: + Família · × Tipo · = Valor</div>` : '') +
    pv.slice(0, 2).map(sh => `<div><b>Prévia: ${scoreShape(B, n, sh, 0, run.mods).text}</b></div>`).join('') +
    (pv.length ? '<div>Forma pronta: toque em ENCERRAR</div>' : '') +
    ui.log.slice(0, 2).map(l => `<div>${l}</div>`).join('');

  $('ds').setAttribute('aria-label', `Descartar a carta selecionada (restam ${run.disc})`);
  $('ds').disabled = ui.busy || ui.sel == null || !run.disc;
  $('un').disabled = ui.busy || ui.tut != null || !undo(run);
  $('et').disabled = ui.busy || (!run.placed && !isFull(run.board));
  $('et').className = 'p' + (T && T.end ? ' hint' : '') + (run.placed && !$('et').disabled ? ' go' : '');
  $('ds').className = 'p ico' + (T && T.ds ? ' hint' : '');
  $('mu').firstElementChild.src = `/icons/ICO-som-${sound.muted ? 'desligado' : 'ligado'}.png`;
  syncMusic(run.phase);

  const co = $('coach');
  co.hidden = !T;
  if (T) co.innerHTML = T.t + (T.fin ? '<br><button class="p pri" data-nx="1">Jogar de verdade</button>' : '');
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
function showEnd() {
  if (run.phase === 'play') return;
  const { miss, tip } = defeatTip(run), lost = run.phase === 'lost', last = run.phase === 'victory';
  snd(lost ? 'lose' : 'win');
  vib(lost ? [200, 80, 200, 80, 300] : [100, 60, 100, 60, 100, 60, 300]);
  live(lost ? `Deu velha! ${run.score} de ${run.target} pontos.` : last ? 'Vitória!' : 'Fase completa! Vá ao Mascate.');
  const rw = `<div class="rw"><div>${ICO('fase', 'ic s')}<small>FASE</small><b>${run.blind + 1}</b></div><div>${ICO('pontos', 'ic s')}<small>PONTOS</small><b>${run.score}</b></div></div>`;
  box('box', lost
    ? `${ICO('a-velha', 'ic vel')}<p class="tt">DEU VELHA!</p><p>${run.score} de ${run.target} pontos na fase ${run.blind + 1}.</p><p class="why"><b>${miss === 1 ? 'Faltou 1 ponto' : `Faltaram ${miss} pontos`}.</b><br>${tip}</p>${rw}<button class="p pri" data-act="new">Tentar de novo</button><button class="p" data-act="menu">${ICO('menu', 'ic s')}Menu</button>`
    : `<p class="tt ok${last ? ' tx' : ''}">${last ? 'VITÓRIA!' : 'FASE COMPLETA!'}</p><p>${run.score} pontos no total (meta ${run.target}).${last ? ` Você venceu as ${R.TARGETS.length} fases.` : ` Recompensa: ${gainText()}.`}</p><button class="p pri" data-act="${last ? 'new' : 'shop'}">${last ? 'Novo jogo' : `${ICO('mascate', 'ic s')}Ir ao Mascate`}</button>`);
}
const gainText = () => {
  const g = run.gains;
  return `T$${g.base} da fase + T$${g.moves} das jogadas que sobraram + T$${g.interest} de juros = T$${run.gain}`;
};
// Carta de Trapaça (FRENTE-trapaca): moldura na cor do arquétipo; raridade = rótulo + losangos + moldura; acabamento = efeito sob o texto + etiqueta.
const ARCH_K = { Família: 'R', Tipo: 'B', Valor: 'G', Posição: 'Y', Cascata: 'P', Economia: 'E', Regra: 'A', Geral: 'A' };
const RAR_N = { comum: 1, incomum: 2, raro: 3 };
const cap = t => t[0] + t.slice(1).toLowerCase();
const finTag = fin => (fin && fin !== 'base' ? `<em class="ar">${FINISHES[fin].name}</em>` : '');
function trapCard(m, fin, price) {
  const f = fin && fin !== 'base' ? fin : '';
  return `<div class="tc k${ARCH_K[m.arch]} r-${m.rarity}${f ? ' f-' + f : ''}" aria-hidden="true"><i class="fx"></i><span class="tn${m.name.length > 10 ? ' l' : ''}">${m.name}</span><span class="tw"><i class="pa pa-t-${m.id}"></i></span>` +
    `<span class="tr">${'<i class="mn mn-d"></i>'.repeat(RAR_N[m.rarity])} ${RARITY[m.rarity].name}</span><span class="ta">${m.arch}</span><span class="td">${m.desc}</span>${price == null ? '' : `<span class="tp">T$${price}</span>`}${f ? `<em class="tf">${FINISHES[f].name}</em>` : ''}</div>`;
}
// Ficha do baralho: carta de exemplo + o que olhar e como entra na conta (dados em content/decks.js)
function deckCard(d = DECKS.inicial) {
  return `<div class="dk"><b>FICHA DO BARALHO: ${d.name.toUpperCase()}</b><div class="dr">${cardEl(d.sample)}<ul>` +
    d.attrs.map(a => `<li><b>${a.nome}</b>: olhe ${a.onde}. Ligação <b>${a.sinal}</b>: ${a.conta}.</li>`).join('') +
    `</ul></div></div>`;
}
function shop() {
  const full = run.mods.length >= R.MAX_MODS;
  const rows = run.offer.map((o, i) => {
    const m = modById(o.id), can = !o.ok && !run.bought && !full && run.coins >= o.price;
    const lock = !o.ok && run.bought, fd = o.fin !== 'base';
    return `<div class="it${can ? ' can' : ''}${o.ok ? ' got' : ''}${lock ? ' lock' : ''}">${trapCard(m, o.fin, o.price)}<div class="tx"><b>${m.name}</b><small class="mt">${cap(RARITY[m.rarity].name)} · ${m.arch}${fd ? ` · ${FINISHES[o.fin].name}` : ''}</small><small>${m.desc}${fd ? ` <span class="fd">${FINISHES[o.fin].name}: ${FINISHES[o.fin].desc}.</span>` : ''}</small></div>` +
      `<button class="p" data-buy="${i}"${can ? '' : ' disabled'}>${o.ok ? 'TEM' : lock ? 'TRAVADO' : full ? 'VENDA UMA' : can ? 'COMPRAR T$' + o.price : 'FALTA T$' + (o.price - run.coins)}</button></div>`;
  }).join('');
  const rc = R.REROLL_BASE + run.rerolls;
  const owned = run.mods.length
    ? `<div class="mi" role="group" aria-label="Suas Trapaças ${run.mods.length} de ${R.MAX_MODS}">${run.mods.map((o, i) => `<span><i><i class="pa pa-t-${o.id}"></i>${modById(o.id).name}${finTag(o.fin)}</i>${o.id === 'big' ? '' : `<button class="p" data-sell="${i}" aria-label="Vender ${modById(o.id).name}">VENDER T$${Math.floor(o.paid / 2)}</button>`}</span>`).join('')}</div>`
    : '';
  box('box sh',
    `<div class="shp"><div class="shl"><div class="hd">${ICO('mascate')}MASCATE</div>` +
    `<div class="wl" aria-label="Você tem ${run.coins} Tostões">${ICO('tostao')}T$ ${run.coins}</div>` +
    (run.gain ? `<p class="gn">Você ganhou ${gainText()}.</p>` : '') +
    `<p class="gn">${run.bought ? 'Você já comprou nesta visita: as outras ofertas travaram.' : 'O Mascate passa e vai embora: <b>1 compra</b> por visita. Pular não dá bônus, só juros (T$1 a cada T$5 guardados, até T$3).'}</p>` +
    (full && !run.bought ? `<p class="gn warn">Espaços cheios (${run.mods.length}/${R.MAX_MODS}): venda uma Trapaça para poder comprar.</p>` : '') +
    `<button class="p rr" data-reroll="1"${run.bought || run.coins < rc ? ' disabled' : ''}>${ICO('descartar', 'ic s')}RERROLAR T$${rc}</button>${owned ? `<p class="gn">SUAS TRAPAÇAS ${run.mods.length}/${R.MAX_MODS}</p>` : ''}${owned}` +
    `<div class="ft"><button class="p pri" data-act="next" aria-label="Seguir para a fase ${run.blind + 2}">SEGUIR${ICO('fase')}</button></div></div><div class="sho">${rows}</div></div>`);
}

// ---------- telas ----------
const mb = (s, ico, t) => `<button class="p big" data-s="${s}">${ICO(ico, 'ic')}${t}</button>`;
function showScr(k) {
  const e = $('scr');
  e.hidden = false;
  e.dataset.k = k;
  e.className = k;
  const mini = `<img src="/brand/VERSO-1.png" alt="">${cardEl({ c: 'R', s: 'a', n: 7 })}${cardEl({ c: 'W', a: 'wild' })}`;
  const logo = '<img class="lgi" src="/brand/LOGO-A-vertical-transparente.png" alt="VELHACO">';
  const saved = loadSave();
  e.innerHTML = {
    title: `${logo}<div class="dm">${mini}</div><p class="bl">TOQUE PARA COMEÇAR</p>`,
    menu: `<div class="sp">${logo}<p class="bk">BANCO: T$${bank()}</p>${saved ? mb('cont', 'fase', 'CONTINUAR') : ''}${mb('play', 'encerrar', 'NOVO JOGO')}${mb('tut', 'ajuda', `TUTORIAL${localStorage.getItem(TUT_KEY) ? ': FEITO' : ''}`)}${mb('snd', sound.muted ? 'som-desligado' : 'som-ligado', `SOM: ${sound.muted ? 'OFF' : 'ON'}`)}${mb('mus', 'musica', `MÚSICA: ${music.on ? 'ON' : 'OFF'}`)}${mb('cb', 'config', `DALTÔNICO: ${cb() ? 'ON' : 'OFF'}`)}${mb('anm', 'config', `ANIMAÇÃO: ${{ 1: '1×', 2: '2×', 0: 'PULAR' }[anim()]}`)}${'vibrate' in navigator ? mb('vib', 'config', `VIBRAÇÃO: ${localStorage.getItem(VIB_KEY) === '0' ? 'OFF' : 'ON'}`) : ''}</div><div class="sc"><div class="dm">${mini}</div><p class="sub">Carta, casa. Faça linhas, T, quadrados e Z e trapaceie a Velha.</p></div>`,
    intro: `<div class="lg sm">FASE ${run.blind + 1}/${R.TARGETS.length}</div><div class="pn">META<b>${run.target}</b></div><div class="pn">JOGADAS<b>${run.moves}</b></div><div class="pn">DESCARTES<b>${run.disc}</b></div><div class="pn">TABULEIRO<b>${run.size}×${run.size}</b></div><div class="pn">SEED<b>${run.seed}</b></div><button class="p big pri" data-s="go">ENTRAR NA PARTIDA</button>`,
  }[k];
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
$('rb').onclick = () => box('box rl', $('rl').innerHTML + deckCard() + '<button class="p" data-act="close">FECHAR</button>');
$('coach').onclick = e => { if (e.target.closest('[data-nx]')) { newGame(); showScr('intro'); } };
$('ob').onclick = e => {
  const d = e.target.closest('button')?.dataset || {};
  if (d.buy !== undefined) return act({ t: 'buy', o: +d.buy }, () => snd('buy')).then(r => r && shop());
  if (d.reroll) return act({ t: 'reroll' }, () => snd('sel')).then(r => r && shop());
  if (d.sell !== undefined) return act({ t: 'sell', m: +d.sell }, () => snd('coin')).then(r => r && shop());
  if (d.act === 'close') return ($('ov').hidden = true);
  if (d.act === 'menu') { $('ov').hidden = true; return showScr('menu'); }
  if (d.act === 'shop') { snd('coin'); return shop(); }
  if (d.act === 'next') { apply(run, { t: 'next' }); save(); $('ov').hidden = true; render(); return showScr('intro'); }
  if (d.act === 'new') { $('ov').hidden = true; newGame(); return showScr('intro'); }
};
$('scr').onclick = e => {
  const k = $('scr').dataset.k, a = e.target.closest('button')?.dataset.s;
  snd('sel');
  if (k === 'title') return showScr('menu');
  if (a === 'cont') { run = loadSave(); ui = { sel: null, wc: 'R', busy: false, tut: null, frame: null, log: ['Partida retomada.'] }; render(); return showScr('intro'); }
  if (a === 'play') { newGame(); return showScr('intro'); }
  if (a === 'tut') { $('scr').hidden = true; return startTut(); }
  if (a === 'snd') { toggleMute(); render(); return showScr('menu'); }
  if (a === 'mus') { toggleMusic(); render(); return showScr('menu'); }
  if (a === 'cb') { localStorage.setItem(CB_KEY, cb() ? '0' : '1'); document.body.classList.toggle('cb', cb()); return showScr('menu'); }
  if (a === 'anm') { localStorage.setItem(ANIM_KEY, { 1: '2', 2: '0', 0: '1' }[anim()]); return showScr('menu'); }
  if (a === 'vib') { localStorage.setItem(VIB_KEY, localStorage.getItem(VIB_KEY) === '0' ? '1' : '0'); vib(30); return showScr('menu'); }
  if (a === 'go') {
    $('scr').hidden = true;
    if (run.phase === 'shop') shop();
    else if (!localStorage.getItem(DECK_KEY)) { localStorage.setItem(DECK_KEY, '1'); box('box rl', deckCard() + '<button class="p" data-act="close">ENTENDI</button>'); } // 1ª partida: mostra a ficha uma vez
  }
};

document.addEventListener('visibilitychange', () => syncMusic(run.phase));
document.body.classList.toggle('cb', cb());
// PWA: só em produção. Aviso aparece quando há worker novo esperando (atualização, não 1ª instalação)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  let clicked = false;
  const sc = navigator.serviceWorker, upd = w => {
    if ($('upd')) return;
    const b = document.createElement('button');
    b.id = 'upd'; b.textContent = 'NOVA VERSÃO · TOCAR PARA ATUALIZAR';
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

// fundo da tela inicial; não salva, para não apagar uma partida guardada
run = createRun(randomSeed());
render();
showScr('title');
