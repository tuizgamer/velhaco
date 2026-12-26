// A partida em blocos cinza. Nenhuma regra aqui: só chama o engine e desenha o estado.
import { createRun, apply, findShapes, scoreShape, junta, links, isFixed, isNum, allDiff, isFull, rulesOf, bossOf, shapeName, cellsOf, cartasDaPartida, moldeOf, SPECIALS } from '../engine/index.js';
import { RISCA, bossById } from '../content/bosses.js';
import { DECKS, DECK_IDS } from '../content/decks.js';
import { modById } from '../content/mods.js';
import { CAPITULOS, TUTORIAL_RUN, roteiro } from '../content/tutorial.js';
import { TARGETS, MAX_MODS } from '../content/rules.js';
import { t, num } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { carta, nomeCarta, nomeCor, vestir } from '../pecas/carta.js';
import { casa } from '../pecas/casa.js';
import { contador } from '../pecas/contador.js';
import { carimbo, caixote, gralha, mexer } from '../pecas/mesa.js';
import { plaquinha } from '../pecas/plaquinha.js';
import { balaoMoldes, balaoTampa, linhasMoldes, quadroBaralho, quadroExtrato } from '../pecas/quadros.js';
import { tampaMoldes, tampinha } from '../pecas/tampinha.js';
import { botaoQ, botaoTinta } from '../pecas/ui.js';
import { giz } from '../pecas/giz.js';
import { bola, xis } from '../pecas/simbolos.js';
import { faixaFase } from '../pecas/faixa.js';
import { FORMAS, cartaForma } from '../pecas/formas.js';
import { lousa, lousaTopo, trilha } from '../pecas/lousa.js';
import { tampaArte } from '../pecas/tampinha.js';
import { colecao, encerrar, gravar, guardarPartida, jogou, ler, novaPartida, partidaSalva, semente, ver } from '../meta/perfil.js';
import { cortar } from './corte.js';
import { tempo } from './tempos.js';
import { botaoTela, criarPausa, ganhou, leVeloz, lerDicas, ondeVai, semMovimento } from './base.js';
import { falar, snd } from '../som/efeitos.js';
import { music } from '../som/musica.js';

const DIR = [[0, 1, 'd'], [1, 0, 'b'], [1, 1, 'db'], [1, -1, 'be']], FIM = { d: () => 1, b: n => n, db: n => n + 1, be: n => n - 1 }; // FIM: quanto somar à casa de origem para achar a outra ponta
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
// a conta de uma ou mais formas [{ k, chips, mult, pts, cadeia }], já em HTML: na tela, os símbolos de Bola e Xis; o leitor de tela ouve por palavras
const conta = l => {
  const come = l.reduce((a, x) => a + x.cadeia, 0), cad = come ? ` · ${t('step.cadeia', { n: come })}` : '';
  if (l.length > 1) return esc(t('pt.formas', { n: l.length, pts: l.reduce((a, x) => a + x.pts, 0) }) + cad);
  const { chips, pts } = l[0], k = shapeName(l[0].k) + cad, mult = num(l[0].mult, { maximumFractionDigits: 2 });
  return `<span class="ct"><span class="sr">${esc(t('pt.conta', { k, chips, mult, pts }))}</span><span aria-hidden="true"><span class="ct-k">${esc(k)}</span> <span class="simbn">${bola()}${esc(chips)}</span> <span class="simbn">${xis()}${esc(mult)}</span> <span class="ct-r">= ${esc(pts)}</span></span></span>`;
};
const FIXAS = ['mv', 'dc', 'big']; // efeito fixo: riscadas embaixo, sempre
const total = (B, n, formas, rules, mods) => formas.reduce((a, sh) => a + scoreShape(B, n, sh, 0, mods, rules).pts, 0);

// maior forma da fase, só em memória (o motor não guarda): zera numa partida nova ou depois que a fase fecha
const REC = { seed: '', k: '', pts: 0, fechou: false, blind: undefined, log: [] }; // log: { p: pontos, ks: formas } das jogadas da fase, a mais nova primeiro (Extrato do computador); sem ks = o que já havia

let aberta = {}; // fase que já mostrou a faixa de abertura: voltar do mapa ou da pausa não repete
const USOS = ['skip', 'p2', 'clear', ...SPECIALS]; // cartas com a frase uso.<id>

