// Todas as cartas da partida e onde estão (no monte ou fora: mão, campo, usadas). Só lê o run.
import { DECKS } from '../content/decks.js';
import { isFixed } from './board.js';

const ACOES = ['skip', 'p2', 'wild', 'clear', 'pedra'];
// o Coringa no campo guarda a cor escolhida e a Pedra vira bloco: voltam como eram (como em run.js usar)
const volta = c => (c.a === 'wild' ? { c: 'W', a: 'wild' } : c.a === 'pedra' ? { a: 'pedra' } : c);

export function cartasDaPartida(run) {
  const { cols } = DECKS[run.deckId].comp;
  const fora = [...run.usadas, ...run.hand, ...run.board.filter(c => c && !(isFixed(c) && !c.a))]; // sem o gelo
  const chave = ({ c, monte }) => [ACOES.indexOf(c.a) + 1, cols.indexOf(c.c) + 1, c.s ?? '', c.n ?? '', c.e ?? '', monte ? 0 : 1];
  // o desempate vai até o fim: a ordem da lista nunca depende da posição no monte
  return [...run.deck.map(c => ({ c: volta(c), monte: true })), ...fora.map(c => ({ c: volta(c), monte: false }))]
    .map(x => [chave(x), x])
    .sort(([a], [b]) => { const i = a.findIndex((v, k) => v !== b[k]); return i < 0 ? 0 : a[i] < b[i] ? -1 : 1; })
    .map(([, x]) => x);
}
