// Escolha do baralho, com a Ladeira e a Feira sem fim. Tocar num monte trancado mostra a prévia e como conseguir. params.modo: 'normal', 'infinita' ou o id de uma Velha (Desafio).
import { DECKS, DECK_IDS } from '../content/decks.js';
import { ECO } from '../content/economy.js';
import { BOSSES, bossById } from '../content/bosses.js';
import { DEGREES, ladRules } from '../content/ladeira.js';
import { ownsDeck, pickDeck, ladOpen, ladMax } from '../meta/colecao.js';
import { colecao, guardarColecao, novaPartida, partidaSalva, velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { carta } from '../pecas/carta.js';
import { leque, verso } from '../pecas/amostra.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar, ondeVai } from './base.js';

const limpo = s => s.replace(/<[^>]+>/g, ''); // os textos do dicionário trazem <b>
export function montar(el, params, ir) {
  const desafio = BOSSES.some(b => b.id === params.modo) ? params.modo : null, salva = !!partidaSalva();
  let modo = desafio || (params.modo === 'infinita' && ladOpen(colecao()) ? 'infinita' : 'normal'), lad = 0, visto = colecao().sel; // visto = baralho na folha; só vira o escolhido se for do jogador
  const tranca = id => (ownsDeck(colecao(), id) ? '' : id === 'caos' ? t('dk.lock.caos', { n: ECO.CAOS_UNLOCK_BOSSES, have: velhas().length }) : id === 'fauna' ? t('dk.lock.fauna') : t('dk.lock.shop'));

  function html() {
    const col = colecao(), fora = tranca(visto), max = fora ? 0 : ladMax(col, visto);
    lad = Math.min(lad, max);
    const montes = DECK_IDS.map(id => {
      const nome = t('dk.name.' + id), f = tranca(id);
      return `<button class="monte${f ? ' fora' : ''}" type="button" data-id="${id}" data-k="d-${id}" aria-pressed="${id === visto}" aria-label="${esc(t('dk.tile.aria', { name: nome, rule: limpo(t(`deck.${id}.rule`)) }) + (f ? ' ' + t('dk.tile.lock', { why: f }) : ''))}"><span class="bandeja"><span class="pilha">${verso(col.backs.eq).repeat(2)}<span class="uma d-${id}" aria-hidden="true">${carta(DECKS[id].sample)}</span></span></span><b>${esc(nome)}</b></button>`;
    }).join('');
    const degraus = modo === 'normal' && max
      ? `<div class="bloco"><b>${esc(t('lad.title'))}</b><div class="degraus">${Array.from({ length: max + 1 }, (_, n) => `<button class="bt" type="button" data-lad="${n}" data-k="l${n}" aria-pressed="${n === lad}" aria-label="${esc(t('lad.btn.aria', { n }))}">${n}</button>`).join('')}</div>${lad ? `<ul>${ladRules(lad).map(i => `<li>${esc(t('lad.r.' + i, { p: DEGREES[i - 1].tgt }))}</li>`).join('')}</ul>` : `<p>${esc(t('lad.0'))}</p>`}</div>` : '';
    const b = desafio && bossById(desafio);
    return quadro({
      cls: 'balcao baralhos', titulo: t(modo === 'infinita' ? 'dk.title.inf' : 'dk.title'),
      topo: `<div class="montes">${montes}</div>`,
      corpo: `<div class="lado"><div class="previa-b">${leque(visto)}</div>${desafio || !ladOpen(col) ? '' : botao(modo === 'infinita' ? t('bk.normal') : t('m.inf'), { a: 'modo' })}</div><h2>${esc(t('dk.name.' + visto))}</h2><p>${esc(limpo(t(`deck.${visto}.rule`)))}</p>`
        + (fora
          ? `<div class="bloco linha"><b>${esc(fora)}</b>${ECO.DECK_PRICE[visto] ? botao(t('m.arm'), { a: 'armazem' }) : ''}</div>`
          : `<div class="bloco linha"><div>${esc(t('dk.slots', { n: col.decks[visto].slots.length, max: ECO.SLOTS }))}</div>${botao(t('dk.build'), { a: 'mesa' })}</div>`)
        + (b ? `<p class="bloco"><b>${esc(b.icon + ' ' + b.name)}</b>: ${esc(b.rule)}</p>` : '')
        + degraus + (modo === 'infinita' ? `<p class="bloco">${esc(t('dk.inf'))}</p>` : '')
        + (desafio || ladOpen(col) ? '' : `<p class="bloco"><b>${esc(t('m.inf'))}</b>: ${esc(t('inf.lock'))}</p>`)
        + (salva ? `<p class="bloco">⚠ ${esc(t('bk.troca'))}</p>` : ''),
      pe: botao(t('dk.play'), { a: 'jogar', cls: 'letreiro', off: !!fora }),
    });
  }
  return ligar(el, html, d => {
    if (d.id) { visto = d.id; if (!tranca(visto)) guardarColecao(pickDeck(colecao(), visto)); }
    else if (d.lad) lad = +d.lad;
    else if (d.a === 'modo') modo = modo === 'infinita' ? 'normal' : 'infinita';
    else if (d.a === 'mesa') ir('mesa', { deck: colecao().sel, volta: 'baralhos' });
    else if (d.a === 'armazem') ir('armazem');
    else if (d.a === 'voltar') ir(desafio ? 'desafios' : 'menu');
    else if (d.a === 'jogar') { const run = novaPartida(modo, lad); ir(ondeVai(run), { run }); }
  }).soltar;
}
