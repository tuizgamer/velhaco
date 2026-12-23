import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, sellValue, openShop, scoreShape } from '../src/engine/index.js';
import { MODS, priceOf } from '../src/content/mods.js';
import * as R from '../src/content/rules.js';

// leva a partida até o Mascate depois de bater a meta da fase atual
function toShop(seed, { coins = 0, left = 0 } = {}) {
  const run = createRun(seed);
  run.coins = coins;
  run.moves = left * R.MOVES_PER_COIN + 1; // left = jogadas que sobram, em T$; endTurn gasta 1
  run.score = run.target;
  endTurn(run);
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
    run.score = run.target; run.moves = 1;
    endTurn(run);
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
        if (!done) apply(run, { t: 'discard', h: 0 });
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

  it('order troca duas Trapaças de lugar, muda a conta e recusa o que não existe (VEL-100)', () => {
    const run = createRun('O1');
    expect(apply(run, { t: 'order', a: 0, b: 1 })).toBeNull(); // fora do Mascate
    openShop(run);
    run.mods = [{ id: 'centro', paid: 4 }, { id: 'mv', paid: 3 }, { id: 'diag', paid: 2, fin: 'brilho' }];
    const B = [{ c: 'R', s: 'a', n: 5 }, null, null, null, { c: 'R', s: 'b', n: 2 }, null, null, null, { c: 'R', s: 'c', n: 4 }];
    const chips = mods => scoreShape(B, 3, { k: 'Linha', idx: [0, 4, 8] }, 0, mods).chips;
    expect(chips(run.mods.map(m => m.id))).toBe(52);
    for (const x of [{ a: 0, b: 0 }, { a: 0, b: 3 }, { a: -1, b: 0 }, { a: '0', b: 1 }, { a: 0.5, b: 1 }, { a: 0 }, { a: 'length', b: 0 }]) expect(apply(run, { t: 'order', ...x })).toBeNull();
    expect(apply(run, { t: 'order', a: 0, b: 2 })).toBeTruthy();
    expect(run.mods).toEqual([{ id: 'diag', paid: 2, fin: 'brilho' }, { id: 'mv', paid: 3 }, { id: 'centro', paid: 4 }]); // preço e acabamento vão junto
    expect(chips(run.mods.map(m => m.id))).toBe(82);
    expect(run.actions.at(-1)).toEqual({ t: 'order', a: 0, b: 2 });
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

describe('pontos que passam várias fases de uma vez', () => {
  const pula = (score, opts) => { const r = createRun('PULO', opts); r.score = score; r.moves = 1; endTurn(r); return r; };
  it('passa na hora, paga cada fase + T$5 e dá 1 rodada do Mascate por fase', () => {
    const r = pula(600); // metas 90, 270, 580
    expect([r.blind, r.phase, r.target]).toEqual([2, 'shop', 580]);
    expect(r.gains).toEqual({ base: 4, moves: 0, interest: 0, pulo: 2, bonus: 18 });
    expect(r.coins).toBe(22);
    expect(r.rounds).toBe(3);
    for (const falta of [2, 1]) { // compra 1 por rodada; `next` abre a próxima
      r.coins = 99;
      expect(apply(r, { t: 'buy', o: 0 })).toBeTruthy();
      expect(apply(r, { t: 'buy', o: 1 })).toBeNull();
      apply(r, { t: 'next' });
      expect([r.phase, r.rounds, r.bought]).toEqual(['shop', falta, 0]);
    }
    apply(r, { t: 'next' });
    expect([r.phase, r.blind, r.target]).toEqual(['play', 3, 1080]);
  });
  it('uma fase só: nada muda', () => {
    const r = pula(90);
    expect([r.blind, r.rounds, r.gains.pulo]).toEqual([0, 1, undefined]);
  });
  it('bater a meta da fase 8 vence a partida, com o bônus', () => {
    const r = pula(6700);
    expect([r.phase, r.blind, r.gains.pulo]).toEqual(['victory', 7, 7]);
    expect(r.coins).toBe(4 + 7 * 9);
  });
  it('no mapa: Mascate garantido e depois a escolha da próxima fase', () => {
    const r = pula(300, { map: true });
    expect([r.blind, r.phase, r.rounds, r.map.at]).toEqual([1, 'shop', 2, 1]);
    apply(r, { t: 'next' }); apply(r, { t: 'next' });
    expect([r.phase, r.map.step]).toEqual(['map', 'phase']);
    expect(apply(r, { t: 'go', no: 0 })).toBeTruthy();
    expect([r.phase, r.blind]).toEqual(['play', 2]);
  });
  it('na Feira sem fim o mapa cresce junto', () => {
    const r = pula(20000, { endless: true });
    expect(r.blind).toBeGreaterThan(7);
    expect(r.map.phases.length).toBeGreaterThan(r.blind + 1);
    expect(r.phase).toBe('shop');
  });
});
