// Objetos da mesa: carimbo (bate sozinho ao pontuar), caixote do baralho e a gralha com a fala.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { verso } from './amostra.js';

export const carimbo = bate => `<div class="carimbo${bate ? ' bate' : ''}" data-cabe aria-hidden="true"><span>${esc(t('pt.carimbo'))}</span></div>`;
// eq: verso equipado ('' = o clássico, já pintado no caixote); entra por cima da carta pintada
export const caixote = (n, eq = '') => `<div class="baralho" data-cabe role="img" aria-label="${esc(t('pt.baralho.aria', { n }))}">${eq ? verso(esc(eq)) : ''}<span class="chapa"><span>${esc(t('pt.baralho'))}</span><b>${esc(n)}</b></span></div>`;
// pose: '', 'dica', 'asas', 'aponta', 'velha', 'loja', 'triste' (arte em src/arte/mesa)
export const gralha = (fala, pose = '') => `<div class="gralha"><p class="fala">${esc(fala)}</p><span class="ave${pose ? ' g-' + esc(pose) : ''}" aria-hidden="true"></span></div>`;
