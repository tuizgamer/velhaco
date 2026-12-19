// Tutorial guiado pela gralha (PRD §13, item 8). Cartas fixas; a fala de cada passo é tut.<n>.
// ler = só a fala e SEGUIR; go = [carta da mão, casa]; ds = pede um descarte; mesa e mao trocam o que está à vista.
const K = (c, s, n) => ({ c, s, n }), E = null;
export const TUTORIAL_RUN = { deck: [K('B', 'd', 1), K('Y', 'c', 7), K('G', 'a', 3)], hand: [], board: Array(9).fill(null), disc: 3, target: 250, tutorial: true };
export const TUTORIAL = [
  { ler: 1, mao: [K('R', 'a', 5), K('R', 'b', 2), K('R', 'c', 4)] },
  { go: [0, 6] },
  { go: [0, 7] }, // mesma Família: +
  { go: [0, 8] }, // Linha: 5 + 2 + 4 = 11, ×3 = 33
  { ler: 1, mao: [K('Y', 'b', 5)], mesa: [E, E, E, E, K('R', 'd', 1), E, K('B', 'b', 3), K('G', 'b', 4), E] },
  { go: [0, 8] }, // mesmo Tipo: 3 × 4 × 5 = 60, ×2 = 120; a carta da casa 4 desce para a 7
  { ler: 1, mao: [{ c: 'W', a: 'clear' }] },
  { go: [0, 7] }, // Limpar
  { ds: 1, mao: [K('G', 'c', 2), K('B', 'd', 6)] },
  { ler: 1, fim: 1 },
];
