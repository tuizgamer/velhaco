// Objetos da mesa: carimbo (bate sozinho ao pontuar), caixote do baralho e a gralha com a fala.
import { t } from '../i18n.js';
import { esc } from './esc.js';

export const carimbo = bate => `<div class="carimbo${bate ? ' bate' : ''}" data-cabe aria-hidden="true">${esc(t('pt.carimbo'))}</div>`;
export const baralho = n => `<div class="baralho" data-cabe role="img" aria-label="${esc(t('pt.baralho.aria', { n }))}"><span>${esc(t('pt.baralho'))}</span><b>${esc(n)}</b></div>`;
export const gralha = fala => `<div class="gralha"><p class="fala">${esc(fala)}</p><span class="corpo" data-cabe aria-hidden="true">${esc(t('pt.gralha'))}</span></div>`;
