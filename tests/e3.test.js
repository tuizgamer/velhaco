import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, findShapes, scoreShape, rulesOf, isFixed } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';

const C = (c, s, n, e) => (e ? { c, s, n, e } : { c, s, n });
const E = null;
const bottom = (a, b, c) => [E, E, E, E, E, E, a, b, c]; // linha horizontal na fileira de baixo do 3×3
const top = (a, b, c) => [a, b, c, E, E, E, E, E, E];
const sc = (B, mods = [], rules = {}, lvl = 0) => { const [sh] = findShapes(B, 3); return scoreShape(B, 3, sh, lvl, mods, rules); };
const toShop = seed => { const r = createRun(seed); r.score = r.target; endTurn(r); return r; };
const R3 = () => bottom(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4)); // 11 Bolas, Mono ×3

describe('Moldes', () => {
  it('a partida começa com todos os níveis em 0 e rulesOf os expõe', () => {
    const r = createRun('E3');
    expect(r.lv).toEqual({ Linha: 0, T: 0, Quadrado: 0, Z: 0 });
    expect(rulesOf(r).lv).toBe(r.lv);
  });

  it('cada nível soma Bolas e Xis da forma (Linha +10/+1, Quadrado +15/+1, Z +20/+2, T +15/+1)', () => {
    const base = sc(R3());
    expect([base.chips, base.mult]).toEqual([11, 3]);
    const r = sc(R3(), [], { lv: { Linha: 2 } });
    expect(r.chips).toBe(11 + 20);
    expect(r.mult).toBe(3 + 2);
    expect(r.pts).toBe((11 + 20) * 5);
    expect(r.text).toMatch(/Nv 2/); // nome da forma com o nível
    expect(r.steps.join(' ')).toMatch(/Molde Nv2/);
    expect(sc(R3(), [], { lv: { Quadrado: 3, Z: 3 } }).chips).toBe(11); // outro Molde não conta
    const sq = [C('R', 'a', 1), C('R', 'b', 1), E, C('R', 'c', 1), C('R', 'd', 1), E, E, E, E];
    const [qs] = findShapes(sq, 3);
    const q0 = scoreShape(sq, 3, qs, 0, []), q1 = scoreShape(sq, 3, qs, 0, [], { lv: { Quadrado: 1 } });
    expect([q1.chips - q0.chips, q1.mult - q0.mult]).toEqual([15, 1]);
    const z = [C('R', 'a', 1), C('R', 'b', 1), E, E, C('R', 'c', 1), C('R', 'd', 1), E, E, E];
    const zs = findShapes(z, 3).find(s => s.k === 'Z');
    const z0 = scoreShape(z, 3, zs, 0, []), z1 = scoreShape(z, 3, zs, 0, [], { lv: { Z: 1 } });
    expect([z1.chips - z0.chips, z1.mult - z0.mult]).toEqual([20, 2]);
  });

  it('o Molde é a 4ª oferta; comprar trava o resto e funciona com os espaços de Trapaça cheios', () => {
    const run = toShop('MOL1');
    expect(run.offer.length).toBe(R.SHOP_OFFERS + 1);
    const o = run.offer.length - 1, m = run.offer[o];
    expect(R.MOLDES).toContain(m.molde);
    expect(m.price).toBe(Math.round(R.MOLDE_BASE * (1 + R.PRICE_STEP * run.blind)));
    run.coins = 50;
    run.mods = Array.from({ length: R.MAX_MODS }, (_, k) => ({ id: 'plus' + k, paid: 1, fin: 'base' }));
    expect(apply(run, { t: 'buy', o: 0 })).toBeNull(); // Trapaça: sem espaço
    expect(apply(run, { t: 'buy', o })).toBeTruthy();
    expect(run.lv[m.molde]).toBe(1);
    expect(run.coins).toBe(50 - m.price);
    expect(run.bought).toBe(1);
    expect(run.mods.length).toBe(R.MAX_MODS);
    expect(apply(run, { t: 'buy', o: 0 })).toBeNull(); // travou
    expect(apply(run, { t: 'reroll' })).toBeNull();
  });

  it('a vitrine (com o Molde) é determinística e o rerrolar também sorteia o Molde', () => {
    expect(toShop('MOL2').offer).toEqual(toShop('MOL2').offer);
    const run = toShop('MOL3'), seen = new Set();
    run.coins = 999;
    for (let k = 0; k < 40; k++) { apply(run, { t: 'reroll' }); seen.add(run.offer[R.SHOP_OFFERS].molde); }
    expect(seen.size).toBeGreaterThan(1);
    const a = toShop('MOL4'), b = toShop('MOL4');
    a.coins = b.coins = 99;
    apply(a, { t: 'reroll' }); apply(b, { t: 'reroll' });
    expect(a.offer).toEqual(b.offer);
    expect(a.rng).toBe(b.rng);
  });
});

