// O que toda tela usa: desenhar sem perder o foco nem a rolagem, ouvir os cliques e soltar tudo ao sair.
import { snd } from '../som/efeitos.js';
export const ondeVai = run => ({ play: 'partida', shop: 'mascate', map: 'mapa', event: 'evento', lost: 'fim', victory: 'fim' })[run.phase];
export const dizer = s => { document.getElementById('aviso').textContent = s; };

// html() devolve a tela inteira; agir(dataset do botão) muda o estado. Devolver false evita redesenhar.
// Botão com aria-disabled não age. `data-k` identifica o controle para devolver o foco. `depois(el)` roda a cada desenho (medidas que o HTML não pode levar).
export function ligar(el, html, agir, depois) {
  let vivo = true;
  const desenhar = () => {
    const k = el.contains(document.activeElement) ? document.activeElement.dataset.k : null, rolou = [...el.querySelectorAll('.corpo, [data-rola]')].map(x => x.scrollTop);
    el.innerHTML = html();
    el.querySelectorAll('.corpo, [data-rola]').forEach((x, i) => rolou[i] && x.scrollTo(0, rolou[i]));
    if (k) el.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
    depois?.(el);
  };
  const clique = e => {
    const b = e.target.closest('button');
    if (!el.contains(b)) return; // o toque que trouxe até aqui ainda está subindo da tela anterior
    if (b.getAttribute('aria-disabled') === 'true') return snd('bad');
    snd('sel');
    if (agir(b.dataset) !== false && vivo) desenhar(); // `ir` já soltou esta tela
  };
  el.addEventListener('click', clique);
  desenhar();
  dizer(el.querySelector('h1')?.textContent ?? '');
  return { desenhar, soltar: () => { vivo = false; el.removeEventListener('click', clique); } };
}
