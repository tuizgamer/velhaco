// O que as telas de passar página dividem: arrastar para o lado e as bolinhas.
import { esc } from '../pecas/esc.js';
import { snd, sound } from '../som/efeitos.js';

export const pontos = (cls, n, on, aria) => `<span class="pontos ${cls}" role="img" aria-label="${esc(aria)}">${Array.from({ length: n }, (_, i) => `<i${i === on ? ' class="on"' : ''}></i>`).join('')}</span>`;
// p acompanha o dedo (--dx); passou de 40px, chama passo(1 ou -1). O toque curto segue valendo para os botões de dentro
export function deslizar(p, passo) {
  let x0 = null, dx = 0;
  const solta = () => { x0 = null; p.style.setProperty('--dx', '0px'); };
  p.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
  p.addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    if (Math.abs(dx) > 8) { if (!p.hasPointerCapture(e.pointerId)) p.setPointerCapture(e.pointerId); p.style.setProperty('--dx', dx + 'px'); }
  });
  p.addEventListener('pointerup', () => { const v = dx; if (x0 === null) return; solta(); if (Math.abs(v) > 40) { const n = sound.n; passo(v < 0 ? 1 : -1); if (sound.n === n) snd('sel'); } });
  p.addEventListener('pointercancel', solta);
}
