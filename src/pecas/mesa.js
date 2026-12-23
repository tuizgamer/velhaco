// Objetos da mesa: carimbo (bate sozinho ao pontuar), caixote do baralho e a gralha com a fala.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { verso } from './amostra.js';
import { comSimbolos } from './simbolos.js';

export const carimbo = bate => `<div class="carimbo${bate ? ' bate' : ''}" data-cabe aria-hidden="true"><span>${esc(t('pt.carimbo'))}</span></div>`;
// eq: verso equipado ('' = o clássico, já pintado no caixote); entra por cima da carta pintada
export const caixote = (n, eq = '') => `<div class="baralho" data-cabe role="img" aria-label="${esc(t('pt.baralho.aria', { n }))}">${eq ? verso(esc(eq)) : ''}<span class="chapa"><span>${esc(t('pt.baralho'))}</span><b>${esc(n)}</b></span></div>`;
// pose: '', 'dica', 'asas', 'aponta', 'velha', 'triste' (arte em src/arte/mesa)
// pe (treino, no campo): HTML pronto dos botões; com ele, a gralha, a fala e os botões vão num bilhete de papel só (tutorial.css)
export const gralha = (fala, pose = '', pe) => {
  const p = `<p class="fala"><span>${comSimbolos(esc(fala))}</span></p>`, ave = `<span class="ave${pose ? ' g-' + esc(pose) : ''}" aria-hidden="true"></span>`;
  return `<div class="gralha">${pe === undefined ? p + ave : `<div class="bilhete">${ave}${p}<div class="bl-pe">${pe}</div></div>`}</div>`;
};
