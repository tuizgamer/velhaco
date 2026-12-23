// As formas do tabuleiro em mini 3×3 (Regras do menu e quadro de regras da partida; CSS .mt/.q em caderno.css).
import { shapeName } from '../engine/index.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { comSimbolos } from './simbolos.js';

// casas (0 a 8, linha a linha) que cada forma ocupa; o Contraste traz um símbolo diferente em cada casa
export const FORMAS = [['Linha de 3', [3, 4, 5]], ['T', [3, 4, 5, 1]], ['Quadrado', [0, 1, 3, 4]], ['Z', [0, 1, 4, 5]], ['Contraste', [3, 4, 5]]];
// só na partida do baralho Espaço (rules.orbita): estrela, planeta e lua
export const ALINHAMENTO = ['Alinhamento', [3, 4, 5]];
const GLIFO = { Contraste: ['●', '▲', '■'], Alinhamento: ['★', '●', '☾'] };
export const mini = (k, cheias) => `<span class="mt" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => {
  const j = cheias.indexOf(i);
  return `<i class="q${j < 0 ? '' : ' on'}">${j < 0 ? '' : esc(GLIFO[k]?.[j] ?? '')}</i>`;
}).join('')}</span>`;
// cartão de papel de uma forma nas Regras: mini tabuleiro, nome em negrito e a descrição (T e Z têm nome próprio na folha)
export const cartaForma = ([k, c]) => `<div class="bloco forma">${mini(k, c)}<div><b>${esc(k === 'T' || k === 'Z' ? t('aj.n.' + k) : shapeName(k))}</b><p>${comSimbolos(esc(t(k.startsWith('Linha') ? 'cp.d.line' : 'cp.d.' + k, { n: 3 })))}</p></div></div>`;
