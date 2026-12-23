// Mesa de montagem: põe e tira cartas especiais dos espaços do baralho. Cada troca custa a taxa.
import { ECO } from '../content/economy.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { especial } from '../pecas/amostra.js';
import { quadro } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import { ownsDeck, freeCount, canSlot, addToSlot, removeFromSlot } from '../meta/colecao.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, { deck, volta, modo, lad } = {}, ir) {
  if (!ownsDeck(colecao(), deck)) deck = colecao().sel;
  if (volta !== 'armazem') volta = 'baralhos';
  const motivo = why => (why === 'max' ? t('mt.why.max', { n: ECO.MAX_COPIES }) : why === 'coins' ? t('mt.why.coins', { n: ECO.SWAP_FEE - banco() }) : t('mt.why.' + why));
  const troca = r => {
    if (r.why) { snd('bad'); return dizer(motivo(r.why)); }
    snd('coin');
    guardarColecao(r.st);
    guardarBanco(banco() - r.fee);
    guardarNumeros(NUM.coin(numeros(), 'armOut', r.fee));
    dizer(t('arm.done', { n: banco() }));
  };

  let ult = ''; // última carta tocada: a faixa de cima conta o que ela faz
  const html = () => {
    const col = colecao(), slots = col.decks[deck].slots, sem = banco() < ECO.SWAP_FEE;
    const ids = Object.keys(col.cards).filter(id => freeCount(col, id) > 0), nLivres = ids.reduce((n, id) => n + freeCount(col, id), 0);
    const efeito = [ult, slots[0]].find(id => id && t('hint.' + id) !== 'hint.' + id);
    const espacos = Array.from({ length: ECO.SLOTS }, (_, k) => slots[k]
      ? `<button class="bt slot" type="button" data-cabe data-a="tirar" data-k="s${k}" data-s="${k}" data-id="${esc(slots[k])}" aria-label="${esc(t('mt.rm', { name: t('card.' + slots[k]) }))}">${especial(slots[k])}<b>${esc(t('card.' + slots[k]))}</b><span class="etq${sem ? ' sem' : ''}">${esc(sem ? t('mt.nocoin') : t('mt.swap', { fee: ECO.SWAP_FEE }))}</span></button>`
      : `<span class="slot vazio"><span class="oco"><i aria-hidden="true">+</i><b>${esc(t('mt.vazio'))}</b></span>${ids.length ? `<span class="etq tr">${esc(t('mt.fromcol'))}</span>` : ''}</span>`).join('');
    const livres = ids.map(id => {
      const why = canSlot(col, deck, id, banco());
      return `<button class="bt slot" type="button" data-cabe data-a="por" data-id="${esc(id)}" data-k="l${esc(id)}"${why ? ' aria-disabled="true"' : ''} aria-label="${esc(t('mt.add', { name: t('card.' + id) }))}">${especial(id)}<b>${esc(t('card.' + id))}</b><small>${esc(t('mt.left', { n: freeCount(col, id) }))}</small>${why ? `<span class="why">${esc(motivo(why))}</span>` : ''}</button>`;
    }).join('');
    return quadro({
      cls: 'balcao so-folha mesa-montagem', titulo: t('mt.title'), saldo: banco(), bq: true,
      corpo: `<p class="mt-intro">${esc(t('mt.intro', { fee: ECO.SWAP_FEE }))}</p>${efeito ? `<p class="etq mt-faixa">${rico(t('hint.' + efeito))}</p>` : ''}<i class="arabesco trac" aria-hidden="true"></i>`
        + `<div class="mt-cab"><h2>${esc(t('mt.slots', { name: t('dk.name.' + deck), n: slots.length, max: ECO.SLOTS }))}</h2><span class="mt-pil">${esc(t('mt.nfree', { n: nLivres }))}</span></div><div class="cartas espacos">${espacos}</div>`
        + (livres ? `<h2>${esc(t('mt.free'))}</h2><div class="livres">${livres}</div>` : ''),
      pe: placa(t('mt.done'), '', { a: 'voltar' }),
    });
  };
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ir(volta, { modo, lad });
    if (d.a === 'tirar' || d.a === 'por') ult = d.id;
    if (d.a === 'tirar') troca(removeFromSlot(colecao(), deck, +d.s, banco()));
    else if (d.a === 'por') troca(addToSlot(colecao(), deck, d.id, banco()));
    else return false;
  }).soltar;
}
