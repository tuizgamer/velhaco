// Letra de VELHACO no quadro de carimbo: tinta quando a Velha foi vencida, tracejado e apagada quando falta. `aria` só na que falta (a letra sozinha não diz nada).
import { esc } from './esc.js';

export const letra = (l, on, aria = '') => on ? `<b class="car on">${esc(l)}</b>` : `<b class="car" role="img" aria-label="${esc(aria)}">${esc(l)}</b>`;
