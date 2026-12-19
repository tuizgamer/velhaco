// Oferta do Mascate: Trapaça ou Molde, com o motivo escrito no botão quando não dá para comprar. o = item de run.offer.
import { modById, RARITY, FINISHES } from '../content/mods.js';
import { MAX_MODS, MOLDE_BONUS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

export function oferta(o, i, { coins, mods, bought, lv }) {
  const m = o.id && modById(o.id), [chips, xis] = MOLDE_BONUS[o.molde] || [];
  const nome = m ? m.name : t('molde.name', { shape: t('molde.' + o.molde) });
  const tipo = m ? RARITY[m.rarity].name : t('molde.kind', { lv: lv[o.molde] - (o.ok ? 1 : 0), next: lv[o.molde] + (o.ok ? 0 : 1) });
  const fin = m && o.fin !== 'base' ? `${FINISHES[o.fin].name}: ${FINISHES[o.fin].desc}` : '';
  const trava = o.ok ? t('shop.have') : bought ? t('shop.lock') : m && mods.length >= MAX_MODS ? t('shop.full') : coins < o.price ? t('shop.need', { p: o.price - coins }) : '';
  const acao = trava || t('shop.buy', { p: o.price });
  return `<article class="oferta${o.ok ? ' tem' : ''}"><span class="tamp" aria-hidden="true">${esc(m ? m.icon : '⬆')}</span>`
    + `<div class="of-t"><b>${esc(nome)}</b><small>${esc(tipo)}</small><p>${esc(m ? m.desc : t('molde.desc', { chips, xis }))}</p>${fin ? `<p class="of-fin">✦ ${esc(fin)}</p>` : ''}</div>`
    + `<button class="bt" type="button" data-cabe data-o="${i}" data-k="o${i}" aria-disabled="${!!trava}" aria-label="${esc(`${nome}. ${acao}`)}">${esc(acao)}</button></article>`;
}
