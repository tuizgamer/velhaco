// Galeria: todas as peças em todos os estados, nos 3 idiomas. Só existe no build de teste (vite.config.js).
import { aplicarTempos } from './telas/tempos.js';
import './estilo/fontes.css';
import './estilo/base.css';
import './estilo/pecas.css';
import './estilo/baralhos.css';
import './estilo/tela.css';
import './estilo/partida.css';
import './estilo/cavalete.css';
import './estilo/armazem.css';
import './estilo/escolha.css';
import './estilo/mesa.css';
import './estilo/caderno.css';
import './estilo/ui.css';
import './estilo/folha-rua.css';
import './estilo/parede.css';
import './estilo/loja.css';
import './estilo/evento.css';
import './estilo/regras.css';
import './estilo/tutorial.css';
import './estilo/opcoes.css';
import './estilo/recompensa.css';
import './estilo/corte.css';
import './estilo/ver-baralho.css';
import './estilo/perto.css';
import './estilo/tablet.css';
import { cartasDaPartida, createRun } from './engine/index.js';
import { aplicarIdioma, getLang, t } from './i18n.js';
import { LANGS } from './content/lang/index.js';
import { COLORS, SYMBOLS } from './content/rules.js';
import { MODS } from './content/mods.js';
import { bossById } from './content/bosses.js';
import { DECKS } from './content/decks.js';
import { esc } from './pecas/esc.js';
import { carta, nomeCor } from './pecas/carta.js';
import { casa } from './pecas/casa.js';
import { contador } from './pecas/contador.js';
import { carimbo, caixote, gralha } from './pecas/mesa.js';
import { lousa, lousaTopo } from './pecas/lousa.js';
import { giz } from './pecas/giz.js';
import { oferta } from './pecas/oferta.js';
import { moeda, faltam, motivo, par as capaPar, produto, painel } from './pecas/loja.js';
import { faixaFase } from './pecas/faixa.js';
import { plaquinha } from './pecas/plaquinha.js';
import { tampaMoldes, tampinha } from './pecas/tampinha.js';
import { placa, folheto, tampa, botaoQ, troca, botaoPerg, botaoTinta, etiquetaLig, barraSom, aba, abaPapel } from './pecas/ui.js';
import { especial } from './pecas/amostra.js';
import { opcaoEv, premio } from './pecas/opcao.js';
import { mini } from './pecas/formas.js';
import { FORMAS, cartaForma } from './pecas/formas.js';
import { capaBaralho, todasDe } from './pecas/amostra.js';
import { bola, xis, comSimbolos } from './pecas/simbolos.js';
import { balaoMoldes, balaoTampa, quadroBaralho, quadroPausa, quadroRegras, quadroExtrato, quadroConfirma, quadroVersao, quadroPerto } from './pecas/quadros.js';
import { saldoT } from './pecas/quadro.js';
import { afazer, figurinha, letra, naoVista } from './pecas/caderno.js';

const VALORES = [0, 9, 3, 7, 5, 1, 8, 2, 6, 4, 0, 9, 7, 3, 5, 1];
const NUM = Array.from({ length: 16 }, (_, k) => ({ c: COLORS[k >> 2], s: SYMBOLS[k & 3], n: VALORES[k] }));
const ACOES = [{ c: 'R', a: 'skip' }, { c: 'Y', a: 'p2' }, { c: 'W', a: 'wild' }, { c: 'W', a: 'clear' }, { a: 'pedra' }];
const ESPECIAIS = ['ouro', 'ouro+', 'vidro', 'vidro+'].map((e, k) => ({ ...NUM[k * 5], e }));

const item = (h, leg) => `<div class="item">${h}<span>${esc(leg)}</span></div>`;
const bloco = (titulo, corpo) => `<section data-bloco><h2>${esc(titulo)}</h2><div class="bloco-g">${corpo}</div></section>`;
const mao = (n, sel) => `<div class="col"><div class="mao n${Math.max(5, n)}${n > 5 ? ' leque' : ''}">${NUM.slice(0, n).map((c, h) => carta(c, { h, sel: h === sel })).join('')}</div></div>`;
const unica = o => casa({ i: 0, n: 1, foco: false, ...o }); // casa solta: sem linhas do #

