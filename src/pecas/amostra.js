// Prévia do que se vê antes de comprar ou escolher: um leque com cartas do baralho, o verso e a carta especial.
import { DECKS } from '../content/decks.js';
import { carta } from './carta.js';

const VALOR = [7, 4, 9, 2, 5, 8];
// 6 cartas que o baralho tem mesmo: numeradas das suas Famílias e as ações dele
export function cartasDe(id) {
  const { cols, fixas, skip, wild, clear } = DECKS[id].comp;
  const acoes = [...(skip ? [{ c: cols[0], a: 'skip' }] : []), ...(wild ? [{ c: 'W', a: 'wild' }] : []), ...(clear > 2 * DECKS.inicial.comp.clear - 1 ? [{ c: 'W', a: 'clear' }] : [])];
  const num = Array.from({ length: 6 - acoes.length }, (_, i) => { const c = cols[i % cols.length], n = VALOR[i]; return { c, s: fixas ? fixas[c][n] : 'abcd'[(i + (i >> 2)) % 4], n }; });
  return [...num, ...acoes];
}
export const leque = id => `<span class="leque d-${id}" aria-hidden="true">${cartasDe(id).map(c => carta(c)).join('')}</span>`;
export const verso = id => `<span class="verso vs-${id || 'classico'}" aria-hidden="true"></span>`;
export const especial = id => `<span class="uma" aria-hidden="true">${carta(id === 'pedra' ? { a: 'pedra' } : { c: 'R', s: 'a', n: 7, e: id })}</span>`;
