// Oferta do Mascate: Trapaça ou Molde. O botão mostra só o preço (ou o motivo da trava, ou CONFIRMAR no 2º toque). o = item de run.offer.
import { modById, RARITY, FINISHES } from '../content/mods.js';
import { MAX_MODS, MOLDE_BONUS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { tampaArte } from './tampinha.js';

// ✓ do botão de confirmar (cor + texto + ícone, nunca só a cor); só aparece no celular em pé, junto do preço
const CK = '<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><polyline points="3,8.5 6.5,12 13,5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const nomeOferta = o => (o.id ? modById(o.id).name : t('molde.name', { shape: t('molde.' + o.molde) }));
export function oferta(o, i, { coins, mods, bought, lv }, conf = false) {
  const m = o.id && modById(o.id), [chips, xis] = MOLDE_BONUS[o.molde] || [];
  const nome = nomeOferta(o);
  const tipo = m ? RARITY[m.rarity].name : t('molde.kind', { lv: lv[o.molde] - (o.ok ? 1 : 0), next: lv[o.molde] + (o.ok ? 0 : 1) });
  const fin = m && o.fin !== 'base' ? `${FINISHES[o.fin].name}: ${FINISHES[o.fin].desc}` : '';
  const trava = o.ok ? t('shop.have') : bought ? t('shop.lock') : m && mods.length >= MAX_MODS ? t('shop.full') : coins < o.price ? t('shop.need', { p: o.price - coins }) : '';
  const texto = trava ? esc(trava) : conf ? `<span class="cf-a">${esc(t('ms.cf'))}</span><span class="cf-p">${CK}<span>T$${esc(o.price)}</span></span>` : `T$${esc(o.price)}`;
  const aria = trava ? `${nome}. ${trava}` : conf ? t('ms.pergunta', { name: nome, p: o.price }) : `${nome}. ${t('shop.buy', { p: o.price })}`;
  return `<article class="oferta${o.ok ? ' tem' : ''}${conf ? ' pergunta' : ''}"><span class="of-b" aria-hidden="true">${tampaArte(m ? m.id : 'molde')}</span>`
    + `<div class="of-e"><div class="of-t"><span class="of-n"><b>${esc(nome)}</b><small>${esc(tipo)}</small></span><p>${esc(m ? m.desc : t('molde.desc', { chips, xis }))}</p>${fin ? `<p class="of-fin">✦ ${esc(fin)}</p>` : ''}</div>`
    + `<button class="bt${trava || conf ? ' txt' : ''}" type="button" data-cabe data-o="${i}" data-k="o${i}" aria-disabled="${!!trava}" aria-label="${esc(aria)}"><span class="bt-t">${texto}</span></button></div></article>`;
}
