// Prévia do que se vê antes de comprar ou escolher: um leque com cartas do baralho, o verso e a carta especial.
import { DECKS } from '../content/decks.js';
import { t } from '../i18n.js';
import { carta } from './carta.js';
import { esc } from './esc.js';

const VALOR = [7, 4, 9, 2, 5, 8];
// 6 cartas que o baralho tem mesmo: numeradas das suas Famílias e as ações dele
export function cartasDe(id) {
  const { cols, fixas, skip, wild, clear } = DECKS[id].comp;
  const acoes = [...(skip ? [{ c: cols[0], a: 'skip' }] : []), ...(wild ? [{ c: 'W', a: 'wild' }] : []), ...(clear > 2 * DECKS.inicial.comp.clear - 1 ? [{ c: 'W', a: 'clear' }] : [])];
  const num = Array.from({ length: 6 - acoes.length }, (_, i) => { const c = cols[i % cols.length], n = VALOR[i]; return { c, s: fixas ? fixas[c][n] : 'abcd'[(i + (i >> 2)) % 4], n }; });
  return [...num, ...acoes];
}
// uma carta de cada desenho do baralho (Ver de perto): as numeradas de cada Família e depois as ações
export function todasDe(id) {
  const { cols, fixas, skip, p2, wild, clear, pedra } = DECKS[id].comp;
  let i = 0;
  const num = cols.flatMap(c => (fixas ? [...fixas[c]].map((s, n) => ({ c, s, n })) : [...'abcd'].map(s => ({ c, s, n: VALOR[i++ % VALOR.length] }))));
  const acoes = cols.flatMap(c => [...(skip ? [{ c, a: 'skip' }] : []), ...(p2 ? [{ c, a: 'p2' }] : [])]);
  return [...num, ...acoes, ...(wild ? [{ c: 'W', a: 'wild' }] : []), ...(clear ? [{ c: 'W', a: 'clear' }] : []), ...(pedra ? [{ a: 'pedra' }] : [])];
}
export const leque = id => `<span class="leque d-${id}" aria-hidden="true">${cartasDe(id).map(c => carta(c)).join('')}</span>`;
// folheto do baralho no barbante (escolha.css): a capa pintada, o nome por cima, o barbante com cadeado se trancado (`fora`) e o prendedor
export const capaBaralho = (id, fora = false) => { const nome = t('dk.name.' + id); return `<span class="capa cp-${esc(id)}" aria-hidden="true"><span class="nome${nome.length >= 9 ? ' longo' : ''}" data-cabe>${esc(nome)}</span>${fora ? '<i class="cad"></i>' : ''}</span><i class="prende" aria-hidden="true"></i>`; };
// id de um verso do Tipógrafo ou de um baralho: cada baralho tem o seu
export const verso = id => `<span class="verso vs-${id}" aria-hidden="true"></span>`;
// uma carta do baralho, com a arte dele (a da ficha: DECKS[id].sample)
export const amostra = id => `<span class="uma d-${esc(id)}" aria-hidden="true">${carta(DECKS[id].sample)}</span>`;
export const especial = id => `<span class="uma" aria-hidden="true">${carta(id === 'pedra' ? { a: 'pedra' } : { c: 'R', s: 'a', n: 7, e: id })}</span>`;
