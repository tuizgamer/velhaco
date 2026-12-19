// A partida em blocos cinza. Nenhuma regra aqui: só chama o engine e desenha o estado.
import { createRun, apply, undo, findShapes, scoreShape, links, isFixed, isNum, allDiff, isFull, rulesOf, cardsPerTurn, bossOf, shapeName, cellsOf, defeatTip } from '../engine/index.js';
import { BOSSES, bossById } from '../content/bosses.js';
import { DECK_IDS } from '../content/decks.js';
import { modById } from '../content/mods.js';
import { COLORS, TARGETS, MAX_MODS } from '../content/rules.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { carta, nomeCarta } from '../pecas/carta.js';
import { casa } from '../pecas/casa.js';
import { contador } from '../pecas/contador.js';
import { plaquinha } from '../pecas/plaquinha.js';
import { tampinha } from '../pecas/tampinha.js';

const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const semente = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => ALFA[b % 62]).join('');
const DIR = [[0, 1, 'd'], [1, 0, 'b'], [1, 1, 'db'], [1, -1, 'be']];
const SETA = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
const sinais = l => (l.c ? '+' : '') + (l.s ? '×' : '') + (l.n ? '=' : '');

// casas vizinhas (8 direções; sem diagonais na Velha Reta)
function viz(i, n, noDiag) {
  const r = (i / n) | 0, c = i % n, o = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const y = r + dr, x = c + dc;
      if ((dr || dc) && !(noDiag && dr && dc) && y >= 0 && y < n && x >= 0 && x < n) o.push(y * n + x);
    }
  return o;
}
// sinais das ligações entre cartas vizinhas, guardados na casa de origem
function ligacoes(B, n, { noDiag, dull }) {
  const out = B.map(() => []);
  B.forEach((a, i) => {
    if (!a || isFixed(a)) return;
    for (const [dr, dc, d] of DIR) {
      const y = ((i / n) | 0) + dr, x = (i % n) + dc;
      if ((noDiag && dr && dc) || y >= n || x < 0 || x >= n) continue;
      const b = B[y * n + x];
      if (!b || isFixed(b)) continue;
      const s = sinais(links(a, b, dull)) + (isNum(a) && isNum(b) && allDiff([a, b]) ? '≠' : '');
      if (s) out[i].push({ d, s });
    }
  });
  return out;
}
const total = (B, n, formas, rules, mods) => formas.reduce((a, sh) => a + scoreShape(B, n, sh, 0, mods, rules).pts, 0);

