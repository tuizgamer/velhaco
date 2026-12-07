import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, sellValue } from '../src/engine/index.js';
import { MODS, priceOf } from '../src/content/mods.js';
import * as R from '../src/content/rules.js';

// leva a partida até o Mascate depois de bater a meta da fase atual
function toShop(seed, { coins = 0, left = 0 } = {}) {
  const run = createRun(seed);
  run.coins = coins;
  run.moves = left + 1; // endTurn gasta 1
  run.score = run.target;
  run.placed = 1;
  apply(run, { t: 'end' });
  expect(run.phase).toBe('shop');
  return run;
}
const mod = id => MODS.find(m => m.id === id);

describe('Mascate: compra, preço e rerrolar', () => {
  it('só 1 compra por visita; as outras ofertas travam e a próxima visita libera', () => {
    const run = toShop('M1', { coins: 100 });
    expect(apply(run, { t: 'buy', o: 0 })).toBeTruthy();
    expect(run.bought).toBe(1);
    expect(apply(run, { t: 'buy', o: 1 })).toBeNull();
    expect(apply(run, { t: 'reroll' })).toBeNull();
    apply(run, { t: 'next' });
    expect(run.bought).toBe(0);
  });

  it('inflação: round(base × (1 + 0,2 × (fase − 1))) nas fases 1, 4 e 8', () => {
    const t = { comum: [4, 6, 10], incomum: [6, 10, 14], raro: [9, 14, 22] };
    for (const [r, [p1, p4, p8]] of Object.entries(t)) {
      const m = { base: R.RARITY_BASE[r] };
      expect([priceOf(m, 1), priceOf(m, 4), priceOf(m, 8)]).toEqual([p1, p4, p8]);
    }
  });

  it('a oferta guarda o preço da fase', () => {
    const run = toShop('M2');
    run.offer.filter(o => o.id).forEach(o => expect(o.price).toBe(priceOf(mod(o.id), 1)));
  });

  it('rerrolar custa T$1, +T$1 a cada vez, e volta a T$1 na próxima visita', () => {
    const run = toShop('M3', { coins: 20 });
    const c0 = run.coins;
    expect(apply(run, { t: 'reroll' })).toBeTruthy(); // -1
    expect(apply(run, { t: 'reroll' })).toBeTruthy(); // -2
    expect(apply(run, { t: 'reroll' })).toBeTruthy(); // -3
    expect(run.coins).toBe(c0 - 6);
    expect(run.rerolls).toBe(3);
    apply(run, { t: 'next' });
    run.score = run.target; run.placed = 1; run.moves = 1;
    apply(run, { t: 'end' });
    expect(run.rerolls).toBe(0);
    const c1 = run.coins;
    apply(run, { t: 'reroll' });
    expect(run.coins).toBe(c1 - 1);
  });

  it('rerrolar sem Tostões é recusado', () => {
    const run = toShop('M4');
    run.coins = 0;
    expect(apply(run, { t: 'reroll' })).toBeNull();
  });
});

describe('Mascate: ganhos, juros e venda', () => {
  it('recompensa = T$4 + jogadas que sobraram + juros (T$1 por T$5, máx T$3)', () => {
    for (const [held, interest] of [[0, 0], [4, 0], [5, 1], [14, 2], [15, 3], [99, 3]]) {
      const run = toShop('J' + held, { coins: held, left: 2 });
      expect(run.gains).toEqual({ base: 4, moves: 2, interest });
      expect(run.coins).toBe(held + 4 + 2 + interest);
      expect(run.gain).toBe(4 + 2 + interest);
    }
  });

  it('pular a compra não dá bônus', () => {
    const run = toShop('J9', { coins: 10 });
    const c = run.coins;
    apply(run, { t: 'next' });
    expect(run.coins).toBe(c);
  });

  it('vender devolve metade do preço pago, arredondado para baixo, só no Mascate', () => {
    const run = toShop('V1', { coins: 100 });
    apply(run, { t: 'buy', o: 0 });
    const paid = run.mods[0].paid, c = run.coins;
    expect(apply(run, { t: 'sell', m: 1 })).toBeNull();
    expect(apply(run, { t: 'sell', m: 0 })).toBeTruthy();
    expect(run.coins).toBe(c + Math.floor(paid / 2));
    expect(run.mods).toEqual([]);
    run.mods.push({ id: 'diag', paid: 7 });
    apply(run, { t: 'next' });
    expect(apply(run, { t: 'sell', m: 0 })).toBeNull(); // fora do Mascate
  });

  it('Mapa 4×4 não pode ser vendido', () => {
    const run = toShop('V2');
    run.mods.push({ id: 'big', paid: 12 });
    expect(apply(run, { t: 'sell', m: 0 })).toBeNull();
  });

  it('replay com rerrolar e vender reproduz a mesma partida', () => {
    // joga de verdade (sem mexer no estado) até o 1º Mascate
    let seed, run;
    for (const sd of ['RP', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M']) {
      seed = sd;
      run = createRun(seed);
      for (let k = 0; k < 300 && run.phase === 'play'; k++) {
        let done = false;
        for (let h = 0; h < run.hand.length && !done; h++)
          for (let i = 0; i < run.board.length && !done; i++) done = !!apply(run, { t: 'place', h, i, wc: 'R' });
        if (!done && !apply(run, { t: 'end' })) apply(run, { t: 'discard', h: 0 });
      }
      if (run.phase === 'shop') break;
    }
    expect(run.phase).toBe('shop');
    run.coins = 60; // atalho de teste: o replay abaixo parte do mesmo log, então refazemos o mesmo atalho
    const log = run.actions.slice();
    apply(run, { t: 'reroll' });
    apply(run, { t: 'reroll' });
    apply(run, { t: 'buy', o: 2 });
    apply(run, { t: 'sell', m: 0 });
    apply(run, { t: 'next' });
    const again = createRun(seed);
    log.forEach(a => apply(again, a));
    again.coins = 60;
    run.actions.slice(log.length).forEach(a => expect(apply(again, a)).toBeTruthy());
    expect(again.coins).toBe(run.coins);
    expect(again.mods).toEqual(run.mods);
    expect(again.offer).toEqual(run.offer);
    expect(again.rng).toBe(run.rng);
  });

  it('replay puro de ações rejeita rerrolar e vender fora do Mascate', () => {
    expect(() => replay('X', [{ t: 'reroll' }])).toThrow();
    expect(() => replay('X', [{ t: 'sell', m: 0 }])).toThrow();
  });
});

describe('sellValue', () => {
  it('metade do preço pago; tudo com o reembolso', () => {
    expect(sellValue({ mods: [] }, { paid: 7 })).toBe(3);
    expect(sellValue({ mods: [{ id: 'reembolso' }] }, { paid: 7 })).toBe(7);
  });
});
