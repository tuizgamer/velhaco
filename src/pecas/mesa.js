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
// o Pitaco em camadas (menu.css): o rabo passa por trás do barbante e do bico de baixo; `carta` é o que ele leva no bico (HTML pronto)
export const pitaco = (carta = '') => `<i class="no-tras" aria-hidden="true"><i class="no-rabo"></i></i>${carta}<i class="no-fio" aria-hidden="true"><i class="no-olho"></i></i>`;
// um toque nele (ou no objeto da Velha): reage uma vez
export const mexer = el => { el.onanimationend = () => el.classList.remove('mexe'); el.classList.add('mexe'); };
// pose: '', 'dica', 'asas', 'aponta', 'velha', 'triste' (arte em src/arte/mesa)
// pe (treino, no campo): HTML pronto dos botões; com ele, a gralha, a fala e os botões vão num bilhete de papel só (tutorial.css)
export const gralha = (fala, pose = '', pe, pula = false) => {
  const p = `<p class="fala"><span>${comSimbolos(esc(fala))}</span></p>`, ave = `<span class="ave${pose ? ' g-' + esc(pose) : ''}${pula ? ' pula' : ''}" aria-hidden="true">${pe === undefined ? pitaco() : ''}</span>`;
  return `<div class="gralha">${pe === undefined ? p + ave : `<div class="bilhete">${ave}${p}<div class="bl-pe">${pe}</div></div>`}</div>`;
};
