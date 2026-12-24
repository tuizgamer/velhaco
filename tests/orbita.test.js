import { describe, it, expect } from 'vitest';
import { findShapes, scoreShape, createRun, rulesOf } from '../src/engine/index.js';

const C = (c, s, n) => ({ c, s, n });
const E = null;
const row = (a, b, c) => [E, E, E, E, E, E, a, b, c];
const on = { orbita: 1 };
const ks = (B, r = on, n = 3) => findShapes(B, n, r).map(s => s.k);
const A = C('R', 'a', 2), P = C('R', 'b', 5), L = C('G', 'c', 8), K = C('B', 'd', 1);

describe('baralho Espaço: Alinhamento', () => {
  it('10 de cada astro, e cada Valor com os 4', () => {
    const r = createRun('E1', { deck: 'espaco', specials: [] }), nums = [...r.deck, ...r.hand].filter(c => c.s);
    for (const s of 'abcd') expect(nums.filter(c => c.s === s)).toHaveLength(10);
    for (let n = 0; n < 10; n++) expect(new Set(nums.filter(c => c.n === n).map(c => c.s)).size).toBe(4);
  });
  it('vale nos dois sentidos, em linha, coluna e diagonal; fora de ordem não', () => {
    expect(ks(row(A, P, L))).toContain('Alinhamento');
    expect(ks(row(L, P, A))).toContain('Alinhamento');
    expect(ks([A, E, E, P, E, E, L, E, E])).toContain('Alinhamento');
    expect(ks([A, E, E, E, P, E, E, E, L])).toContain('Alinhamento');
    expect(ks(row(P, A, L))).not.toContain('Alinhamento');
  });
  it('só com orbita; Coringa e ação não contam', () => {
    expect(ks(row(A, P, L), {})).not.toContain('Alinhamento');
    expect(ks(row(A, P, { c: 'G', a: 'wild' }))).not.toContain('Alinhamento');
    expect(ks(row(A, P, { c: 'G', s: 'c', a: 'skip' }))).not.toContain('Alinhamento');
  });
  it('toma o lugar da Linha de 3 nas mesmas casas, sem contar duas vezes', () => {
    expect(ks(row(A, P, C('R', 'c', 8)))).toEqual(['Alinhamento']);
  });
  it('dentro de uma Linha de 4 não duplica', () => {
    const B = Array(16).fill(E);
    [A, P, C('R', 'c', 8), C('R', 'd', 1)].forEach((c, i) => { B[i] = c; });
    expect(ks(B, on, 4)).toEqual(['Linha de 4']);
  });
  it('soma os Valores +30', () => {
    const B = row(A, C('Y', 'b', 5), C('B', 'c', 5)), sh = { k: 'Alinhamento', idx: [6, 7, 8] };
    expect(scoreShape(B, 3, sh, 0, [], on).chips).toBe(2 + 5 + 5 + 30);
  });
  it('no Contraste fica um Contraste só, e rende T$1 apenas com orbita', () => {
    const B = row(A, C('Y', 'b', 5), L);
    expect(ks(B)).toEqual(['Contraste']);
    const [sh] = findShapes(B, 3, on);
    expect(scoreShape(B, 3, sh, 0, [], on).coins).toBe(1);
    expect(scoreShape(B, 3, sh, 0, [], {}).coins).toBe(0);
    expect(ks([...row(A, P, L).slice(0, 6), K, K, K])).not.toContain('Alinhamento');
  });
  it('o T só toma o lugar do Alinhamento se não valer menos', () => {
    const mesa = n => [E, E, E, E, C('R', 'd', n), E, C('R', 'a', 2), C('R', 'b', 4), C('R', 'c', 5)];
    const run = createRun('E2', { deck: 'espaco' }), r = rulesOf(run);
    expect(ks(mesa(2), r)).toEqual(['Alinhamento']); // 11 × 2 = 22 contra 11 + 30 = 41
    expect(ks(mesa(9), r)).toEqual(['T']); // 99 contra 41
  });
});
