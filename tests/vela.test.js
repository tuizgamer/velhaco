// Vela acesa (baralho Fé): a carta de luz fica no tabuleiro na 1ª vez que pontua e sai na 2ª.
import { describe, it, expect } from 'vitest';
import { apply, cartasDaPartida, createRun, endTurn } from '../src/engine/index.js';

const C = (c, s, n, e) => ({ c, s, n, ...(e && { e }) }), E = null;
const mesa = (board, deck = 'fe') => Object.assign(createRun('VELA', { deck, specials: [] }), { board, target: 1e9, moves: 99 });
const L = C('R', 'b', 7), fecha = r => endTurn(r, true).frames;

describe('baralho Fé: Vela acesa', () => {
  it('na 1ª vez a luz fica, apagada, e as outras saem; na 2ª, sai e volta acesa para o monte', () => {
    const r = mesa([E, E, E, E, E, E, C('R', 'a', 1), L, C('R', 'c', 4)]), f = fecha(r);
    expect(f[0].clr).toEqual([6, 8]);
    expect(r.board).toEqual([E, E, E, E, E, E, E, { ...L, u: 1 }, E]);
    expect(r.usadas).toEqual([C('R', 'a', 1), C('R', 'c', 4)]);
    r.board[6] = C('R', 'd', 2); r.board[8] = C('R', 'a', 5);
    expect(fecha(r)[0].clr).toEqual([6, 7, 8]);
    expect(r.board.every(x => !x)).toBe(true);
    expect(r.usadas).toContainEqual(L);
  });
  it('a vela cai quando sai quem está embaixo dela, e ninguém de cima passa por ela', () => {
    const r = mesa([E, E, E, C('B', 'a', 9), E, E, L, C('R', 'a', 1), C('R', 'c', 4)]);
    fecha(r);
    expect(r.board[3]).toEqual(C('B', 'a', 9));
    const q = mesa([C('R', 'b', 7), E, E, C('R', 'a', 1), E, E, C('R', 'c', 4), E, E]);
    expect(fecha(q)[1].caiu).toEqual({ 6: 2 });
    expect(q.board[6]).toEqual({ ...L, u: 1 });
  });
  it('três luzes em linha pontuam duas vezes seguidas, e a cascata acaba', () => {
    const r = mesa([E, E, E, E, E, E, C('R', 'b', 1), C('G', 'b', 2), C('B', 'b', 4)]), f = fecha(r);
    expect(f.filter(x => x.shapes).map(x => x.clr)).toEqual([[], [6, 7, 8]]);
    expect(r.board.every(x => !x)).toBe(true);
  });
  it('Limpar na vela apagada devolve a carta acesa, e o Ver baralho nunca mostra a marca', () => {
    const r = mesa([E, E, E, E, E, E, C('R', 'a', 1), L, C('R', 'c', 4)]);
    fecha(r);
    expect(cartasDaPartida(r).some(x => 'u' in x.c)).toBe(false);
    r.hand[0] = { c: 'W', a: 'clear' };
    apply(r, { t: 'place', h: 0, i: 7 });
    expect(r.usadas).toContainEqual(L);
  });
  it('só o Fé tem a regra, e as metas dele são 15% maiores', () => {
    for (const deck of ['inicial', 'mono', 'num', 'caos', 'fauna', 'espaco']) {
      const r = mesa([E, E, E, E, E, E, C('R', 'a', 1), L, C('R', 'c', 4)], deck);
      fecha(r);
      expect(r.board[7], deck).toBeNull();
    }
    expect(createRun('A', { deck: 'fe' }).target).toBe(Math.round(createRun('A', {}).target * 1.15));
  });
});
