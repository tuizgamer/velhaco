// Mesa vazia e mão só de Limpar: nunca trava a partida. E a folha de Regras só mostra o que o baralho faz.
import { describe, expect, it } from 'vitest';
import { apply, createRun, endTurn } from '../src/engine/index.js';
import { quadroRegras } from '../src/pecas/quadros.js';

const preso = disc => {
  const r = createRun('CAOS', { deck: 'caos', specials: [] });
  Object.assign(r, { disc, board: Array(9).fill(null), hand: Array.from({ length: 5 }, () => ({ a: 'clear' })) });
  return r;
};
describe('mão só de Limpar com a mesa vazia', () => {
  it('sem trocas, ganha 1 e a partida segue', () => {
    const r = preso(0);
    endTurn(r, true);
    expect([r.phase, r.disc]).toEqual(['play', 1]);
    expect(apply(r, { t: 'discard', h: 0 })).toBeTruthy();
    expect(r.phase).toBe('play');
  });
  it('gastou a última troca e veio outro Limpar: ganha mais 1', () => {
    const r = preso(1);
    r.deck = Array.from({ length: 9 }, () => ({ a: 'clear' }));
    apply(r, { t: 'discard', h: 0 });
    expect(r.disc).toBe(1);
  });
  it('com troca na mão, uma carta jogável ou algo na mesa, não ganha nada', () => {
    const a = preso(2), b = preso(0), c = preso(0);
    b.hand[0] = { c: 'R', s: 'circ', n: 3 };
    c.board[4] = { c: 'R', s: 'circ', n: 3 };
    [a, b, c].forEach(r => endTurn(r, true));
    expect([a.disc, b.disc, c.disc]).toEqual([2, 0, 0]);
  });
});
it('folha de Regras: sem o Contraste onde ele é impossível', () => {
  expect(quadroRegras({ eq: 10 })).toContain('Contraste');
  expect(quadroRegras({ eq: 10, contraste: false })).not.toContain('Contraste');
});
