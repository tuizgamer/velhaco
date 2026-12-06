import { t } from '../i18n.js';
// Tutorial guiado: cartas fixas e passos. go = [id da carta, casa], end = pede ENCERRAR,
// ds = pede descarte, give = cartas que entram na mão, fin = último passo.
const K = (c, s, n, id) => ({ c, s, n, id });
const KA = (c, a, id) => ({ c, a, id });

export const TUTORIAL_RUN = {
  deck: [K('B', 'd', 1, 'y'), K('B', 'd', 7, 'x')],
  hand: [K('R', 'a', 5, 'a'), K('R', 'b', 2, 'b'), K('R', 'c', 4, 'c'), K('B', 'b', 3, 'd'), K('G', 'b', 4, 'e')],
  board: Array(9).fill(null),
  moves: 20, disc: 1, target: 250, tutorial: true,
};

export const TUTORIAL = [
  { go: ['a', 6] },
  { go: ['b', 7] },
  { go: ['c', 8] },
  { end: 1 },
  { give: [K('Y', 'b', 5, 'f')], go: ['d', 6] },
  { go: ['e', 7] },
  { go: ['f', 8] },
  { end: 1 },
  { give: [K('G', 'a', 2, 'g'), K('G', 'c', 6, 'h'), K('G', 'b', 3, 'i'), K('G', 'a', 6, 'j')], go: ['g', 6] },
  { go: ['h', 7] },
  { go: ['i', 8] },
  { go: ['j', 4] },
  { give: [KA('R', 'skip', 'k')], go: ['k', 0] },
  { give: [KA('G', 'p2', 'l')], go: ['l', 1] },
  { give: [KA('W', 'wild', 'm')], go: ['m', 2] },
  { give: [KA('W', 'clear', 'n')], go: ['n', 0] },
  { ds: 1 },
  { fin: 1 },
].map((s, i) => Object.defineProperty(s, 't', { get: () => t('tut.' + i), enumerable: true })); // texto em content/lang: tut.<n>
