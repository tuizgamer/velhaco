// Escolha do baralho, com a Ladeira e a Feira sem fim. Tocar num monte trancado mostra a prévia e como conseguir. params.modo: 'normal', 'infinita' ou o id de uma Velha (Desafio).
import { DECK_IDS } from '../content/decks.js';
import { ECO } from '../content/economy.js';
import { bossById } from '../content/bosses.js';
import { DEGREES, ladRules } from '../content/ladeira.js';
import { ownsDeck, pickDeck, ladOpen, ladMax } from '../meta/colecao.js';
import { banco, colecao, guardarColecao, novaPartida, partidaSalva, velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { leque, bandeja } from '../pecas/amostra.js';
import { quadro, botao } from '../pecas/quadro.js';
import { placa, plaqueta, botaoPerg, botaoQ } from '../pecas/ui.js';
import { quadroConfirma } from '../pecas/quadros.js';
import { snd } from '../som/efeitos.js';
import { ligar, ondeVai } from './base.js';

const FILEIRA = 5; // baralhos por fileira de bandejas; a régua de pontos só existe a partir da segunda fileira
const descr = id => t(`deck.${id}.rule`).replace(/^<b>[^<]*<\/b>:\s*/, '').replace(/<[^>]+>/g, '').replace(/^./u, c => c.toLocaleUpperCase()); // o dicionário traz "<b>Nome</b>: ..." e o nome já está na plaqueta
export function montar(el, params, ir) {
  const desafio = bossById(params.modo) ? params.modo : null, antiga = partidaSalva(), salva = !!antiga;
  let modo = desafio || (params.modo === 'infinita' && ladOpen(colecao()) ? 'infinita' : 'normal'), lad = 0, visto = colecao().sel, confirma = false, voltaFoco = false; // visto = baralho na folha; só vira o escolhido se for do jogador
  const tranca = id => (ownsDeck(colecao(), id) ? '' : id === 'caos' ? t('dk.lock.caos', { n: ECO.CAOS_UNLOCK_BOSSES, have: velhas().length }) : id === 'fauna' ? t('dk.lock.fauna') : t('dk.lock.shop', { p: ECO.DECK_PRICE[id] }));
  const escolher = id => { visto = id; if (!tranca(id)) guardarColecao(pickDeck(colecao(), id)); };
  const passo = n => { const id = DECK_IDS[DECK_IDS.indexOf(visto) + n]; if (id) escolher(id); };
  const comecar = () => { const run = novaPartida(modo, lad); ir(ondeVai(run), { run }); };

  function html() {
    const col = colecao(), fora = tranca(visto), max = fora ? 0 : ladMax(col, visto), ix = DECK_IDS.indexOf(visto), fil = Math.floor(ix / FILEIRA);
    lad = Math.min(lad, max);
    const eq = col.backs.eq, nome = id => t('dk.name.' + id);
    const montes = DECK_IDS.slice(fil * FILEIRA, (fil + 1) * FILEIRA).map(id => {
      const f = tranca(id);
      return `<button class="monte${f ? ' fora' : ''}" type="button" data-id="${id}" data-k="d-${id}" aria-pressed="${id === visto}" aria-label="${esc(t('dk.tile.aria', { name: nome(id), rule: descr(id) }) + (f ? ' ' + t('dk.tile.lock', { why: f }) : ''))}">${bandeja(id, eq, { sel: id === visto, fora: !!f })}<b>${esc(nome(id))}</b></button>`;
    }).join('');
    const nfil = Math.ceil(DECK_IDS.length / FILEIRA);
    const regua = nfil > 1 ? `<div class="regua" role="img" aria-label="${esc(t('dk.fil', { n: fil + 1, max: nfil }))}">${Array.from({ length: nfil }, (_, n) => `<i${n === fil ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
    // celular em pé: o baralho escolhido num pedestal grande, os vizinhos espiando nas bordas (deslizar ou ‹ › troca)
    const vizinho = (id, lado) => id ? `<button class="ped-i ${lado}" type="button" data-id="${id}" data-k="p-${id}" aria-label="${esc(nome(id))}">${bandeja(id, eq, { fora: !!tranca(id) })}</button>` : '';
    const seta = (lado, existe) => botaoQ({ icone: lado === 'ant' ? 'ic-voltar' : 'ic-play', aria: t('dk.' + lado), cls: `ped-seta ${existe ? '' : 'vaz'}`, a: lado });
    const pedestal = `<div class="ped">${seta('ant', ix > 0)}<div class="ped-col"><div class="palco-b" role="group" aria-label="${esc(t('dk.title'))}">${vizinho(DECK_IDS[ix - 1], 'ped-a')}<div class="ped-i cur">${bandeja(visto, eq, { sel: true, fora: !!fora })}</div>${vizinho(DECK_IDS[ix + 1], 'ped-p')}</div>${plaqueta(nome(visto))}</div>${seta('prox', ix < DECK_IDS.length - 1)}</div>`;
    const degraus = modo === 'normal' && max
      ? `<div class="bloco"><b>${esc(t('lad.title'))}</b><div class="degraus">${Array.from({ length: max + 1 }, (_, n) => `<button class="bt" type="button" data-lad="${n}" data-k="l${n}" aria-pressed="${n === lad}" aria-label="${esc(t('lad.btn.aria', { n }))}">${n}</button>`).join('')}</div>${lad ? `<ul>${ladRules(lad).map(i => `<li>${esc(t('lad.r.' + i, { p: DEGREES[i - 1].tgt }))}</li>`).join('')}</ul>` : `<p>${esc(t('lad.0'))}</p>`}</div>` : '';
    const b = desafio && bossById(desafio);
    return quadro({
      cls: 'balcao baralhos', titulo: t(modo === 'infinita' ? 'dk.title.inf' : 'dk.title'), saldo: banco(), bq: true,
      topo: `<div class="montes">${montes}</div>${regua}${pedestal}`,
      corpo: `<div class="lado"><div class="previa-b">${leque(visto)}</div>${desafio || !ladOpen(col) ? '' : botao(modo === 'infinita' ? t('bk.normal') : t('m.inf'), { a: 'modo' })}</div><h2>${esc(nome(visto))}</h2><p>${esc(descr(visto))}</p>`
        + (fora
          ? `<div class="bloco linha trava"><b>${esc(fora)}</b>${ECO.DECK_PRICE[visto] ? botaoPerg(t('m.arm'), 'ic-saco', { a: 'armazem' }) : visto === 'caos' ? botaoPerg(t('m.boss'), 'ic-velha', { a: 'desafios' }) : ''}</div>`
          : `<div class="bloco linha"><div>${esc(t('dk.slots', { n: col.decks[visto].slots.length, max: ECO.SLOTS }))}</div>${botaoPerg(t('dk.build'), 'ic-trocar', { a: 'mesa' })}</div>`)
        + '<i class="arabesco trac" aria-hidden="true"></i>'
        + (b ? `<p class="bloco"><b>${esc(b.icon + ' ' + b.name)}</b>: ${esc(b.rule)}</p>` : '')
        + degraus + (modo === 'infinita' ? `<p class="bloco">${esc(t('dk.inf'))}</p>` : '')
        + (desafio || ladOpen(col) ? '' : `<p class="bloco suave trancada"><b>${esc(t('m.inf'))}</b>: ${esc(t('inf.lock'))}</p>`)
        + (salva ? `<p class="bloco aviso">⚠ ${esc(t('dk.aviso'))}</p>` : ''),
      pe: placa(t(salva ? 'dk.novo' : 'dk.play'), '', { a: 'jogar' }, !!fora),
    }) + (confirma ? quadroConfirma({ titulo: t('dk.conf.t'), texto: t('dk.conf.d', { n: antiga.blind + 1 }), sim: t('m.new'), nao: t('back') }) : '');
  }
  // arrastar o pedestal para o lado troca de baralho; o toque curto segue valendo para os vizinhos
  function deslizar(p) {
    let x0 = null, dx = 0;
    const solta = () => { x0 = null; p.style.setProperty('--dx', '0px'); };
    p.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
    p.addEventListener('pointermove', e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8) { if (!p.hasPointerCapture(e.pointerId)) p.setPointerCapture(e.pointerId); p.style.setProperty('--dx', dx + 'px'); }
    });
    p.addEventListener('pointerup', () => { const v = dx; if (x0 === null) return; solta(); if (Math.abs(v) > 40) { snd('sel'); passo(v < 0 ? 1 : -1); L.desenhar(); } });
    p.addEventListener('pointercancel', solta);
  }
  const L = ligar(el, html, d => {
    if (d.id) escolher(d.id);
    else if (d.a === 'ant' || d.a === 'prox') passo(d.a === 'ant' ? -1 : 1);
    else if (d.lad) lad = +d.lad;
    else if (d.a === 'modo') modo = modo === 'infinita' ? 'normal' : 'infinita';
    else if (d.a === 'mesa') ir('mesa', { deck: colecao().sel, volta: 'baralhos' });
    else if (d.a === 'armazem' || d.a === 'desafios') ir(d.a);
    else if (d.a === 'voltar') ir(desafio ? 'desafios' : 'menu');
    else if (d.a === 'jogar') { if (salva) confirma = true; else comecar(); } // com partida salva, pergunta antes de apagar
    else if (d.a === 'nao') { confirma = false; voltaFoco = true; }
    else if (d.a === 'sim') comecar();
  }, el => {
    el.querySelector('.tela').inert = confirma; // a pergunta prende o foco: o resto da tela espera
    if (confirma) el.querySelector('[data-a="nao"]')?.focus();
    else if (voltaFoco) { voltaFoco = false; el.querySelector('[data-a="jogar"]')?.focus(); }
    deslizar(el.querySelector('.palco-b'));
  });
  const tecla = e => { if (e.key === 'Escape' && confirma) { confirma = false; voltaFoco = true; L.desenhar(); } };
  el.addEventListener('keydown', tecla);
  return () => { el.removeEventListener('keydown', tecla); L.soltar(); };
}
