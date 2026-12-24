// Tutorial guiado pela gralha, em 9 capítulos (PRD §15.5). Cartas fixas; a fala de cada passo é tut.<capítulo>.<passo>.
// lousa = a lousa de giz no lugar do campo (título em .t; texto extra em .x, se x:1), com cartas, formas ou tampinhas; placar = as 3 cartas do tabuleiro (com jogadas e meta).
// ler = só a fala e SEGUIR, com o campo parado; para = o campo para no quadro em que a forma do passo anterior fecha.
// go = [carta da mão, casa]; ds = pede um descarte; mesa, mao e monte trocam o que está no campo, na mão e no monte.
const K = (c, s, n, e) => ({ c, s, n, ...(e ? { e } : {}) }), E = null;
const skip = { c: 'R', a: 'skip' }, p2 = { c: 'Y', a: 'p2' }, wild = { c: 'W', a: 'wild' }, clear = { c: 'W', a: 'clear' };
const base = (...c) => [E, E, E, E, E, E, ...c]; // só a linha de baixo

export const TUTORIAL_RUN = { deck: [K('B', 'd', 1), K('Y', 'c', 7), K('G', 'a', 3)], hand: [], board: Array(9).fill(null), disc: 3, target: 250, tutorial: true };
export const CAPITULOS = [
  [ // 0 Fundamentos
    { lousa: 1, x: 1, placar: [K('G', 'a', 2), K('R', 'a', 5), K('Y', 'a', 3)] },
    { lousa: 1, cartas: [K('R', 'a', 5), K('R', 'b', 2), K('R', 'c', 4)] },
    { go: [0, 6], mao: [K('R', 'a', 5), K('R', 'b', 2), K('R', 'c', 4)] },
    { go: [0, 7] },
    { go: [0, 8] },
    { ler: 1, para: 1 },
    { ds: 1, mao: [K('G', 'c', 2), K('B', 'd', 6)] },
    { ler: 1 },
  ],
  [ // 1 Bolas e Xis
    { lousa: 1, x: 1 },
    { go: [0, 8], mesa: base(K('R', 'a', 9), K('R', 'b', 8), E), mao: [K('R', 'c', 7)] }, // 9 + 8 + 7 = 24, ×3 = 72
    { ler: 1, para: 1 },
  ],
  [ // 2 Cores
    { lousa: 1, cartas: [K('R', 'a', 3), K('Y', 'a', 3), K('G', 'a', 3), K('B', 'a', 3)] },
    { lousa: 1, cartas: [K('R', 'a', 5), K('R', 'b', 2), K('R', 'c', 4)], sinal: '+' },
    { go: [0, 7], mesa: [E, K('R', 'd', 6), E, E, K('R', 'b', 1), E, E, E, E], mao: [K('R', 'c', 3)] }, // coluna: 10 × 3 = 30
    { ler: 1, para: 1 },
    { lousa: 1, x: 1 },
  ],
  [ // 3 Símbolos
    { lousa: 1, cartas: [K('R', 'a', 2), K('R', 'b', 2), K('R', 'c', 2), K('R', 'd', 2)] },
    { lousa: 1, cartas: [K('B', 'b', 3), K('G', 'b', 4), K('Y', 'b', 5)], sinal: '×' },
    { go: [0, 8], mesa: [E, E, E, E, K('R', 'd', 1), E, K('B', 'b', 3), K('G', 'b', 4), E], mao: [K('Y', 'b', 5)] }, // 60 × 2 = 120
    { ler: 1, para: 1 },
    { ler: 1 }, // a carta de cima desceu
  ],
  [ // 4 Números
    { lousa: 1, cartas: [K('R', 'a', 4), K('Y', 'c', 4), K('G', 'd', 4)], sinal: '=' },
    { go: [0, 8], mesa: base(K('R', 'a', 4), K('Y', 'c', 4), E), mao: [K('G', 'd', 4)] }, // 24 × 2 = 48
    { ler: 1, para: 1 },
    { lousa: 1, cartas: [K('R', 'a', 2), K('Y', 'b', 5), K('G', 'c', 8)], sinal: '≠' },
    { go: [0, 8], mesa: base(K('R', 'a', 2), K('Y', 'b', 5), E), mao: [K('G', 'c', 8)] }, // 45 × 4 = 180
    { ler: 1, para: 1 },
  ],
  [ // 5 Formas
    { lousa: 1, formas: 1 },
    { go: [0, 8], mesa: [E, E, E, E, K('R', 'd', 3), E, K('R', 'a', 2), K('R', 'b', 4), E], mao: [K('R', 'c', 5)] }, // T: 11 × 3 (de cima) × 3 = 99
    { ler: 1, para: 1 },
    { lousa: 1, x: 1 },
  ],
  [ // 6 Cartas de ação
    { lousa: 1, cartas: [skip, p2, wild, clear] },
    { go: [0, 3], mao: [skip] },
    { ler: 1 },
    { go: [0, 4], mao: [p2] },
    { ler: 1 },
    { go: [0, 8], mesa: base(K('R', 'a', 5), K('R', 'b', 2), E), mao: [wild] },
    { ler: 1, para: 1 },
    { go: [0, 7], mesa: base(E, K('B', 'd', 6), E), mao: [clear] },
    { ler: 1 },
    { lousa: 1, x: 1, cartas: [K('R', 'a', 5, 'ouro'), K('Y', 'b', 3, 'vidro'), { a: 'pedra' }] },
  ],
  [ // 7 Mascate, Tostões e os outros termos
    { lousa: 1, x: 1, tampas: ['chao', 'torre', 'centro', 'molde'] },
    { lousa: 1, x: 1, tampas: ['diag', 'centro'] }, // a ordem: (11 + 30) × 2 = 82
    { lousa: 1, x: 1 },
    { lousa: 1, x: 1 },
    { lousa: 1, x: 1 },
  ],
  [ // 8 A Feira
    { lousa: 1, x: 1 },
    { lousa: 1, x: 1 },
    { lousa: 1, x: 1 },
  ],
];

const passos = c => CAPITULOS[c].map((s, n) => ({ ...s, cap: c, k: `tut.${c}.${n}` }));
// cap = um capítulo (aba Aprender); sem cap = todos (1ª vez), com a lousa de despedida no fim
export const roteiro = cap => (cap === undefined
  ? [...CAPITULOS.flatMap((_, c) => passos(c)), { lousa: 1, cap: CAPITULOS.length - 1, k: 'tut.fim' }]
  : passos(cap));