const A = NUM[2], B = NUM[6], C = NUM[9];
const TAB3 = [A, B, null, C, null, ACOES[1], null, { x: 1 }, { x: 1, a: 'pedra' }];
const LIGS = { 0: [{ d: 'd', s: '+' }, { d: 'b', s: '×=' }, { d: 'db', s: '≠' }], 1: [{ d: 'be', s: '+×=' }] };
const tab = (n, cartas) => `<div class="col"><div class="tabuleiro n${n}">${Array.from({ length: n * n }, (_, i) => casa({ i, n, c: cartas[i] ?? null, foco: i === 0, ligs: LIGS[i], fant: !cartas[i] && i % 2 ? { s: '+×=', ctr: true, pts: 1234 } : null })).join('')}</div></div>`;
const par = (j, d) => `<div class="conts" data-cabe>${contador({ tipo: 'jog', label: t('hud.mv'), left: j[0], max: j[1] })}${contador({ tipo: 'desc', label: t('hud.dc'), left: d[0], max: d[1] })}</div>`;

const blocos = () => [
  bloco('Carta da mão: 4 Famílias × 4 Tipos', NUM.map((c, h) => item(carta(c, { h }), `${c.c} ${c.s} ${c.n}`)).join('')),
  bloco('Carta da mão: ações', ACOES.map((c, h) => item(carta(c, { h }), c.a)).join('')),
  bloco('Carta da mão: especiais', ESPECIAIS.map((c, h) => item(carta(c, { h }), c.e)).join('')),
  bloco('Carta da mão: estados', item(carta(NUM[1], { h: 0 }), 'normal') + item(carta(NUM[1], { h: 0, sel: true }), 'escolhida') + item(carta(NUM[1], { h: 0, sem: true }), 'sem uso')),
  bloco('Carta do tabuleiro', NUM.slice(0, 4).concat(ACOES.slice(0, 4), ESPECIAIS).map(c => item(unica({ c }), c.a || `${c.c} ${c.n}`)).join('')),
  bloco('Baralho Monocromo', `<div class="d-mono bloco-g">${NUM.filter(c => c.c === 'R' || c.c === 'B').map((c, h) => item(carta(c, { h }), `${c.s} ${c.n}`)).join('')}${['R', 'B'].flatMap(c => ['skip', 'p2'].map(a => item(carta({ c, a }, { h: 0 }), a))).join('')}${ACOES.slice(2).map(c => item(carta(c, { h: 0 }), c.a)).join('')}${[NUM[1], NUM[13]].map(c => item(unica({ c }), 'na mesa')).join('')}${['ouro', 'vidro'].map(e => item(carta({ ...NUM[0], e }, { h: 0 }), e)).join('')}</div>`),
  bloco('Baralho Fauna', `<div class="d-fauna bloco-g">${Object.entries(DECKS.fauna.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(carta({ c, s, n }, { h: 0 }), `${c} ${n}`))).join('')}${Object.entries(DECKS.fauna.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(unica({ c: { c, s, n } }), 'na mesa'))).join('')}${ESPECIAIS.map((c, k) => item(carta({ c: 'G', s: 'cbad'[k], n: [3, 8, 6, 9][k], e: c.e }, { h: 0 }), c.e)).join('')}</div>`),
  bloco('Baralho Espaço', `<div class="d-espaco bloco-g">${Object.entries(DECKS.espaco.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(carta({ c, s, n }, { h: 0 }), `${c} ${n}`))).join('')}${Object.entries(DECKS.espaco.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(unica({ c: { c, s, n } }), 'na mesa'))).join('')}${[...['R', 'Y', 'B', 'G'].flatMap(c => [{ c, a: 'skip' }, { c, a: 'p2' }]), ...ACOES.slice(2)].map(c => item(carta(c, { h: 0 }), c.a)).join('')}${['R', 'Y', 'B', 'G'].map(c => item(unica({ c: { c, a: 'wild' } }), 'coringa na mesa')).join('')}${ESPECIAIS.map((c, k) => item(carta({ c: 'RYBG'[k % 4], s: 'cbda'[k % 4], n: [8, 7, 7, 3][k % 4], e: c.e }, { h: 0 }), c.e)).join('')}</div>`),
  bloco('Baralho Fé', `<div class="d-fe bloco-g">${Object.entries(DECKS.fe.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(carta({ c, s, n }, { h: 0 }), `${c} ${n}`))).join('')}${Object.entries(DECKS.fe.comp.fixas).flatMap(([c, ss]) => [...ss].map((s, n) => item(unica({ c: { c, s, n } }), 'na mesa'))).join('')}${[...['R', 'Y', 'B', 'G'].flatMap(c => [{ c, a: 'skip' }, { c, a: 'p2' }]), ...ACOES.slice(2)].map(c => item(carta(c, { h: 0 }), c.a) + item(unica({ c }), 'na mesa')).join('')}${['R', 'Y', 'B', 'G'].map(c => item(unica({ c: { c, a: 'wild' } }), 'coringa na mesa')).join('')}${Object.entries(DECKS.fe.comp.fixas).flatMap(([c, ss]) => [...ss].flatMap((s, n) => (s === 'b' ? [item(unica({ c: { c, s, n, u: 1 } }), 'vela apagada')] : []))).join('')}${ESPECIAIS.map((c, k) => item(carta({ c: 'RYBG'[k % 4], s: 'abdd'[k % 4], n: [1, 1, 3, 1][k % 4], e: c.e }, { h: 0 }), c.e)).join('')}</div>`),
  bloco('Casa', [
    ['vazia', {}], ['alvo', { alvo: true }], ['fantasma sem pontos', { fant: { s: '+×', pts: 0 } }], ['fantasma com pontos', { fant: { s: '+=', pts: 120 } }],
    ['fantasma com Contraste', { fant: { s: '+', ctr: true, pts: 0 } }], ['pronta', { c: NUM[2], pronta: true }], ['pronta, Contraste', { c: NUM[6], pronta: true, ctr: true }],
    ['animação', { c: NUM[2], clr: true, pop: '+120' }], ['coringa na mesa', { c: { c: 'G', a: 'wild' } }], ['gelo', { c: { x: 1 } }], ['pedra', { c: { x: 1, a: 'pedra' } }],
  ].map(([l, o]) => item(unica(o), l)).join('') + item(tab(3, TAB3), 'tabuleiro 3×3 com ligações') + item(tab(4, TAB3), 'tabuleiro 4×4')),
  bloco('Lousa do tutorial', item(`<div class="lousa-amostra">${lousa({ topo: lousaTopo(t('tut.cap.2'), { cap: 2, total: 9, passo: 2, de: 5, aria: t('tut.prog', { c: 3, cs: 9, n: 2, de: 5 }) }, `<button class="lousa-link">${esc(t('tut.pular'))}</button>`), titulo: t('tut.2.1.t'), visual: `<div class="lousa-cartas">${NUM.slice(0, 3).map(c => carta(c)).join(`<span class="lousa-sinal">${giz('+')}</span>`)}</div>`, fala: t('tut.2.1'), botoes: `<button class="lousa-link volta">${esc(t('tut.voltar'))}</button><button class="lousa-seguir">${esc(t('shop.next'))}</button>` })}</div>`, 'com 3 cartas')),
  bloco('Carimbo, baralho e gralha', item(carimbo(false), 'parado') + item(carimbo(true), 'batendo') + item(caixote(54), 'caixote') + item(caixote(54, 'inicial', true), 'caixote que se toca') + item(gralha(t('pt.cheio')), 'gralha com fala')),
  bloco('Bilhete do tutorial (no campo)', item(gralha(t('tut.0.5'), 'asas', `<button class="bl-link">${esc(t('tut.voltar'))}</button><button class="bl-link">${esc(t('tut.pular'))}</button>${botaoTinta(t('shop.next'), { a: 'licao' })}`), 'com SEGUIR')),
  bloco('Plaquinha', [[320, 580], [540, 580], [580, 580], [6700, 6700]].map(([s, m]) => item(plaquinha({ score: s, target: m }), `${s} / ${m}`)).join('')),
  bloco('Faixa de abertura da fase', item(faixaFase({ fase: 'FASE 3/8', meta: 450 }), 'sem Velha') + item(faixaFase({ fase: 'FASE 8/8', meta: 2400, velha: bossById('eclipse').name }), 'com Velha')),
  bloco('Contadores', [[5, 6], [10, 10], [12, 12], [16, 16]].map(j => item(par([j[0], j[1]], [1, 6]), `jogadas ${j[1]}`)).join('')
    + [1, 2, 3, 4, 5, 6].map(d => item(par([16, 16], [d, d]), `descartes ${d}`)).join('')
    + item(par([0, 12], [0, 3]), 'zero') + item(par([1, 12], [1, 3]), '1 sobrando')),
  bloco('Oferta do Mascate', [
    ['dá para comprar', { id: 'diag', fin: 'base', price: 4, ok: 0 }], ['escolhida', { id: 'mono', fin: 'prisma', price: 14, ok: 0 }, {}, true], ['travada', { id: 'zero', fin: 'holo', price: 9, ok: 0 }, { bought: 1 }],
    ['sem espaço', { id: 'bolso', fin: 'base', price: 4, ok: 0 }, { mods: Array(5).fill({}) }], ['Molde', { molde: 'Quadrado', price: 3, ok: 0 }],
  ].map(([l, o, r, sel]) => item(`<div class="g-oferta">${oferta(o, 0, { coins: 20, mods: [], bought: 0, lv: { Linha: 0, T: 0, Quadrado: 2, Z: 0 }, ...r }, sel)}</div>`, l)).join('')),
  bloco('Botões do Mascate', [
    ['confirmar', `<button class="ms-etq ms-acao" type="button"><span data-cabe>${esc(t('shop.reroll', { p: 1 }))}</span></button>`],
    ['confirmar, apagada', `<button class="ms-etq ms-acao" type="button" aria-disabled="true"><span data-cabe>${esc(t('shop.lock'))}</span></button>`],
    ['rerrolar', '<button class="ms-rer" type="button"><b data-cabe>T$1</b></button>'],
    ['rerrolar escolhido', '<button class="ms-rer sel" type="button" aria-pressed="true"><b data-cabe>T$2</b></button>'],
    ['rerrolar fora', '<button class="ms-rer fora" type="button"><b class="longo" data-cabe>T$10</b></button>'],
    ['seguir', `<button class="ms-giz seguir" type="button"><span>${esc(t('ms.sem'))}</span></button>`],
  ].map(([l, h]) => item(`<div class="g-ms">${h}</div>`, l)).join('')),
  bloco('Tampinhas', `<div class="tamps-g">${tampinha(null, 0)}${MODS.map((m, i) => tampinha({ id: m.id }, i)).join('')}</div>`),
  bloco('Tampinhas com acabamento', ['brilho', 'holo', 'prisma'].map(fin => `<div class="tamps-g">${MODS.map((m, i) => tampinha({ id: m.id, fin }, i)).join('')}</div>`).join('')),
  bloco('Tampinhas no campo', [['agiu ×', ['agiu'], '×2'], ['agiu +', ['agiu'], '+6'], ['agiu T$', ['agiu'], 'T$1'], ['vai valer', ['vai']], ['apagada', ['apagada']], ['fixa', ['fixa']]]
    .map(([l, est, val], i) => item(`<div class="tamps">${tampinha({ id: est[0] === 'fixa' ? 'mv' : MODS[i].id }, i, false, undefined, est, val)}</div>`, l)).join('')),
  bloco('Moldes no campo (partida)', [['normal', []], ['vai valer', ['vai']], ['agiu', ['agiu']], ['apagada', ['apagada']]].map(([l, est]) => item(`<div class="tamps">${tampaMoldes({ Linha: 2, T: 0, Quadrado: 1, Z: 0 }, false, est)}</div>`, l)).join('')
    + item(`<div class="balao-g">${balaoMoldes({ Linha: 2, T: 0, Quadrado: 1, Z: 0 })}</div>`, 'balão')),
  bloco('Bola e Xis (claros na pedra e na lousa, escuros no papel)', item(`<p class="simbn">${bola()}11 ${xis()}3</p>`, 'claros') + item(`<div class="folha-rua estatica"><p>${comSimbolos(esc(t('tut.1.2')))}</p></div>`, 'no texto, escuros')),
  bloco('Balão da Trapaça (partida)', item(`<div class="balao-g">${balaoTampa({ id: 'sym', fin: 'base' })}</div>`, 'comum') + item(`<div class="balao-g">${balaoTampa({ id: 'mono', fin: 'brilho' })}</div>`, 'raro, com acabamento')),
  bloco('Menu: peças', [['m.des', 'desafios'], ['m.arm', 'armazem'], ['m.nb', 'caderno'], ['aria.rules', 'regras']].map(([k, n]) => item(folheto(t(k), n, { a: k }), `folheto ${n}`)).join('')
    + [['opcoes', 'm.opt'], ['som', 'op.som.on'], ['mudo', 'op.som.off']].map(([tp, k]) => item(tampa(tp, { a: tp }, t(k)), `tampa ${tp}`)).join('')
    + item(`<div class="galeria-ui">${saldoT(1234, 'T$1234')}</div>`, 'saldo')),
  bloco('Regras: abas (a aberta com fundo de tinta) e formas', item(`<div class="regras"><nav class="abas4" role="tablist">${['jogar', 'formas', 'feira'].map((a, i) => abaPapel(a, t('aj.aba.' + a), i === 1)).join('')}</nav></div>`, 'abas: Formas aberta')
    + FORMAS.map(fm => item(`<div class="regras"><div class="formas">${cartaForma(fm)}</div></div>`, fm[0])).join('')),
  bloco('Armazém: abas dos vendedores (ícone e nome; a ativa com fundo de tinta)', ['deck', 'gold', 'type', 'thrift'].map(id => item(`<div class="abas">${aba(id, t('arm.tab.' + id), false)}${aba(id, t('arm.tab.' + id), true)}</div>`, `${id}: normal e selecionada`)).join('')),
  bloco('Partida (celular em pé): botões e interruptores', item(botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), a: 'pausa' }), '☰') + item(botaoQ({ texto: '?', aria: t('aria.rules'), a: 'ajuda' }), '?')
    + item(`<div class="folha-rua estatica">${troca({ icone: 'ic-dicas', nome: t('pa.dicas'), on: true, a: 'dicas' })}${troca({ icone: 'ic-rapido', nome: t('pa.rapido'), on: false, a: 'rapido' })}</div>`, 'interruptor ligado e desligado')
    + item(`<div class="folha-rua estatica">${botaoTinta(t('pa.cont'), { a: 'fechar' })}${botaoTinta(t('pa.cont'), { a: 'fechar' }, true)}</div>`, 'botão de tinta: escuro e claro')
    + item(`<div class="folha-rua estatica"><div class="fr-icones">${['ic-dicas', 'ic-musica', 'ic-som', 'ic-rapido', 'ic-livro', 'ic-porta', 'ic-pergaminho', 'tinta-tela-abrir', 'tinta-tela-sair', 'tinta-pular', 'tinta-trocar', 'tinta-limpar', 'tinta-voltar'].map(i => `<i class="ui-ic ${i}" aria-hidden="true"></i>`).join('')}</div></div>`, 'ícones de tinta')
    + item(`<div class="galeria-ui">${botaoPerg(t('pa.regras'), 'ic-livro', { a: 'regras' })}${botaoPerg(t('arm.mesa'), 'ic-play', { a: 'mesa' })}</div>`, 'botões de pergaminho')
    + item(`<div class="folha-rua estatica"><div class="papel regras-q">${etiquetaLig('+', t('rg.fam'), t('rg.fam.d'))}${etiquetaLig('×', t('rg.tipo'), t('rg.tipo.d'))}${etiquetaLig('=', t('rg.val'), t('rg.val.d', { n: 10 }))}</div></div>`, 'etiquetas de ligação')
    + item(placa(t('pa.cont'), '', { a: 'fechar' }), 'botão de couro') + item(placa(t('mp.ok.stop'), '', { a: 'ok' }, false, 'seg'), 'placa com seta: confirmar parada, próximo')),
  bloco('Partida: folhas de papel (pausa, regras e extrato)', item(`<div class="folha-rua estatica">${quadroPausa({ fase: t('in.phase', { n: 1, max: 8 }), dicas: true, mus: true, sfx: false, rapido: false, tela: '', mapa: true, treino: false, passiva: 'troco' })}</div>`, 'pausa com passiva')
    + item(`<div class="folha-rua estatica">${quadroPausa({ fase: t('shop.title'), dicas: false, mus: true, sfx: true, rapido: false, tela: '', mapa: false, treino: true })}</div>`, 'pausa no treino')
    + item(`<div class="folha-rua estatica">${quadroRegras({ eq: 10 })}</div>`, 'regras')
    + item(`<div class="folha-rua estatica">${quadroRegras({ eq: 10, cadeia: 1 })}</div>`, 'regras do baralho Fauna')
    + item(`<div class="folha-rua estatica">${quadroRegras({ eq: 10, vela: 1 })}</div>`, 'regras do baralho Fé')
    + item(quadroExtrato({ pulo: '', pontos: 150, meta: 90, forma: { nome: 'Z', pts: 60 }, parcelas: [[t('pt.g.base'), 4], [t('pt.g.moves'), 4]], total: 8, cta: t('ms.ir') }), 'extrato')),
  bloco('Ver o baralho (folha que abre no monte)', item(`<div class="folha-rua estatica">${quadroBaralho(cartasDaPartida(createRun('GALERIA', {})))}</div>`, 'todas as cartas')),
  bloco('Ver de perto (toque na arte do folheto): baralho e verso', item(`<div class="perto amostra">${quadroPerto({ id: 'mono', nome: t('dk.name.mono'), cartas: todasDe('mono') })}</div>`, 'baralho')
    + item(`<div class="perto amostra">${quadroPerto({ id: 'noite', nome: t('arm.t.noite') })}</div>`, 'verso')),
  bloco('Escolha do baralho: folhetos e avisos', [['inicial'], ['mono'], ['num', true], ['caos', true], ['fauna', true], ['espaco', true], ['fe', true]].map(([id, fora]) => item(`<div class="baralhos"><div class="monte">${capaBaralho(id, fora)}</div></div>`, id + (fora ? ' (trancado)' : ''))).join('')
    + item(quadroConfirma({ titulo: t('dk.conf.t'), texto: t('dk.conf.d', { n: 3 }), sim: t('dk.conf.sim'), nao: t('dk.conf.nao') }), 'confirmação de nova partida')
    + item(`<div class="folha-rua estatica extrato aviso">${quadroVersao(12)}</div>`, 'as regras mudaram')),
  bloco('Caderno: letras, figurinha e afazer', item(`<div class="caderno amostra"><p class="cad-letras">${letra('V', 1)}${letra('E', 0, t('hist.miss'))}${letra('L', 0, t('hist.miss'))}</p></div>`, 'letra vencida (carimbo) e letra que falta (a lápis)')
    + item(`<div class="caderno amostra">${figurinha({ peca: carta({ c: 'R', s: 'b', n: 7 }), nome: nomeCor('R'), desc: t('cp.d.fam') })}<div class="par">${naoVista('02', 'cp.h.card')}</div></div>`, 'figurinha vista e não vista')
    + item(`<div class="caderno amostra">${[true, false].map(feita => afazer({ feita, nome: t('ach.contraste.n'), estado: `${t('ach.tier.comum')} · ${t(feita ? 'ach.done' : 'ach.todo')}`, desc: t('ach.contraste.d'), premio: t('ach.reward', { n: 10 }) })).join('')}</div>`, 'conquista feita e não feita')),
  bloco('Armazém e Mesa: produtos (normal, escolhido, trancado) e folheto do escolhido (comprar, faltam, motivo)', item(`<div class="mz loja amostra"><div class="gr">${produto({ k: 'g1', id: 'num', arte: capaPar('num'), nome: t('dk.name.num'), estado: moeda(60) })}${produto({ k: 'g2', id: 'ouro', arte: especial('ouro'), nome: t('card.ouro'), estado: moeda(15), sel: true })}${produto({ k: 'g3', id: 'caos', arte: capaPar('caos'), nome: t('dk.name.caos'), estado: esc(t('dk.lock.fe')), fora: true })}</div>`
    + `${painel({ arte: especial('ouro'), nome: t('card.ouro'), acao: botaoTinta(t('arm.buy', { n: 15 }), { a: 'carta' }) })}${painel({ arte: capaPar('num'), nome: t('dk.name.num'), acao: faltam(18, 50) })}${painel({ nome: t('mt.sem'), acao: motivo(t('mt.why.full')) })}</div>`, 'peças de loja.js')
    + item(`<div class="fopx amostra">${barraSom('sfx', t('cfg.sfx'), 0)}${barraSom('mus', t('cfg.mus'), 5)}${barraSom('sfx', t('cfg.sfx'), 10)}</div>`, 'volume das Opções: 0, 5 e 10')),
  bloco('Evento e Recompensa: escolhas (toque seleciona, um botão confirma)', item(`<div class="ev-lista" role="radiogroup">${opcaoEv({ icone: '<i class="ui-ic ic-pular" aria-hidden="true"></i>', texto: t('ev.banco.o0'), i: 0 })}${opcaoEv({ icone: mini('Quadrado', FORMAS[2][1]), texto: t('ev.banco.m', { shape: t('molde.Quadrado'), lv: 0, next: 1 }), i: 1, sel: true })}</div>`, 'normal e selecionada (borda dourada e ✓)')
    + item(`<div class="ev-lista" role="radiogroup">${opcaoEv({ icone: especial('ouro'), texto: t('ev.ourives.o0'), i: 0 })}${opcaoEv({ icone: '<i class="ev-cap" aria-hidden="true">T$8</i>', texto: t('ev.ourives.o1', { n: 8 }), i: 1, off: true, sem: true, motivo: t('falta.tostoes', { n: 8 }) })}</div>`, 'sem saldo (tracejada, selo vermelho "Faltam T$ n")')
    + item(`<div class="recompensa amostra"><div class="rw-l" role="radiogroup">${premio({ id: 'vidro+', arte: especial('vidro+'), nome: 'Vidro+', sel: true })}${premio({ id: 'pedra', arte: especial('pedra'), nome: 'Pedra' })}</div></div>`, 'recompensa: selecionada e normal')
    + item(placa(t('ev.ok'), '', { a: 'ok' }) + placa(t('rw.take'), '', { a: 'levar' }, true), 'placas de couro (ativa e apagada)')),
  bloco('Mão com 5, 6, 7 e 8 cartas', [5, 6, 7, 8].map(n => item(mao(n, 1), `${n} cartas`)).join('')),
].join('');

const raiz = document.getElementById('galeria');
function render() {
  raiz.innerHTML = `<header><h1>Galeria</h1>${Object.keys(LANGS).map(l => `<button class="bt" data-lang="${l}" aria-pressed="${l === getLang()}">${l.toUpperCase()}</button>`).join('')}</header>${blocos()}`;
  raiz.querySelectorAll('.va input').forEach(i => i.parentElement.style.setProperty('--v', i.value / 10));
}
raiz.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (!b) return;
  aplicarIdioma(b.dataset.lang);
  render();
});
aplicarTempos();
render();
