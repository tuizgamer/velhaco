// Título: uma vez por visita, um botão do tamanho da janela sobre a feira à noite. No toque, Enter ou Espaço, o Pitaco do O pisca e grita, a imagem escurece e vem o menu.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { ler } from '../meta/perfil.js';
import { falar, snd } from '../som/efeitos.js';
import { agirTela, botaoTela, dizer, esmaecer } from './base.js';
import { tempo } from './tempos.js';

export function montar(el, _, ir) {
  const frase = t('tt.toque');
  el.innerHTML = `<section class="titulo"><button type="button" class="tt-btn">${esc(frase)}</button><div class="tt-img"><h1 class="logo">VELHACO<span class="tt-o" aria-hidden="true"><i></i><i></i><i></i></span></h1><p class="tt-frase" aria-hidden="true">${esc(frase)}</p></div>${botaoTela('no-canto')}</section>`;
  dizer('VELHACO');
  const btn = el.querySelector('.tt-btn');
  const seguir = () => {
    snd('page');
    try { sessionStorage.setItem('velhaco.titulo', '1'); } catch { /* armazenamento bloqueado */ }
    el.firstChild.classList.add('acorda'); // os tempos da piscada e do bico estão em titulo.css
    falar('!', tempo('grito') * 0.0003, 5); // o bico abre em 30% da animação
    esmaecer(() => ir(ler('velhaco.abertura') === '1' ? 'menu' : 'abertura'), { espera: tempo('grito') * 0.9, dura: tempo('sumir') });
  };
  // Enter e Espaço valem sem foco no botão: focar de saída mostraria o contorno em volta da tela toda
  const tecla = e => { if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) { e.preventDefault(); seguir(); } };
  btn.addEventListener('click', seguir);
  el.querySelector('.tela-cheia')?.addEventListener('click', e => agirTela(e.currentTarget));
  document.addEventListener('keydown', tecla);
  return () => document.removeEventListener('keydown', tecla);
}
