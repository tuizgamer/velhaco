import { describe, it, expect } from 'vitest';
import { findShapes, scoreShape, createRun, rulesOf } from '../src/engine/index.js';

const C = (c, s, n) => ({ c, s, n }), E = null, on = { cadeia: 1 };
const fila = (...cs) => [E, E, E, E, E, E, ...cs], L3 = { k: 'Linha de 3', idx: [6, 7, 8] };
const come = (B, sh = L3, r = on) => scoreShape(B, 3, sh, 0, [], r).cadeia;
const a = (n, c = 'G') => C(c, 'a', n), b = (n, c = 'G') => C(c, 'b', n), c = (n, f = 'G') => C(f, 'c', n);

describe('baralho Fauna: Cadeia alimentar', () => {
  it('o carnívoro come o herbívoro menor: Valor da presa +30 Bolas', () => {
    const B = fila(b(8), a(3), c(1)), r = scoreShape(B, 3, L3, 0, [], on);
    expect(r.cadeia).toBe(33);
    expect(r.chips).toBe(scoreShape(B, 3, L3, 0, [], {}).chips + 33);
  });
  it('igual, maior, longe ou de outra dieta não é presa', () => {
    expect(come(fila(b(3), a(3), c(1)))).toBe(0);
    expect(come(fila(b(3), a(8), c(1)))).toBe(0);
    expect(come(fila(b(8), c(1), a(3)))).toBe(0);
    expect(come(fila(b(8), c(3), c(1)))).toBe(0);
  });
  it('duas presas somam os dois Valores, com um bônus só', () => expect(come(fila(a(2), b(8), a(5)))).toBe(37));
  it('uma presa entre dois carnívoros conta uma vez; a de Valor 0 vale o bônus', () => {
    expect(come(fila(b(8), a(2), b(5)))).toBe(32);
    expect(come(fila(b(8), a(0), c(1)))).toBe(30);
  });
  it('só dentro da forma, só com a regra, e ação não come nem é comida', () => {
    expect(come([E, E, E, a(1), a(1), a(1), b(8), c(3), c(1)])).toBe(0);
    expect(come(fila(b(8), a(3), c(1)), L3, {})).toBe(0);
    expect(come(fila({ c: 'G', a: 'skip', s: 'b', n: 9 }, a(3), c(1)))).toBe(0);
  });
  it('vale no Contraste e no T; na Velha Reta a diagonal não conta', () => {
    expect(come(fila(b(8, 'R'), a(3), c(1, 'B')), { k: 'Contraste', idx: [6, 7, 8] })).toBe(33);
    expect(come([E, E, E, E, b(9), E, c(1), a(4), c(2)], { k: 'T', idx: [6, 7, 8], top: 4 })).toBe(34);
    const Q = [E, E, E, b(9), c(1), E, c(2), a(4), E], sh = { k: 'Quadrado', idx: [3, 4, 7, 6] };
    expect(come(Q, sh)).toBe(34);
    expect(come(Q, sh, { ...on, noDiag: true })).toBe(0);
  });
  it('só a Fauna tem a regra, e a partida dela usa', () => {
    expect(rulesOf(createRun('A', { deck: 'fauna' })).cadeia).toBe(1);
    for (const deck of ['inicial', 'mono', 'num', 'caos', 'espaco']) expect(rulesOf(createRun('A', { deck })).cadeia, deck).toBeFalsy();
    const r = rulesOf(createRun('A', { deck: 'fauna' })), B = fila(b(8), a(3), c(1));
    expect(scoreShape(B, 3, findShapes(B, 3, r)[0], 0, [], r).cadeia).toBe(33);
  });
});
