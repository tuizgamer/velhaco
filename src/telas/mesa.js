// Mesa de montagem: põe e tira cartas especiais dos espaços do baralho. Cada troca custa a taxa.
import { ECO } from '../content/economy.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { especial } from '../pecas/amostra.js';
import { quadro, botao } from '../pecas/quadro.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import { ownsDeck, freeCount, canSlot, addToSlot, removeFromSlot } from '../meta/colecao.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, { deck, volta } = {}, ir) {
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

  const html = () => {
    const col = colecao(), slots = col.decks[deck].slots;
    const espacos = Array.from({ length: ECO.SLOTS }, (_, k) => slots[k]
      ? `<button class="bt slot" type="button" data-cabe data-a="tirar" data-k="s${k}" data-s="${k}" aria-label="${esc(t('mt.rm', { name: t('card.' + slots[k]) }))}">${especial(slots[k])}<b>${esc(t('card.' + slots[k]))}</b></button>`
      : `<span class="slot vazio"><span class="uma oco">${esc(t('dk.empty'))}</span></span>`).join('');
    const livres = Object.keys(col.cards).filter(id => freeCount(col, id) > 0).map(id => {
      const why = canSlot(col, deck, id, banco());
      return `<button class="bt slot" type="button" data-cabe data-a="por" data-id="${esc(id)}" data-k="l${esc(id)}"${why ? ' aria-disabled="true"' : ''} aria-label="${esc(t('mt.add', { name: t('card.' + id) }))}">${especial(id)}<b>${esc(t('card.' + id))}</b><small>${esc(t('mt.left', { n: freeCount(col, id) }))}</small>${why ? `<span class="why">${esc(motivo(why))}</span>` : ''}</button>`;
    }).join('');
    return quadro({
      cls: 'balcao so-folha mesa-montagem', titulo: t('mt.title'), saldo: banco(),
      corpo: `<div class="bloco">${esc(t('mt.bank', { n: banco(), fee: ECO.SWAP_FEE }))}<small>${esc(t('mt.msg'))}</small></div>`
        + `<h2>${esc(t('mt.slots', { name: t('dk.name.' + deck), n: slots.length, max: ECO.SLOTS }))}</h2><div class="cartas espacos">${espacos}</div>`
        + `<h2>${esc(t('mt.free'))}</h2>` + (livres ? `<div class="cartas">${livres}</div>` : `<div class="bloco">${esc(t('mt.none'))}</div>`),
      pe: botao(t('mt.done'), { a: 'voltar', cls: 'letreiro' }),
    });
  };
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ir(volta);
    if (d.a === 'tirar') troca(removeFromSlot(colecao(), deck, +d.s, banco()));
    else if (d.a === 'por') troca(addToSlot(colecao(), deck, d.id, banco()));
    else return false;
  }).soltar;
}