describe('cartas especiais', () => {
  it('o baralho tem exatamente 2 Douradas, 2 de Vidro e 1 Pedra', () => {
    const run = createRun('DECK');
    const all = [...run.deck, ...run.hand];
    expect(all.filter(c => c.e === 'ouro').length).toBe(2);
    expect(all.filter(c => c.e === 'vidro').length).toBe(2);
    expect(all.filter(c => c.a === 'pedra').length).toBe(1);
    expect(all.filter(c => c.e && !c.s).length).toBe(0); // só cartas numeradas
    expect(all.length).toBe(4 * (3 * R.SYMBOLS.length + 2) + 6 + 1);
  });

  it('Dourada: +T$1 por carta Dourada na forma, aplicado no resolve', () => {
    const B = bottom(C('R', 'a', 5, 'ouro'), C('R', 'b', 2, 'ouro'), C('R', 'c', 4));
    const r = sc(B);
    expect(r.coins).toBe(2);
    expect(r.steps.join(' ')).toMatch(/Dourada/);
    expect(r.pts).toBe(33); // não mexe na pontuação
    const run = createRun('OURO');
    run.board = bottom(C('R', 'a', 5, 'ouro'), C('R', 'b', 2), E);
    run.hand[0] = C('R', 'c', 4, 'ouro');
    const c0 = run.coins;
    apply(run, { t: 'place', h: 0, i: 8 });
    expect(run.coins).toBe(c0 + 2);
  });

  it('Vidro: Xis ×2 por carta; se quebrar, não dá o ×2', () => {
    const B = bottom(C('R', 'a', 5, 'vidro'), C('R', 'b', 2), C('R', 'c', 4));
    expect(sc(B).mult).toBe(6);
    const q = sc(B, [], { broken: new Set([6]) });
    expect(q.mult).toBe(3);
    expect(q.steps.join(' ')).toMatch(/quebrou/);
    const duo = bottom(C('R', 'a', 5, 'vidro'), C('R', 'b', 2, 'vidro'), C('R', 'c', 4));
    expect(sc(duo).mult).toBe(12);
    expect(sc(duo, [], { broken: new Set([7]) }).mult).toBe(6);
  });

  it('Vidro: o resolve sorteia a quebra com o RNG da partida (replay igual)', () => {
    const play = () => {
      const run = createRun('VIDRO');
      run.board = bottom(C('R', 'a', 5, 'vidro'), C('R', 'b', 2, 'vidro'), E);
      run.hand[0] = C('R', 'c', 4);
      apply(run, { t: 'place', h: 0, i: 8 });
      return run;
    };
    const a = play(), b = play();
    expect(a.score).toBe(b.score);
    expect([33, 66, 132]).toContain(a.score); // 11 Bolas × (3, 6 ou 12)
  });

  it('Pedra: vira bloco fixo, conta como carta da jogada, sobrevive a uma forma e o ✕ a remove', () => {
    const run = createRun('PEDRA');
    run.hand[0] = { a: 'pedra' };
    run.board = bottom(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4));
    run.board[6] = null; // abre espaço para a Pedra cair no lugar
    expect(apply(run, { t: 'place', h: 0, i: 6 })).toBeTruthy();
    expect(run.board[6]).toEqual({ x: 1, a: 'pedra' });
    expect(isFixed(run.board[6])).toBe(true);
    expect(run.moves).toBe(R.MOVES - 1);
    run.hand[0] = C('R', 'd', 1);
    run.board = [C('R', 'a', 1), C('R', 'b', 1), E, E, E, E, { x: 1, a: 'pedra' }, E, E];
    apply(run, { t: 'place', h: 0, i: 2 }); // fecha a linha de cima ao lado da Pedra
    expect(run.score).toBeGreaterThan(0);
    expect(run.board[6]).toEqual({ x: 1, a: 'pedra' });
    // ✕ remove
    const r2 = createRun('PEDRA2');
    r2.board[4] = { x: 1, a: 'pedra' };
    r2.hand[0] = { c: 'W', a: 'clear' };
    expect(apply(r2, { t: 'place', h: 0, i: 4 })).toBeTruthy();
    expect(r2.board[4]).toBeNull();
  });
});

describe('Trapaças de posição', () => {
  it('canto: +T$1 por carta da forma num canto', () => {
    const r = sc(R3(), ['canto']); // 6 e 8: 8 é canto (6 também): casas 6, 7, 8 → cantos 6 e 8
    expect(r.coins).toBe(2);
    expect(sc(bottom(...R3().slice(6)), []).coins).toBe(0);
    const mid = [E, E, E, C('R', 'a', 1), C('R', 'b', 1), C('R', 'c', 1), E, E, E];
    expect(sc(mid, ['canto']).coins).toBe(0);
  });
  it('chão: forma que toca a fileira de baixo → Bolas ×2; não vale fora dela', () => {
    expect(sc(R3(), ['chao']).chips).toBe(22);
    const pe = [E, E, C('R', 'a', 5), E, E, C('R', 'b', 2), E, E, C('R', 'c', 4)]; // em pé: só o pé toca
    expect(sc(pe, ['chao']).chips).toBe(22);
    const up = top(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4));
    expect(sc(up, ['chao']).chips).toBe(11);
  });
  it('torre: forma que toca a fileira de cima → +3 Xis', () => {
    const up = top(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4));
    expect(sc(up, ['torre']).mult).toBe(6);
    expect(sc(R3(), ['torre']).mult).toBe(3);
    const col = [C('R', 'a', 5), E, E, C('R', 'b', 2), E, E, C('R', 'c', 4), E, E];
    expect(sc(col, ['torre']).mult).toBe(6); // vertical que encosta no topo
  });
});
