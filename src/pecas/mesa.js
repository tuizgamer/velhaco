// Objetos da mesa: carimbo (bate sozinho ao pontuar), caixote do baralho e a gralha com a fala.
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { verso } from './amostra.js';
import { comSimbolos } from './simbolos.js';

export const carimbo = bate => `<div class="carimbo${bate ? ' bate' : ''}" data-cabe aria-hidden="true"><span>${esc(t('pt.carimbo'))}</span></div>`;
// eq: verso à mostra, por cima da carta pintada no monte. abre: botão que mostra o baralho (no treino é só imagem)
export const caixote = (n, eq = 'inicial', abre = false) => {
  const tag = abre ? 'button' : 'div';
  const attrs = abre ? `type="button" data-a="baralho" data-k="baralho" aria-label="${esc(t('vb.abrir', { n }))}"` : `role="img" aria-label="${esc(t('pt.baralho.aria', { n }))}"`;
  return `<${tag} class="baralho" data-cabe ${attrs}>${verso(esc(eq))}<span class="chapa"><span>${esc(t('pt.baralho'))}</span><b>${esc(n)}</b></span></${tag}>`;
};
// pose: '', 'dica', 'asas', 'aponta', 'velha', 'triste' (arte em src/arte/mesa)
// pe (treino, no campo): HTML pronto dos botões; com ele, a gralha, a fala e os botões vão num bilhete de papel só (tutorial.css)
export const gralha = (fala, pose = '', pe) => {
  const p = `<p class="fala"><span>${comSimbolos(esc(fala))}</span></p>`, ave = `<span class="ave${pose ? ' g-' + esc(pose) : ''}" aria-hidden="true"></span>`;
  return `<div class="gralha">${pe === undefined ? p + ave : `<div class="bilhete">${ave}${p}<div class="bl-pe">${pe}</div></div>`}</div>`;
};