export function montar(el, params, ir) {
  const velha = typeof params.velha === 'string' && BOSSES.some(b => b.id === params.velha) ? params.velha : null;
  const baralho = typeof params.baralho === 'string' && DECK_IDS.includes(params.baralho) ? params.baralho : undefined;
  const sem = typeof params.semente === 'string' && /^[A-Za-z0-9]{1,12}$/.test(params.semente) ? params.semente : semente();
  let run = createRun(sem, { boss: velha, deck: baralho });
  let sel = null, wc = 'R', msg = t('msg.start'), previa = '', foco = 0, anim = null, timer = 0, maxJ = run.moves, maxD = run.disc;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = s => { document.getElementById('aviso').textContent = s; };

  el.innerHTML = `<div class="raiz"><div class="partida"></div><dialog class="ajuda" aria-label="${esc(t('aria.rules'))}">${[1, 2, 3].map(k => `<p>${esc(t('pt.ajuda.' + k))}</p>`).join('')}<button class="bt" type="button" data-a="fechar">${esc(t('close'))}</button></dialog></div>`;
  const raiz = el.firstChild, tela = raiz.firstChild, dlg = raiz.lastChild;

  const cheia = () => run.placed >= cardsPerTurn(run); // falta só o carimbo
  const semUso = c => (cheia() && c.a !== 'skip') || run.phase !== 'play' || (c.a === 'clear' ? !run.board.some(Boolean) : isFull(run.board));
  const apagado = () => run.phase !== 'play' || (!run.placed && !isFull(run.board));
  const podeDesfazer = () => run.phase === 'play' && run.actions.at(-1)?.t === 'place' && (run.placed > 0 || run.turn.length > 0); // Pular não conta em `placed`

  function html() {
    const ativa = !anim && run.phase === 'play', n = run.size, rules = rulesOf(run), B = anim ? anim.f.board : run.board;
    const c = ativa && sel != null ? run.hand[sel] : null;
    const formas = ativa ? findShapes(B, n, rules) : [];
    const prontas = new Set(formas.flatMap(cellsOf)), ctrs = new Set(formas.filter(s => s.k === 'Contraste').flatMap(s => s.idx));
    const alvos = new Set(c ? B.flatMap((x, i) => ((c.a === 'clear' ? x : !x) ? [i] : [])) : []);
    const com = c && c.a !== 'clear' && c.a !== 'pedra';
    const lig = ligacoes(B, n, rules), antes = com ? total(B, n, formas, rules, run.mods) : 0;
    const casas = B.map((x, i) => {
      let fant = null;
      if (com && !x) {
        const w = c.a === 'wild' ? { ...c, c: wc } : c, B2 = B.slice(), s = { c: false, s: false, n: false };
        B2[i] = w;
        for (const j of viz(i, n, rules.noDiag)) if (B[j] && !isFixed(B[j])) { const l = links(w, B[j], rules.dull); s.c ||= l.c; s.s ||= l.s; s.n ||= l.n; }
        const f2 = findShapes(B2, n, rules), dele = f2.filter(q => cellsOf(q).includes(i));
        fant = { s: sinais(s), ctr: dele.some(q => q.k === 'Contraste'), pts: dele.length ? total(B2, n, f2, rules, run.mods) - antes : 0 };
      }
      return casa({ i, n, c: x, foco: i === foco, tira: ativa && sel == null && run.turn.includes(i), alvo: alvos.has(i), fant, pronta: prontas.has(i), ctr: ctrs.has(i), clr: !!anim?.f.clr?.includes(i), pop: anim?.f.pops?.[i], ligs: lig[i] });
    }).join('');

    let txt = previa;
    if (!txt && c?.a) txt = nomeCarta(c);
    if (!txt && formas.length) {
      const rs = formas.map(sh => ({ sh, r: scoreShape(B, n, sh, 0, run.mods, rules) }));
      txt = rs.length > 1 ? t('pt.formas', { n: rs.length, pts: rs.reduce((a, x) => a + x.r.pts, 0) })
        : t('pt.conta', { k: shapeName(rs[0].sh.k), chips: rs[0].r.chips, mult: rs[0].r.mult.toLocaleString(getLang(), { maximumFractionDigits: 2 }), pts: rs[0].r.pts });
    }
    const pv = c?.a === 'wild'
      ? `<div class="fams"><span class="pk" data-cabe>${esc(t('pk'))}</span>${COLORS.map(f => `<button class="fam f${f}" data-w="${f}" data-k="w${f}" aria-pressed="${f === wc}" aria-label="${esc(t('color.' + f))}">${f === wc ? '<span class="chk">✓</span>' : ''}</button>`).join('')}</div>`
      : `<p>${esc(txt || msg)}</p>`;

    const bid = bossOf(run), b = bid && bossById(bid);
    const nm = Math.max(5, Math.min(8, run.hand.length));
    const dc = ativa && sel != null && run.disc > 0;
    const est = apagado() || anim ? 'apag' : formas.length ? 'forma' : 'pronto';
    const acoes = !anim && run.phase === 'shop'
      ? `<div class="fasefim"><b>${esc(t('pt.fase.ok', { n: run.gain }))}</b><button class="bt" data-a="prox" data-k="prox" aria-label="${esc(t('shop.next.aria', { n: run.blind + 2 }))}">${esc(t('shop.next'))}</button></div>`
      : `<div class="acoes"><button class="bt" data-cabe data-a="desc" data-k="desc" aria-disabled="${!dc}">${esc(t('aria.disc'))}</button><button class="bt" data-cabe data-a="undo" data-k="undo" aria-disabled="${!(ativa && podeDesfazer())}">${esc(t('aria.undo'))}</button><button class="carimbo ${est}" data-cabe data-a="carimbo" data-k="carimbo" aria-disabled="${est === 'apag'}">${esc(t('pt.carimbar'))}</button></div>`;
    tela.classList.toggle('velha', !!b);
    tela.classList.toggle('anim', !!anim);
    return `<header class="barra"><span data-cabe>${esc(t('in.phase', { n: run.blind + 1, max: TARGETS.length }))}</span><b data-cabe>T$${esc(run.coins)}</b><button class="aj" data-a="ajuda" data-k="ajuda" aria-label="${esc(t('aria.rules'))}">?</button></header>`
      + plaquinha({ score: anim ? anim.f.score : run.score, target: run.target })
      + (b ? `<div class="velha-l" aria-label="${esc(b.name + ': ' + b.rule)}"><span aria-hidden="true">${esc(b.icon)}</span><span>${esc(b.name + ': ' + b.rule)}</span></div>` : '')
      + `<div class="tamps">${Array.from({ length: MAX_MODS }, (_, i) => tampinha(run.mods[i], i)).join('')}</div>`
      + `<div class="area"><div class="tabuleiro n${n}" role="group" aria-label="${esc(t('pt.tab.aria'))}">${casas}</div></div>`
      + `<div class="previa">${pv}</div>`
      + `<div class="conts" data-cabe>${contador({ tipo: 'jog', label: t('hud.mv'), left: run.moves, max: maxJ })}${contador({ tipo: 'desc', label: t('hud.dc'), left: run.disc, max: maxD })}</div>`
      + `<div class="mao n${nm}${nm > 5 ? ' leque' : ''}" role="group" aria-label="${esc(t('pt.mao.aria'))}">${run.hand.map((x, h) => carta(x, { h, sel: h === sel && ativa, sem: !ativa || semUso(x) })).join('')}</div>`
      + acoes;
  }

  // refaz a tela e devolve o foco ao mesmo controle (ou à casa do foco, se ele sumiu)
  function desenhar(k) {
    const a = document.activeElement;
    k ??= raiz.contains(a) ? a.dataset?.k : null;
    if (foco >= run.size ** 2) foco = 0;
    tela.innerHTML = html();
    if (k) (tela.querySelector(`[data-k="${k}"]`) ?? tela.querySelector(`[data-k="i${foco}"]`))?.focus();
  }

  function irFim() {
    const venceu = run.phase === 'victory';
    ir('fim', { venceu, score: run.score, target: run.target, fase: run.blind + 1, dica: venceu ? '' : defeatTip(run).tip, volta: { velha, baralho } });
  }
  function depois() {
    anim = null;
    if (run.phase === 'lost' || run.phase === 'victory') return irFim();
    if (run.phase === 'shop') say(t('pt.fase.ok', { n: run.gain }));
    desenhar();
  }
  // mostra cada quadro pelo seu tempo; um toque pula para o fim
  function tocar(frames) {
    let k = 0;
    const passo = () => {
      if (k >= frames.length) return depois();
      anim = { f: frames[k++] };
      desenhar();
      timer = setTimeout(passo, anim.f.wait * (reduz ? 0.5 : 1));
    };
    passo();
  }
  const pular = () => { clearTimeout(timer); depois(); };

  function resolvido(res, antes) {
    if (!res.resolved) {
      msg = t(cheia() ? 'pt.cheia' : 'msg.more');
      return desenhar();
    }
    const pts = run.score - antes, formas = [...new Set(res.frames.flatMap(f => (f.shapes || []).map(s => shapeName(s.k))))].join(', ');
    msg = res.frames.length ? t('pt.fez', { pts, formas }) : t('msg.none');
    say(msg);
    tocar(res.frames);
  }

  function escolher(h) {
    const c = run.hand[h];
    if (!c || run.phase !== 'play') return;
    previa = '';
    if (sel === h) sel = null;
    else if (semUso(c)) previa = t(cheia() ? 'pt.cheia' : 'pt.semuso');
    else { sel = h; if (c.a === 'wild') wc = 'R'; }
    say(sel === h ? nomeCarta(c) : previa);
    desenhar();
  }
  function colocar(i) {
    foco = i;
    if (run.phase !== 'play') return desenhar();
    if (sel == null && run.turn.includes(i)) return desfazer(i);
    if (sel == null) { previa = t(cheia() ? 'pt.cheia' : 'msg.start'); return desenhar(); }
    const c = run.hand[sel], antes = run.score, res = apply(run, { t: 'place', h: sel, i, wc: c.a === 'wild' ? wc : undefined });
    if (!res) { previa = t('pt.casa.no'); return desenhar(); }
    sel = null;
    previa = '';
    say(t('live.place', { card: nomeCarta(c), n: i + 1 }));
    resolvido(res, antes);
  }
  function carimbar() {
    if (apagado()) { previa = t('pt.carimbo.why'); say(previa); return desenhar(); }
    const antes = run.score, res = apply(run, { t: 'end' });
    if (!res) return desenhar();
    sel = null;
    previa = '';
    resolvido(res, antes);
  }
  function descartar() {
    if (run.phase !== 'play') return;
    if (sel == null) previa = t('pt.disc.sel');
    else if (!run.disc) previa = t('pt.disc.zero');
    else if (apply(run, { t: 'discard', h: sel })) { sel = null; previa = ''; msg = t('pt.descartou'); say(msg); }
    if (run.phase === 'lost') return irFim();
    desenhar();
  }
  // sem i: a última carta; com i: a carta desta jogada que está na casa
  function desfazer(i) {
    if (run.phase !== 'play') return;
    previa = '';
    const r = i != null || podeDesfazer() ? undo(run, i) : null; // undo devolve a partida refeita
    if (r) { run = r; sel = null; msg = t('msg.undo'); say(t('live.undo')); }
    else { previa = t(i != null ? 'pt.tirar.no' : podeDesfazer() ? 'pt.undo.err' : 'pt.undo.no'); say(previa); }
    desenhar();
  }
  function proxima() {
    if (!apply(run, { t: 'next' })) return;
    sel = null;
    previa = '';
    msg = t('msg.start');
    maxJ = run.moves;
    maxD = run.disc;
    desenhar();
  }
  function tampa(i) {
    const d = modById(run.mods[i].id);
    previa = d.desc;
    say(`${d.name}: ${d.desc}`);
    desenhar();
  }

  raiz.addEventListener('click', e => {
    if (anim) return pular(); // qualquer toque na tela pula a animação
    const b = e.target.closest('button[data-a],button[data-h],button[data-i],button[data-w],button[data-m]');
    if (!b) return;
    const d = b.dataset;
    if (d.a === 'fechar') return dlg.close();
    if (d.a === 'ajuda') dlg.showModal();
    else if (d.h != null) escolher(+d.h);
    else if (d.i != null) colocar(+d.i);
    else if (d.w) { wc = d.w; desenhar(); }
    else if (d.m != null) tampa(+d.m);
    else if (d.a === 'desc') descartar();
    else if (d.a === 'undo') desfazer();
    else if (d.a === 'carimbo') carimbar();
    else if (d.a === 'prox') proxima();
  });

  const tecla = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || dlg.open) return;
    const k = e.key.toLowerCase(), seta = SETA[e.key];
    const acao = /^[1-8]$/.test(k) ? () => escolher(+k - 1) : { e: carimbar, d: descartar, z: () => desfazer(), escape: () => { sel = null; previa = ''; desenhar(); } }[k];
    if (anim && (acao || seta)) { e.preventDefault(); return pular(); }
    if (acao) acao();
    else if (seta && document.activeElement?.classList.contains('casa')) {
      e.preventDefault();
      const n = run.size, r = Math.min(n - 1, Math.max(0, ((foco / n) | 0) + seta[0])), c = Math.min(n - 1, Math.max(0, (foco % n) + seta[1]));
      foco = r * n + c;
      desenhar('i' + foco);
    }
  };
  document.addEventListener('keydown', tecla);

  desenhar();
  if (velha) say(bossById(velha).rule);
  return () => { clearTimeout(timer); document.removeEventListener('keydown', tecla); };
}
