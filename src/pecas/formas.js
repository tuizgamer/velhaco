// As formas do tabuleiro em mini 3×3 (Regras do menu e quadro de regras da partida; CSS .mt/.q em caderno.css).
import { esc } from './esc.js';

// casas (0 a 8, linha a linha) que cada forma ocupa; o Contraste traz um símbolo diferente em cada casa
export const FORMAS = [['Linha de 3', [3, 4, 5]], ['T', [3, 4, 5, 1]], ['Quadrado', [0, 1, 3, 4]], ['Z', [0, 1, 4, 5]], ['Contraste', [3, 4, 5]]];
const GLIFO = { Contraste: ['●', '▲', '■'] };
export const mini = (k, cheias) => `<span class="mt" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => {
  const j = cheias.indexOf(i);
  return `<i class="q${j < 0 ? '' : ' on'}">${j < 0 ? '' : esc(GLIFO[k]?.[j] ?? '')}</i>`;
}).join('')}</span>`;
