import { describe, it, expect } from 'vitest';
import { findShapes, scoreShape, createRun, apply } from '../src/engine/index.js';

const C = (c, s, n) => ({ c, s, n });
const E = null;
const ctr = B => findShapes(B, 3).filter(s => s.k === 'Contraste');
const row = (a, b, c) => [E, E, E, E, E, E, a, b, c];
const R1 = C('R', 'a', 1), G2 = C('G', 'b', 2), B3 = C('B', 'c', 3);

describe('Contraste', () => {
  it('3 cartas tudo diferente em linha formam o Contraste', () => {
    expect(ctr(row(R1, G2, B3))).toEqual([{ k: 'Contraste', idx: [6, 7, 8] }]);
    expect(ctr([R1, E, E, E, G2, E, E, E, B3])).toHaveLength(1); // diagonal
    expect(ctr([R1, E, E, G2, E, E, B3, E, E])).toHaveLength(1); // vertical
  });
  it('qualquer atributo repetido anula', () => {
    expect(ctr(row(R1, C('R', 'b', 2), B3))).toHaveLength(0);
    expect(ctr(row(R1, C('G', 'a', 2), B3))).toHaveLength(0);
    expect(ctr(row(R1, G2, C('B', 'c', 1)))).toHaveLength(0);
  });
  it('Coringa, ação, Pedra e gelo não entram', () => {
    for (const x of [{ ...B3, a: 'wild' }, { c: 'B', a: 'p2' }, { a: 'pedra', x: 1 }, { x: 1 }])
      expect(ctr(row(R1, G2, x))).toHaveLength(0);
  });
  it('noDiag ignora diagonais mas não as retas', () => {
    const d = [R1, E, E, E, G2, E, E, E, B3];
    expect(findShapes(d, 3, { noDiag: true }).filter(s => s.k === 'Contraste')).toHaveLength(0);
    expect(findShapes(row(R1, G2, B3), 3, { noDiag: true }).filter(s => s.k === 'Contraste')).toHaveLength(1);
  });
  it('4×4: janelas na mesma direção não se sobrepõem', () => {
    const a = [C('R', 'a', 1), C('G', 'b', 2), C('B', 'c', 3), C('Y', 'd', 4)]; // 4 cartas tudo diferente
    const B = [...Array(12).fill(E), ...a];
    const f = findShapes(B, 4).filter(s => s.k === 'Contraste');
    expect(f.map(s => s.idx)).toEqual([[12, 13, 14]]); // [13,14,15] sobrepõe e fica de fora
  });
  it('pontua soma dos Valores + 30 Bolas, Xis 4 (+ cascata)', () => {
    const B = row(R1, G2, B3), [sh] = ctr(B);
    const r = scoreShape(B, 3, sh, 0, []);
    expect([r.chips, r.mult, r.pts]).toEqual([36, 4, 144]);
    expect(r.steps.join(' ')).toContain('≠ 36');
    expect(scoreShape(B, 3, sh, 2, []).mult).toBe(6);
    expect(scoreShape(B, 3, sh, 0, ['mult']).mult).toBe(5);
    expect(scoreShape(B, 3, sh, 0, ['vert']).chips).toBe(36); // mod de posição não vale
    expect(scoreShape(B, 3, sh, 0, [], { lv: { Linha: 3 } }).chips).toBe(36); // sem Molde
  });
  it('convive com uma linha comum nas mesmas casas', () => {
    // fileira de cima: Linha de Família; fileira de baixo: Contraste
    const B = [C('R', 'a', 5), C('R', 'b', 6), C('R', 'c', 7), E, E, E, R1, G2, B3];
    const ks = findShapes(B, 3).map(s => s.k).sort();
    expect(ks).toEqual(['Contraste', 'Linha de 3']);
    // linha 0 (Linha) e coluna 0 (Contraste) dividem a casa 0
    const D = [C('R', 'a', 1), C('R', 'b', 1), C('R', 'c', 1), G2, E, E, B3, E, E]; // linha 0 (Valor/Família iguais) + coluna 0 R1,G2,B3 Contraste
    const sh = findShapes(D, 3);
    expect(sh.map(s => s.k).sort()).toEqual(['Contraste', 'Linha de 3']);
    expect(new Set(sh.flatMap(s => s.idx)).size).toBe(5); // compartilham a casa 0
  });
  it('determinístico', () => {
    const B = row(R1, G2, B3);
    expect(findShapes(B, 3)).toEqual(findShapes(B, 3));
    const a = createRun('CTR'), b = createRun('CTR');
    expect(apply(a, { t: 'end' })).toEqual(apply(b, { t: 'end' }));
  });
});