export function montar(el, params, ir) {
  const velha = typeof params.velha === 'string' && bossById(params.velha) ? params.velha : null;
  const baralho = typeof params.baralho === 'string' && DECK_IDS.includes(params.baralho) ? params.baralho : undefined;
  const sem = typeof params.semente === 'string' && /^[A-Za-z0-9]{1,12}$/.test(params.semente) ? params.semente : semente();
  // params.run: partida em curso. Sem ela, é o treino ou uma partida de teste pelo endereço (texto do endereço não passa por objeto nem por `true`)
  const treino = params.tutorial === true;
  const run = params.run && typeof params.run === 'object' ? params.run
    : treino ? Object.assign(createRun('TREINO', { specials: [] }), structuredClone(TUTORIAL_RUN))
      : Object.assign(createRun(sem, { boss: velha, deck: baralho }), { dev: true }); // não conta no progresso
  const dona = run.boss === 'risca'; // Dona Risca: cada fase com a regra de uma Velha (bossOf)
  music.boss = bossOf(run) ? (dona ? 2 : 1) : 0; // a música vira Repente contra uma Velha; a Dona Risca ganha o rosnado
  const eq = colecao().backs.eq || run.deckId; // verso equipado no Armazém, ou o do baralho
  const cores = DECKS[run.deckId].comp.cols;
  let veloz = leVeloz();
  if (!run.actions?.length || REC.seed !== run.seed) Object.assign(REC, { seed: run.seed, k: '', pts: 0, fechou: false, blind: undefined });
  // fase nova limpa o Extrato; sem registro (página recarregada), a lista começa com o total que já havia
  if (REC.blind !== run.blind) Object.assign(REC, { log: REC.blind === undefined && run.score && !treino ? [{ p: run.score }] : [], blind: run.blind });
  // treino: params.cap é um capítulo só (aba Aprender); sem ele, os da 1ª vez
  const cap = treino && Number.isInteger(params.cap) && CAPITULOS[params.cap] ? params.cap : undefined;
  const passos = treino ? roteiro(cap) : [];
  let passo = 0, pausa = null; // pausa: segue a animação parada no meio, para o jogador olhar o campo
  let ag = [], agFim = []; // Trapaças que agiram (engine): na tela até a próxima carta; agFim = o que fica quando a animação acaba
  let sel = null, balao = null, wc = cores[0], msg = t('msg.start'), previa = '', ultima = '', foco = 0, anim = null, timer = 0, risco = 0, ditas = [t('msg.start'), ''], maxJ = run.moves, maxD = run.disc;
  // as parcelas do ganho (só as que o motor guardou em run.gains e que valem alguma coisa), para o extrato
  const parcelas = () => {
    const g = run.gains;
    const linha = (k, n) => [t(k), n], trapaca = (id, n) => [modById(id).name, n]; // o que o Bolso e o Ágio renderam sai em linha própria
    return [linha('pt.g.base', g.base), linha('pt.g.moves', g.moves - (g.bolso ?? 0)), trapaca('bolso', g.bolso), linha('pt.g.int', g.interest - (g.agio ?? 0)), trapaca('agio', g.agio), linha('pt.g.extra', g.extra), linha('pt.g.bonus', g.bonus)].filter(([, n]) => n > 0);
  };
  // "Fase completa" ou "Fases 1 a 3 completas", com o que rendeu
  const ganho = () => (run.gains.pulo ? t('pt.fase.pulo', { a: run.blind + 1 - run.gains.pulo, b: run.blind + 1, n: run.gain }) : t('pt.fase.ok', { n: run.gain }));
  const faseTxt = () => t('in.phase', { n: run.blind + 1, max: TARGETS.length }).replace(run.endless ? /\/\d+$/ : '', '');
  let reduz = semMovimento();
  let chega = dona && !treino && !reduz; // a Velha da regra aparece atrás de Dona Risca só no 1º desenho da fase (sem movimento, nem aparece)
  // fase que acabou de abrir: a faixa aparece por 1 s e a linha de aviso conta o que a parada deu
  const nova = !treino && (!run.actions?.length || ['go', 'next'].includes(run.actions.at(-1).t)), levou = nova && run.map?.res.length ? `${t('mp.got')} ${run.map.res.map(ganhou).join(' · ')}` : '';
  let abrindo = nova && (aberta.run !== run || aberta.blind !== run.blind);
  if (abrindo) aberta = { run, blind: run.blind };
  if (levou) msg = levou;
  vestir(run.deckId);
  const licao = () => passos[passo] ?? null;
  const zerado = run.moves; // jogadas de um capítulo novo
  const visto = c => { const v = String(ler('velhaco.tutcaps') ?? '').replace(/[^0-8]/g, ''); if (!v.includes(c)) gravar('velhaco.tutcaps', v + c); };
  const comeco = k => k === 0 || passos[k].cap !== passos[k - 1].cap; // k é o 1º passo do seu capítulo
  function lecionar(k, pulou = false) { // entra no passo k do treino; pulou: saltou ou voltou, não conta como capítulo visto e a partida de treino recomeça limpa
    const antes = passos[passo], s = passos[k];
    if (antes && s.cap !== antes.cap && !pulou) visto(antes.cap);
    if (comeco(k) || pulou) { Object.assign(run, structuredClone(TUTORIAL_RUN), { score: 0, moves: zerado, phase: 'play' }); REC.log = []; }
    passo = k;
    ag = [];
    if (s.mao) run.hand = [...s.mao];
    if (s.mesa) run.board = [...s.mesa];
    if (s.lousa) ultima = '';
    previa = '';
    msg = t(s.k);
  }
  // o leitor de tela ouve a lousa inteira, não só a fala
  const narrar = () => { const L = licao(); say(L.lousa ? [t(L.k + '.t'), L.x ? t(L.k + '.x').replace(/<\/?b>/g, '') : '', msg].filter(Boolean).join('. ') : msg); };
  function formar() { // sai do treino
    pausa = null;
    if (cap !== undefined) return ir('ajuda', { aba: 'aprender', volta: params.volta });
    gravar('velhaco.tutdone', '1');
    if (jogou() || partidaSalva()) return ir('menu', {});
    ir('partida', { run: novaPartida('normal') });
  }
  function seguir() {
    if (passo === passos.length - 1) { visto(licao().cap); return formar(); }
    if (pausa) { const f = pausa; pausa = null; return f(); } // o resto da jogada; depois() avança
    lecionar(passo + 1);
    narrar();
    desenhar();
  }
  // sai do passo no meio (Pular e Voltar): larga a animação, o campo parado e a seleção
  function saltar(k) {
    pausa = null;
    anim = null;
    clearTimeout(timer);
    sel = null;
    ultima = '';
    lecionar(k, true);
    narrar();
    desenhar();
  }
  function pularCapitulo() {
    const k = passos.findIndex((x, i) => i > passo && x.cap !== licao().cap);
    if (k < 0) return formar();
    saltar(k);
  }
  // volta à lousa anterior (todo capítulo começa por uma)
  function voltarLousa() {
    let k = passo - 1;
    while (!passos[k].lousa) k--;
    saltar(k);
  }
  // Voltar, Pular capítulo e SEGUIR (o último passo joga de verdade ou volta às Regras): a giz na lousa; no campo, links e botão de tinta no bilhete
  const nomeCap = () => t('tut.cap.' + licao().cap);
  // rever um capítulo só (aba Aprender): a trilha é a barra dele
  const prog = () => { const L = licao(), dele = passos.filter(x => x.cap === L.cap), n = dele.indexOf(L) + 1, de = dele.length, c = L.cap + 1, cs = CAPITULOS.length;
    return cap === undefined ? { cap: L.cap, total: cs, passo: n, de, aria: t('tut.prog', { c, cs, n, de }) } : { passo: n, de, aria: t('tut.prog.1', { n, de }) }; };
  const pularB = (cls = 'bt') => `<button class="${cls}" data-a="pcap" data-k="pcap">${esc(t('tut.pular'))}</button>`;
  const voltarB = (cls = 'bt') => (passo ? `<button class="${cls}" data-a="vcap" data-k="vcap">${esc(t('tut.voltar'))}</button>` : ''); // no 1º passo do roteiro não há para onde
  const rotulo = () => t(passo < passos.length - 1 ? 'shop.next' : cap === undefined ? 'tut.go' : 'aria.rules');
  function lousaHtml(L) {
    const velha = () => Array.from({ length: 9 }, (_, i) => `<i>${i < 6 ? '' : carta(L.placar[i - 6])}</i>`).join('');
    const conta = (rot, n) => `<span>${esc(rot)} <b>${esc(n)}</b></span>`;
    const sinal = () => `<span class="lousa-sinal" role="img" aria-label="${esc(L.sinal)}">${giz(L.sinal)}</span>`;
    const visual = (L.placar ? `<div class="lousa-velha" aria-hidden="true">${velha()}</div><p class="lousa-conta">${conta(t('hud.mv'), zerado)}${conta(t('tut.meta'), TUTORIAL_RUN.target)}</p>` : '')
      + (L.cartas ? `<div class="lousa-cartas">${L.cartas.map(c => carta(c)).join(L.sinal ? sinal() : '')}</div>` : '')
      + (L.formas ? `<div class="lousa-formas">${FORMAS.map(cartaForma).join('')}</div>` : '')
      + (L.tampas ? `<div class="lousa-tampas">${L.tampas.map(tampaArte).join('')}</div>` : '');
    return lousa({
      topo: lousaTopo(nomeCap(), prog(), passo < passos.length - 1 ? pularB('lousa-link') : ''),
      titulo: t(L.k + '.t'), visual, texto: L.x ? t(L.k + '.x') : '', fala: msg,
      botoes: voltarB('lousa-link volta') + `<button class="lousa-seguir" data-a="licao" data-k="licao">${esc(rotulo())}</button>`,
    });
  }
  // o Compêndio mostra o que já passou pela mesa
  const registrar = formas => {
    if (treino || run.dev) return;
    ver('card', run.hand.flatMap(c => [c.a || c.c, c.e].filter(Boolean)));
    ver('shape', formas);
    guardarPartida(run);
    if (run.phase === 'lost' || run.phase === 'victory') encerrar(run); // já vale, mesmo que a página feche na animação
  };
  const perto = () => (music.near = !treino && run.phase === 'play' && run.score >= run.target * 0.9); // quase na meta: a música acelera
  let dicas = lerDicas();
  const say = s => { document.getElementById('aviso').textContent = s; };

  el.innerHTML = '<div class="raiz"><div class="partida"></div><dialog class="folha-rua" aria-labelledby="t-pausa"></dialog><dialog class="folha-rua" aria-labelledby="t-regras"></dialog><dialog class="folha-rua" aria-labelledby="t-baralho"></dialog></div>';
  const raiz = el.firstChild, [tela, dlg, dlgR, dlgB] = raiz.children;
  let aberto = 'pausa'; // o botão do topo que abriu o quadro (o foco volta a ele)
  const P = criarPausa({
    dlg, dlgR, run, ir,
    info: () => ({ fase: faseTxt(), mapa: !!run.map, treino }),
    mudou: () => { dicas = lerDicas(); veloz = leVeloz(); reduz = semMovimento(); desenhar(); },
    aoFechar: () => tela.querySelector(`[data-k="${aberto}"]`)?.focus(),
  });

  // Ver o baralho: só mostra, nada da partida muda. Grupo maior que a linha quebra em linhas iguais; no celular as ações vão de 8 em 8, para o desenho aparecer
  function verBaralho() {
    dlgB.innerHTML = quadroBaralho(cartasDaPartida(run));
    const larga = matchMedia('(min-width: 900px)').matches;
    for (const l of dlgB.querySelectorAll('.vb-leque')) {
      const max = larga ? 24 : l.dataset.acoes == null ? 16 : 8;
      l.style.setProperty('--t', Math.max(2, Math.ceil(l.dataset.n / Math.ceil(l.dataset.n / max))));
    }
    dlgB.showModal();
    dlgB.querySelector('[role="tab"]').focus();
  }
  function abaBaralho(k) {
    dlgB.querySelector('.vb').dataset.aba = k;
    dlgB.querySelector('.vb-painel').setAttribute('aria-labelledby', 'vb-' + k);
    for (const b of dlgB.querySelectorAll('[role="tab"]')) {
      b.setAttribute('aria-selected', b.dataset.aba === k);
      b.tabIndex = b.dataset.aba === k ? 0 : -1;
      if (b.dataset.aba === k) b.focus();
    }
  }
  dlgB.addEventListener('keydown', e => {
    const aba = e.target.dataset.aba, k = { ArrowLeft: 'tudo', ArrowRight: 'monte', Home: 'tudo', End: 'monte' }[e.key];
    if (aba && k) { e.preventDefault(); abaBaralho(k); }
  });
  dlgB.addEventListener('close', () => tela.querySelector('[data-k="baralho"]')?.focus());

  const semUso = c => run.phase !== 'play' || (c.a === 'clear' ? !run.board.some(Boolean) : isFull(run.board));
  const cheio = () => run.phase === 'play' && isFull(run.board) && !run.hand.some(c => c.a === 'clear'); // só resta descartar

  // carta especial ou de ação que o jogador ainda não jogou neste aparelho: uma linha dizendo o que ela faz (o Coringa já mostra as Famílias)
  const especie = c => (c?.a && c.a !== 'wild' ? c.a : c?.e || '');
  const usadas = () => String(ler('velhaco.usadas') ?? '').split(',').filter(k => USOS.includes(k));
  const novidade = c => { const k = especie(c); return USOS.includes(k) && !usadas().includes(k) ? t('uso.' + k) : ''; };
  const usou = c => { if (!treino && novidade(c)) gravar('velhaco.usadas', [...usadas(), especie(c)].join(',')); };
  // a faixa do celular fica vazia: só a instrução até a 1ª carta da partida, a carta nova e os avisos de jogada impossível
  function avisoFaixa() {
    if (previa && previa !== t('msg.start')) return previa;
    const nova = sel != null && novidade(run.hand[sel]);
    if (nova) return nova;
    if (cheio()) return t('pt.cheio');
    if (run.hand.every(h => h.a === 'clear') && run.board.every(x => !x)) return t('pt.so.limpar');
    if (levou && run.actions.at(-1).t === 'go') return levou; // até a 1ª jogada da fase
    return run.actions.some(a => a.t === 'place') ? '' : t('msg.start');
  }

  // chão da rua: o placar é a lousinha pendurada (classe .quadro). Na mesa da Dona Risca em pé, não: a mesa preta já é o quadro
  const emPe = matchMedia('(max-aspect-ratio: 1/1)');
  const quadro = () => tela.classList.toggle('quadro', !(emPe.matches && tela.classList.contains('risca')));
  emPe.onchange = quadro;

  let contam = []; // formas do quadro que está pontuando
  const comMolde = l => l?.some(s => run.lv[moldeOf(s.k)]); // alguma destas formas tem Molde (o Contraste nunca tem)
  const contando = () => !!anim?.f.shapes && !pausa && !reduz;
  function html() {
    const ativa = !anim && run.phase === 'play', n = run.size, rules = rulesOf(run), B = anim ? anim.f.board : run.board;
    const c = ativa && sel != null ? run.hand[sel] : null;
    const formas = ativa ? findShapes(B, n, rules) : [];
    const prontas = new Set(formas.flatMap(cellsOf)), ctrs = new Set(formas.filter(s => s.k === 'Contraste').flatMap(s => s.idx));
    const alvos = new Set(c ? B.flatMap((x, i) => ((c.a === 'clear' ? x : !x) ? [i] : [])) : []);
    const com = c && c.a !== 'clear' && c.a !== 'pedra';
    contam = anim?.f.shapes ? findShapes(B, n, rules) : []; // as mesmas formas, na mesma ordem, de anim.f.shapes
    const vez = new Map(contam.flatMap(sh => sh.idx.slice(1).map((b, k) => [[sh.idx[k], b].sort((p, q) => p - q).join(), k + 1]))); // a conta vai de carta em carta
    const lig = ligacoes(B, n, rules).map((l, i) => l.map(x => ({ ...x, o: vez.get(`${i},${i + FIM[x.d](n)}`) }))), antes = com ? total(B, n, formas, rules, run.mods) : 0;
    const vale = new Set(); // prévia: as que valeriam em alguma casa em que a carta escolhida fecha forma
    const casas = B.map((x, i) => {
      let fant = null;
      if (com && !x && (dicas || treino)) {
        const w = c.a === 'wild' ? { ...c, c: wc } : c, B2 = B.slice(), s = { c: false, s: false, n: false };
        B2[i] = w;
        for (const j of viz(i, n, rules.noDiag)) if (B[j] && !isFixed(B[j])) { const l = links(w, B[j], rules.dull); s.c ||= l.c; s.s ||= l.s; s.n ||= l.n; }
        const f2 = findShapes(B2, n, rules), dele = f2.filter(q => cellsOf(q).includes(i));
        for (const q of dele) for (const a of scoreShape(B2, n, q, 0, run.mods, rules).ag) vale.add(a.i);
        if (comMolde(dele)) vale.add('molde');
        fant = { s: sinais(s), ctr: dele.some(q => q.k === 'Contraste'), pts: dele.length ? total(B2, n, f2, rules, run.mods) - antes : 0 };
      }
      return casa({ i, n, c: x, foco: i === foco, alvo: (dicas || treino) && alvos.has(i), fant, pronta: prontas.has(i), ctr: ctrs.has(i), dica: ativa && sel != null && licao()?.go?.[1] === i, clr: !!anim?.f.clr?.includes(i), caiu: anim?.f.caiu?.[i], pop: anim?.f.pops?.[i], ligs: lig[i] });
    }).join('');

    const tamps = Array.from({ length: MAX_MODS }, (_, i) => {
      const m = run.mods[i], a = ag.find(x => x.i === i), fixa = FIXAS.includes(m?.id);
      const est = [a ? 'agiu' : vale.has(i) ? 'vai' : ag.length && !fixa ? 'apagada' : '', fixa ? 'fixa' : ''].filter(Boolean);
      return tampinha(m, i, i === balao, i === balao, est, a ? a.op + num(a.n) : '');
    }).join('') + tampaMoldes(run.lv, balao === 'molde', [ag.some(x => x.i === 'molde') ? 'agiu' : vale.has('molde') ? 'vai' : ag.length ? 'apagada' : ''].filter(Boolean));

    if (anim?.f.shapes) ultima = conta(anim.f.shapes);
    const fala = [treino ? msg : '', previa || (c?.a && !treino ? nomeCarta(c) : treino ? '' : msg)].filter(Boolean).join(' ');
    const faixa = (cl, h) => `<p class="${cl}${h.replace(/<[^>]*>/g, '').length > 46 ? ' longo' : ''}">${h}</p>`; // h: HTML já escapado; longo: letra menor no computador, para caber entre o # e a mão
    const pv = c?.a === 'wild'
      ? `<div class="fams"><span class="pk" data-cabe>${esc(t('pk'))}</span>${cores.map(f => `<button class="fam f${f}" data-w="${f}" data-k="w${f}" aria-pressed="${f === wc}" aria-label="${esc(nomeCor(f))}">${f === wc ? '<span class="chk">✓</span>' : ''}</button>`).join('')}</div>`
      : faixa('conta', ultima || '–') + faixa('msg', esc(treino ? fala : avisoFaixa())); // um de cada vez: a conta enquanto pontua, o aviso no resto do tempo (no treino a fala é da gralha)

    const bid = bossOf(run), b = bid && bossById(bid);
    const nomeForma = ks => (!ks ? t('pt.ext.antes') : ks.length > 1 ? t('pt.ext.formas', { n: ks.length }) : shapeName(ks[0]));
    const nm = Math.max(5, Math.min(8, run.hand.length));
    const dc = ativa && sel != null && run.disc > 0;
    const L = licao(), velhaNome = b ? `${b.name}${run.dull ? ` (${nomeCor(run.dull)})` : ''}` : '', regra = b ? `${velhaNome}: ${b.rule}` : ''; // a cor sorteada vem antes: o fim da regra pode ser cortado
    const vem = chega && b ? `<div class="risca-chega" aria-hidden="true"><i class="ret-${esc(b.id)}"></i><i class="ret-risca"></i></div>` : '';
    const abre = abrindo ? faixaFase({ fase: faseTxt(), meta: run.target, velha: b && velhaNome, dona: !!vem }) : '';
    chega = abrindo = false;
    const peTreino = !L ? '' : trilha(prog()) + (!anim || pausa ? voltarB('bl-link') + pularB('bl-link') + (L.ler ? botaoTinta(rotulo(), { a: 'licao' }) : '') : ''); // contando, o pé do bilhete só tem a trilha
    const aviso = !L && !anim && run.phase !== 'play'
      ? quadroExtrato({ pulo: run.gains.pulo ? ganho() : '', pontos: run.score, meta: run.target, forma: REC.pts ? { nome: shapeName(REC.k), pts: REC.pts } : null, parcelas: parcelas(), total: run.gain, cta: t(run.phase === 'map' ? 'end.map' : 'ms.ir') })
      : '';
    // zona do polegar: contadores, Descartar (com o nº de descartes) e o baralho, sobre a ardósia
    const dock = `<div class="dock"><div class="conts" data-cabe>${contador({ tipo: 'jog', label: t('hud.mv'), left: run.moves, max: maxJ })}${contador({ tipo: 'desc', label: t('hud.dc'), left: run.disc, max: maxD })}</div>`
      + `<div class="acoes"><button class="bt desc" data-cabe data-a="desc" data-k="desc" aria-disabled="${!dc}"><span class="rot">${esc(t('aria.disc'))}<span class="qt" data-n="${esc(run.disc)}">${esc(` (${run.disc})`)}</span></span></button>${caixote(run.deck.length, eq, !treino)}${carimbo(!!anim?.f.clr?.length)}</div></div>`;
    tela.classList.toggle('tut', treino);
    const L0 = licao();
    tela.classList.toggle('lousa-on', !!L0?.lousa);
    tela.classList.toggle('guia', !!L0?.go);
    tela.classList.toggle('pausa', !!pausa);
    tela.classList.toggle('velha', !!b);
    // o chão: o da Velha da fase (Dona Risca: sempre o dela); sem Velha, o campo equipado: o prêmio (campo-velhas.css) ou um comprado (campo-loja.css). A mesa preta do celular é a classe
    const campo = treino || b ? '' : colecao().campo, chao = treino ? '' : dona ? 'risca' : b ? b.id : campo === 'risca' ? 'premio' : campo;
    if (chao) tela.dataset.chao = chao; else delete tela.dataset.chao;
    tela.classList.toggle('comprado', !!campo && campo !== 'risca');
    tela.classList.toggle('risca', chao === 'risca' || chao === 'premio');
    tela.classList.toggle('anim', !!anim);
    tela.classList.toggle('contando', contando());
    tela.classList.toggle('fechou', !!anim?.fecha);
    quadro();
    if (L0?.lousa) return lousaHtml(L0) + botaoTela('no-canto');
    // as mãos da Velha vêm primeiro no HTML: ficam atrás de todas as peças (maos.css)
    return (!treino && chao !== 'premio' ? '<i class="obj" aria-hidden="true"></i>' : '') + (b && !treino ? `<i class="maos e" data-v="${dona ? 'risca' : esc(b.id)}" aria-hidden="true"></i><i class="maos d" data-v="${dona ? 'risca' : esc(b.id)}" aria-hidden="true"></i>` : '')
      + `<div class="lousinha"><header class="barra">${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn', a: 'pausa' })}${botaoQ({ texto: '?', aria: t('aria.rules'), cls: 'aj', a: 'ajuda' })}<span data-cabe>${esc(treino ? nomeCap() : faseTxt())}</span><b data-cabe data-n="${esc(run.coins)}">T$${esc(run.coins)}</b></header>`
      + plaquinha({ score: !anim ? run.score : contando() ? anim.de : anim.f.score, target: run.target })
      + (b ? `<div class="velha-l${run.dull ? ' cor' : ''}" aria-label="${esc(regra)}"><span aria-hidden="true">${esc(dona ? RISCA.icon : b.icon)}</span><span><b>${esc(velhaNome)}</b><i>: </i>${esc(b.rule)}</span></div>` : '') + '</div>'
      + `<div class="tamps">${tamps}${balao === 'molde' ? balaoMoldes(run.lv) : balao != null && run.mods[balao] ? balaoTampa(run.mods[balao]) : ''}</div>`
      + `<div class="area"><div class="tabuleiro n${n}" role="group" aria-label="${esc(t('pt.tab.aria'))}">${casas}</div></div>`
      + `<div class="previa${anim ? ' agora' : ''}">${pv}</div>`
      + gralha(fala, anim?.f.shapes ? 'asas' : treino || previa ? 'dica' : b ? 'velha' : '', treino ? peTreino : undefined, contando() && (anim.fecha || anim.f.score - anim.de >= run.target / 4))
      + `<div class="mao n${nm}${nm > 5 ? ' leque' : ''}" role="group" aria-label="${esc(t('pt.mao.aria'))}">${run.hand.map((x, h) => carta(x, { h, sel: h === sel && ativa, sem: !ativa || !!licao()?.ler || (semUso(x) && !run.disc), dica: ativa && sel == null && (licao()?.go?.[0] === h || !!licao()?.ds) })).join('')}</div>`
      // as linhas novas só entram quando a animação da pontuação termina; o leitor de tela já ouve a pontuação
      + `<div class="registro" aria-hidden="true"><span class="tit">${esc(t('pt.conta.tit'))}</span><ol>${REC.log.slice(anim ? anim.novas : 0, (anim ? anim.novas : 0) + 3).map(l => `<li><span>${esc(nomeForma(l.ks))}</span><b>${esc('+' + num(l.p))}</b></li>`).join('')}</ol></div>`
      + dock + aviso + vem + abre;
  }

  // refaz a tela e devolve o foco ao mesmo controle (ou à casa do foco, se ele sumiu)
  function desenhar(k) {
    const a = document.activeElement;
    k ??= raiz.contains(a) ? a.dataset?.k : null;
    if (foco >= run.size ** 2) foco = 0;
    tela.style.setProperty('--vz', veloz);
    tela.innerHTML = html();
    if (contando()) contam.forEach(sh => cortar(tela.querySelector('.tabuleiro'), sh, run.size));
    const nova = [msg, previa].some((x, i) => x && x !== ditas[i] && x !== t('msg.start')); // a gralha só canta o que ainda não disse
    ditas = [msg, previa];
    if (nova) falar(previa || msg, anim ? 0.45 : REC.fechou ? 0.6 : 0.12); // na conta e na fase fechada, espera os sinos
    for (const g of tela.querySelectorAll('.jog .marcas, .mao')) { // ordem e total: a curva do varal e o leque da mão (campo.css)
      g.style.setProperty('--t', g.children.length);
      [...g.children].forEach((x, i) => x.style.setProperty('--i', i));
    }
    posicionaBalao();
    if (k) (tela.querySelector(`[data-k="${k}"]`) ?? tela.querySelector(`[data-k="i${foco}"]`))?.focus();
  }

  const irFim = () => ir('fim', { run });
  function depois() {
    clearTimeout(risco);
    anim = null;
    ag = agFim;
    music.lvl = 0;
    if (perto()) snd('beat');
    if (run.phase === 'lost' || run.phase === 'victory') return irFim();
    if (treino && (!licao().ler || licao().para)) lecionar(passo + 1);
    if (run.phase !== 'play') { REC.fechou = true; snd('win'); if (run.gains.pulo) msg = t('pt.pulo.msg', { n: run.gains.bonus }); say(`${ganho()}. ${msg}`); }
    desenhar();
  }
  // o placar sobe até os pontos do quadro nos últimos 40% do tempo dele
  function contar(a, dura) {
    const ini = performance.now(), de = a.de, soma = a.f.score - de;
    const passo = agora => {
      if (anim !== a) return; // pulou ou já é outro quadro
      const p = Math.min(1, Math.max(0, (agora - ini) / dura - 0.6) / 0.4);
      if (p) tela.querySelector('.placa').outerHTML = plaquinha({ score: Math.round(de + soma * p), target: run.target });
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  // mostra cada quadro pelo seu tempo; um toque pula para o fim
  function tocar(frames, novas, antes) { // novas: linhas do Extrato que esperam o fim; antes: pontos antes da jogada
    let k = 0;
    const ultimo = ['play', 'lost'].includes(run.phase) ? null : frames.findLast(f => f.shapes); // a forma que fechou a fase
    let parar = !!passos[passo + 1]?.para; // o passo seguinte explica com o campo parado no quadro da forma
    if (!veloz && frames.length && !parar) snd('score'); // sem animação: um som só
    const quadros = () => {
      if (k >= frames.length || (!veloz && !parar)) return depois();
      anim = { f: frames[k], novas, de: frames[k - 1]?.score ?? antes, fecha: frames[k] === ultimo };
      k++;
      if (anim.f.ag) ag = anim.f.ag;
      if (anim.f.shapes) { music.lvl = anim.f.lvl; snd('score', anim.f.lvl); if (anim.f.ctr.length) snd('contraste'); }
      if (parar && anim.f.shapes) { parar = false; lecionar(passo + 1); pausa = quadros; say(msg); return desenhar(); }
      desenhar();
      const dura = tempo(anim.f.shapes ? 'pontos' : anim.f.caiu ? 'queda' : 'gelo');
      if (contando()) { contar(anim, dura * veloz); risco = setTimeout(() => snd('giz'), dura * veloz); } // o giz corta depois da conta
      timer = setTimeout(quadros, (dura + (contando() ? tempo(anim.fecha ? 'fecha' : 'corte') : 0)) * veloz * (reduz ? 0.5 : 1));
    };
    quadros();
  }
  const pular = () => { clearTimeout(timer); depois(); };

  // cada carta é uma jogada: já vem pontuada
  function resolvido(res, antes, nome) {
    const formas = [...new Set(res.frames.flatMap(f => (f.shapes || []).map(s => shapeName(s.k))))].join(', ');
    registrar(res.frames.flatMap(f => (f.shapes || []).map(s => s.k)));
    if (REC.fechou) Object.assign(REC, { k: '', pts: 0, fechou: false });
    const novas = run.score > antes ? 1 : 0;
    if (novas) REC.log.unshift({ p: run.score - antes, ks: [...new Set(res.frames.flatMap(f => (f.shapes || []).map(s => s.k)))] });
    for (const f of res.frames) if (comMolde(f.shapes)) f.ag = [...f.ag, { i: 'molde', op: '+', n: 0 }]; // o engine só conta Trapaças
    // com animação fica o último nível; sem ela, o de todos os quadros juntos
    const niveis = res.frames.filter(f => f.ag).map(f => f.ag);
    agFim = veloz ? (niveis.at(-1) ?? []) : niveis.flat().reduce((o, a) => junta(o, { ...a }), []);
    for (const f of res.frames) for (const sh of f.shapes || []) if (sh.pts > REC.pts) Object.assign(REC, { k: sh.k, pts: sh.pts });
    const fez = formas ? t('pt.fez', { pts: run.score - antes, formas }) : '';
    if (!treino) msg = cheio() ? t('pt.cheio') : fez || t('msg.start');
    say([nome, fez, cheio() ? t('pt.cheio') : ''].filter(Boolean).join(' '));
    tocar(res.frames, novas, antes);
  }

  function escolher(h) {
    const c = run.hand[h];
    if (!c || run.phase !== 'play' || licao()?.ler || licao()?.lousa) return;
    previa = '';
    if (licao()?.go && licao().go[0] !== h) { snd('bad'); previa = t('msg.tuthint'); return desenhar(); }
    if (sel === h) sel = null;
    else if (semUso(c) && !run.disc) previa = t('pt.semuso');
    else { sel = h; ag = []; if (c.a === 'wild') wc = cores[0]; if (semUso(c)) previa = t('pt.sodesc'); }
    snd(previa && sel !== h ? 'bad' : 'carta');
    say([sel === h ? nomeCarta(c) : '', sel === h ? novidade(c) : '', previa].filter(Boolean).join('. '));
    desenhar();
  }
  function colocar(i) {
    foco = i;
    if (run.phase !== 'play') return desenhar();
    if (sel == null) { snd('bad'); previa = t(cheio() ? 'pt.cheio' : 'msg.start'); return desenhar(); }
    if (treino && licao().go?.[1] !== i) { snd('bad'); previa = t('msg.tuthint'); return desenhar(); }
    const c = run.hand[sel], antes = run.score, pre = run.board.slice(), res = apply(run, { t: 'place', h: sel, i, wc: c.a === 'wild' ? wc : undefined });
    if (!res) { snd('bad'); previa = t('pt.casa.no'); return desenhar(); }
    sel = null;
    previa = '';
    ag = [];
    usou(c);
    snd('place');
    if (veloz && c.a === 'clear' && pre[i]?.x && !pre[i].a) res.frames.unshift({ board: pre.map((x, j) => (j === i ? { x: 1, q: 1 } : x)), score: antes }); // o gelo racha antes de sumir
    resolvido(res, antes, t('live.place', { card: nomeCarta(c), n: i + 1 }));
  }
  function descartar() {
    if (run.phase !== 'play' || (treino && !licao().ds)) return snd('bad');
    const tem = run.disc;
    if (sel == null) previa = t('pt.disc.sel');
    else if (!run.disc) previa = t('pt.disc.zero');
    else if (apply(run, { t: 'discard', h: sel })) { sel = null; previa = ''; ag = agFim = []; msg = t(cheio() ? 'pt.cheio' : 'pt.descartou'); registrar([]); if (treino) lecionar(passo + 1); say(msg); }
    snd(run.disc < tem ? 'descarte' : 'bad');
    if (run.phase === 'lost') return irFim();
    desenhar();
  }
  // balão de pergaminho logo abaixo da tampinha tocada: nome • raridade e o efeito (sem a faixa de inspeção)
  function tampa(i) {
    const d = i === 'molde' ? { name: t('s.moldes'), desc: linhasMoldes(run.lv).join('. ') } : modById(run.mods[i].id);
    balao = balao === i ? null : i;
    say(balao == null ? '' : `${d.name}: ${d.desc}`);
    desenhar();
  }
  function fechaBalao() { // devolve a tampinha que estava aberta
    balao = null;
    tela.querySelector('.balao')?.remove();
    const b = tela.querySelector('.tamp[aria-expanded="true"]');
    b?.classList.remove('sel');
    b?.setAttribute('aria-expanded', 'false');
    return b;
  }
  function posicionaBalao() { // a ponta do balão aponta para o meio da tampinha, e ele não sai da tela
    const bl = tela.querySelector('.balao'), bt = tela.querySelector('.tamp[aria-expanded="true"]');
    if (!bl || !bt) return;
    const ro = (bl.offsetParent ?? tela).getBoundingClientRect(), rb = bt.getBoundingClientRect(), w = bl.offsetWidth, cx = rb.left + rb.width / 2, x = Math.min(Math.max(cx - w / 2, 8), innerWidth - w - 8);
    bl.style.setProperty('--bl', `${x - ro.left}px`);
    bl.style.setProperty('--bs', `${cx - x}px`);
    bl.style.setProperty('--bt', `${rb.bottom - ro.top + 8}px`);
  }

  raiz.addEventListener('click', e => {
    if (balao != null && !e.target.closest('.balao, [data-m]')) fechaBalao(); // um toque fora fecha o balão
    if (anim && !pausa) return pular(); // qualquer toque na tela pula a animação
    if (e.target.matches('.obj, .ave')) return mexer(e.target); // o objeto do campo reage: enfeite
    const b = e.target.closest('button[data-a],button[data-h],button[data-i],button[data-w],button[data-m]');
    if (!b) return;
    const d = b.dataset;
    if (pausa && !d.a) return; // campo parado: só os botões
    if (d.h == null && d.i == null && d.a !== 'desc') snd(d.a === 'prox' ? 'coin' : 'sel'); // carta, casa e descarte tocam o próprio som
    if (P.agir(b)) return;
    if (d.a === 'pausa') { aberto = 'pausa'; P.abrir(); }
    else if (d.a === 'ajuda') { aberto = 'ajuda'; P.regras(); }
    else if (d.h != null) escolher(+d.h);
    else if (d.i != null) colocar(+d.i);
    else if (d.w) { wc = d.w; desenhar(); }
    else if (d.m != null) tampa(d.m === 'molde' ? d.m : +d.m);
    else if (d.a === 'desc') descartar();
    else if (d.a === 'baralho') verBaralho();
    else if (d.a === 'vb-aba') abaBaralho(d.aba);
    else if (d.a === 'fechar-b') dlgB.close();
    else if (d.a === 'prox') ir(ondeVai(run), { run });
    else if (d.a === 'menu') ir('menu', {});
    else if (d.a === 'mapa') ir('mapa', { run, ver: true });
    else if (d.a === 'formar') formar();
    else if (d.a === 'licao') seguir();
    else if (d.a === 'pcap') pularCapitulo();
    else if (d.a === 'vcap') voltarLousa();
  });

  const tecla = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || P.aberto() || dlgB.open || pausa || licao()?.lousa) return;
    if (e.key === 'Escape' && balao != null) { e.preventDefault(); return fechaBalao()?.focus(); }
    const k = e.key.toLowerCase(), seta = SETA[e.key];
    const acao = /^[1-8]$/.test(k) ? () => escolher(+k - 1) : { d: descartar, escape: () => { sel = null; previa = ''; desenhar(); } }[k];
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

  if (treino) lecionar(0);
  else { registrar([]); if (!run.dev) { ver('deck', [run.deckId]); if (bossOf(run)) ver('boss', dona ? [bossOf(run), 'risca'] : [bossOf(run)]); } }
  perto();
  const abriu = abrindo;
  desenhar();
  if (abriu) setTimeout(() => tela.querySelector('.faixa-fase')?.remove(), tempo('faixa'));
  if (treino) narrar();
  else say([abriu && `${faseTxt()}. ${t('mp.meta', { goal: run.target })}`, bossOf(run) && (dona ? bossById('risca').name + ': ' : '') + bossById(bossOf(run)).rule, levou].filter(Boolean).join('. '));
  return () => { music.boss = 0; music.near = false; music.lvl = 0; vestir('inicial'); clearTimeout(timer); clearTimeout(risco); document.removeEventListener('keydown', tecla); };
}
