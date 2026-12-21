// Título: uma vez por visita, um botão do tamanho da janela sobre a pintura. Toque, Enter ou Espaço seguem para onde o jogo ia antes.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { ler } from '../meta/perfil.js';
import { snd } from '../som/efeitos.js';
import { dizer } from './base.js';

export function montar(el, _, ir) {
  const frase = t('tt.toque');
  el.innerHTML = `<section class="titulo"><button type="button" class="tt-btn">${esc(frase)}</button><div class="tt-img"><h1 class="logo">VELHACO</h1><p class="tt-frase" aria-hidden="true">${esc(frase)}</p></div></section>`;
  dizer('VELHACO');
  const btn = el.querySelector('.tt-btn');
  const seguir = () => {
    snd('page');
    try { sessionStorage.setItem('velhaco.titulo', '1'); } catch { /* armazenamento bloqueado */ }
    ir(ler('velhaco.abertura') === '1' ? 'menu' : 'abertura');
  };
  // Enter e Espaço valem sem foco no botão: focar de saída mostraria o contorno em volta da tela toda
  const tecla = e => { if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) { e.preventDefault(); seguir(); } };
  btn.addEventListener('click', seguir);
  document.addEventListener('keydown', tecla);
  return () => document.removeEventListener('keydown', tecla);
}
