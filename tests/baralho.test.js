import { describe, it, expect } from 'vitest';
import { apply, cartasDaPartida, createRun } from '../src/engine/index.js';
import { DECK_IDS } from '../src/content/decks.js';
import { todasDe } from '../src/pecas/amostra.js';

// joga n cartas (casa livre, ou Limpar na ocupada); sem jogada, descarta. A meta alta segura a fase aberta
function jogar(run, n) {
  Object.assign(run, { target: 1e9, moves: 999 });
  for (let k = 0; k < n && run.phase === 'play'; k++) {
    const c = run.hand[0], i = run.board.findIndex(x => (c.a === 'clear' ? x : !x));
    if (k % 5 === 4 || i < 0) { run.disc = 1; apply(run, { t: 'discard', h: 0 }); } else apply(run, { t: 'place', h: 0, i, wc: 'R' });
  }
}

describe('cartasDaPartida', () => {
  it.each(DECK_IDS)('%s: o total não muda ao longo da partida, sem tocar no run', deck => {
    const run = createRun('ABC', { deck }), max = cartasDaPartida(run).length;
    expect(max).toBe(run.deck.length + run.hand.length);
    for (let v = 0; v < 8; v++) {
      jogar(run, 13);
      const antes = JSON.stringify(run), l = cartasDaPartida(run);
      expect(l.length).toBe(max);
      expect(l.filter(x => x.monte).length).toBe(run.deck.length);
      expect(JSON.stringify(run)).toBe(antes);
    }
  });
  it('a ordem não depende da posição no monte', () => {
    const run = createRun('ABC', {});
    jogar(run, 7);
    expect(cartasDaPartida({ ...run, deck: run.deck.toReversed(), usadas: run.usadas.toReversed() })).toEqual(cartasDaPartida(run));
  });
  it('gelo fica de fora; Coringa e Pedra no campo voltam como eram', () => {
    const run = createRun('ABC', {});
    Object.assign(run, { deck: [], usadas: [], hand: [], board: [{ x: 1 }, { x: 1, a: 'pedra' }, { c: 'G', a: 'wild' }, null, null, null, null, null, null] });
    expect(cartasDaPartida(run)).toEqual([{ c: { c: 'W', a: 'wild' }, monte: false }, { c: { a: 'pedra' }, monte: false }]);
  });
});

describe('todasDe (Ver de perto)', () => {
  it.each([['inicial', 26], ['mono', 14], ['num', 16], ['caos', 26], ['fauna', 51], ['espaco', 51], ['fe', 51]])('%s: %i desenhos, sem repetir', (id, n) => {
    const l = todasDe(id);
    expect(l.length).toBe(n);
    expect(new Set(l.map(c => `${c.c} ${c.s} ${c.n} ${c.a}`)).size).toBe(n);
  });
});
