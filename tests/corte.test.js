import { describe, it, expect } from 'vitest';
import { trechos } from '../src/telas/corte.js';

describe('o giz do fim da fase', () => {
  it('risca a linha de uma vez, fecha o Quadrado, segue o Z e marca a carta do T', () => {
    expect(trechos({ k: 'Linha de 3', idx: [0, 1, 2] })).toEqual([[0, 2]]);
    expect(trechos({ k: 'Contraste', idx: [2, 4, 6] })).toEqual([[2, 6]]);
    expect(trechos({ k: 'Quadrado', idx: [0, 1, 4, 3] })).toEqual([[0, 1], [1, 4], [4, 3], [3, 0]]);
    expect(trechos({ k: 'Z', idx: [0, 1, 4, 5] })).toEqual([[0, 1], [1, 4], [4, 5]]);
    expect(trechos({ k: 'T', idx: [0, 1, 2], top: 4 })).toEqual([[0, 2], [1, 4]]);
  });
});
