import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, openShop, findShapes, scoreShape } from '../src/engine/index.js';
import { MODS, FINISHES, priceOf } from '../src/content/mods.js';
import * as R from '../src/content/rules.js';

const C = (c, s, n) => ({ c, s, n });
const E = null;
// linha horizontal de 3 na última fileira do 3×3
const row = (a, b, c) => [E, E, E, E, E, E, a, b, c];
const score = (B, mods, lvl = 0) => { const [sh] = findShapes(B, 3); return scoreShape(B, 3, sh, lvl, mods); };
const shopRun = seed => { const r = createRun(seed); r.phase = 'play'; r.score = r.target; r.moves = 1; endTurn(r); return r; };

describe('catálogo', () => {
  it('tem ~20 Trapaças com id único e campos completos', () => {
    expect(MODS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(MODS.map(m => m.id)).size).toBe(MODS.length);
    for (const m of MODS) {
      expect(R.RARITIES).toContain(m.rarity);
      expect(m.base).toBe(R.RARITY_BASE[m.rarity]);
      expect(m.name && m.desc && m.arch && m.icon).toBeTruthy();
    }
    expect(MODS.filter(m => m.arch === 'Cascata').length).toBeGreaterThanOrEqual(2);
  });
});

describe('raridade e espaços', () => {
  it('pesos 70/25/5 nas fases 1–3 e 60/30/10 da fase 4', () => {
    for (const [blind, w] of [[0, [70, 25, 5]], [3, [60, 30, 10]]]) {
      const run = createRun('RARIDADE'), n = { comum: 0, incomum: 0, raro: 0 };
      run.blind = blind;
      const N = 4000;
      for (let k = 0; k < N; k++) {
        openShop(run);
        run.offer.filter(o => o.id).forEach(o => n[MODS.find(m => m.id === o.id).rarity]++);
      }
      const t = N * R.SHOP_OFFERS;
      [n.comum, n.incomum, n.raro].forEach((c, i) => expect(Math.abs((100 * c) / t - w[i])).toBeLessThan(4));
    }
  });

  it('a mesma seed dá a mesma vitrine', () => {
    expect(shopRun('Q').offer).toEqual(shopRun('Q').offer);
  });

  it('máximo de 5 Trapaças: com 5, comprar exige vender antes', () => {
    const run = shopRun('SLOTS');
    run.coins = 999;
    run.mods = ['plus', 'sym', 'diag', 'vert', 'tee'].map(id => ({ id, paid: 4 }));
    expect(apply(run, { t: 'buy', o: 0 })).toBeNull();
    apply(run, { t: 'sell', m: 0 });
    expect(apply(run, { t: 'buy', o: 0 })).toBeTruthy();
    expect(run.mods.length).toBe(5);
  });
});

describe('efeitos das Trapaças novas', () => {
  const lin = (a, b, c) => row(C('R', 'a', a), C('R', 'b', b), C('R', 'c', c)); // mesma Família (+)
  it('arco (Arlequim): +2 de Xis por Família diferente', () => {
    const B = row(C('R', 'a', 3), C('R', 'a', 4), C('G', 'a', 5)); // 2 Famílias, mesmo Tipo
    expect(score(B, []).mult).toBe(2); // Complementar
    expect(score(B, ['arco']).mult).toBe(6);
  });
  it('mono (Clã fechado): Xis ×2 só em forma de uma Família', () => {
    expect(score(lin(1, 2, 3), []).mult).toBe(3);
    expect(score(lin(1, 2, 3), ['mono']).mult).toBe(6);
    const B = row(C('R', 'a', 3), C('G', 'a', 4), C('G', 'a', 5));
    expect(score(B, ['mono']).mult).toBe(score(B, []).mult);
  });
  it('zero (Zero à esquerda): Valor 0 multiplica por ×2', () => {
    const B = row(C('R', 'a', 3), C('G', 'a', 0), C('Y', 'a', 2));
    expect(score(B, []).chips).toBe(3 * 1 * 2);
    expect(score(B, ['zero']).chips).toBe(3 * 2 * 2);
  });
  it('eco (Bis): o primeiro × vale duas vezes', () => {
    const B = row(C('R', 'a', 3), C('G', 'a', 4), C('Y', 'a', 5));
    expect(score(B, []).chips).toBe(60);
    expect(score(B, ['eco']).chips).toBe(3 * 4 * 4 * 5);
  });
  it('igual (Cartas marcadas): cada = soma +5 a mais, também no Numerólogo', () => {
    const B = row(C('R', 'a', 3), C('G', 'b', 3), C('Y', 'c', 3));
    expect(score(B, []).chips).toBe(3 + 10 + 10);
    expect(score(B, ['igual']).chips).toBe(3 + 15 + 15);
    expect(scoreShape(B, 3, findShapes(B, 3)[0], 0, ['igual'], { eq: 15 }).chips).toBe(3 + 20 + 20);
  });
  it('trio (Gêmeos): carta sem Valor não conta como igual', () => {
    const acao = a => ({ c: 'R', a });
    expect(score([acao('skip'), E, E, E, acao('p2'), E, E, E, acao('wild')], ['diag', 'trio']).chips).toBe(30);
    expect(score(row(C('R', 'a', 0), acao('p2'), C('R', 'b', 0)), ['trio']).ag).toEqual([]);
  });
  it('trio (Gêmeos): todos os Valores iguais, Bolas ×3', () => {
    const B = row(C('R', 'a', 3), C('G', 'b', 3), C('Y', 'c', 3));
    expect(score(B, ['trio']).chips).toBe(score(B, []).chips * 3);
    expect(score(lin(1, 2, 3), ['trio']).chips).toBe(score(lin(1, 2, 3), []).chips);
  });
  it('centro (Rei do meio): forma pelo centro, Bolas ×2', () => {
    const mid = [E, E, E, C('R', 'a', 2), C('R', 'b', 3), C('R', 'c', 4), E, E, E];
    expect(score(mid, ['centro']).chips).toBe(score(mid, []).chips * 2);
    expect(score(lin(2, 3, 4), ['centro']).chips).toBe(score(lin(2, 3, 4), []).chips); // fileira de baixo: sem centro
  });
  it('casc (Efeito dominó): +1 de Xis por nível de cascata', () => {
    expect(score(lin(1, 2, 3), ['casc'], 2).mult).toBe(score(lin(1, 2, 3), [], 2).mult + 2);
    expect(score(lin(1, 2, 3), ['casc'], 0).mult).toBe(3);
  });
  it('repete (Reprise): da cascata 3 em diante pontua duas vezes', () => {
    const base = score(lin(1, 2, 3), [], 2).pts;
    expect(score(lin(1, 2, 3), ['repete'], 2).pts).toBe(base * 2);
    expect(score(lin(1, 2, 3), ['repete'], 1).pts).toBe(score(lin(1, 2, 3), [], 1).pts);
  });
  it('a ordem de compra conta: ×2 depois de +30 difere de +30 depois de ×2', () => {
    // diagonal R5-R2-R3 (casas 0,4,8)
    const B = [C('R', 'a', 5), E, E, E, C('R', 'b', 2), E, E, E, C('R', 'c', 3)];
    const a = score(B, ['diag', 'centro']).chips, b = score(B, ['centro', 'diag']).chips;
    expect(a).toBe((10 + 30) * 2);
    expect(b).toBe(10 * 2 + 30);
  });
  it('cofre (Cofrinho): T$1 por nível de cascata', () => {
    const play = mods => {
      const run = createRun('COFRE');
      run.mods = mods.map(id => ({ id, paid: 6 }));
      run.target = 1e6;
      // a diagonal azul some; as 2 vermelhas do alto descem 1 e formam linha com a da direita: cascata de nível 1
      run.board = [C('R', 'a', 1), C('R', 'b', 3), C('B', 'c', 6), E, C('B', 'b', 5), C('R', 'c', 2), C('B', 'a', 4), E, E];
      const c0 = run.coins, res = endTurn(run);
      expect(res.frames.filter(f => f.shapes).length).toBe(2);
      return run.coins - c0;
    };
    expect(play([])).toBe(0);
    expect(play(['cofre'])).toBe(1);
  });
  it('bolso e agiota: jogadas que sobraram e teto de juros', () => {
    const mk = mods => { const r = createRun('ECO'); r.mods = mods.map(id => ({ id, paid: 4 })); r.coins = 40; r.score = r.target; r.moves = 7; endTurn(r); return r.gains; };
    expect(mk([])).toEqual({ base: 4, moves: 3, interest: 3 });
    expect(mk(['bolso'])).toEqual({ base: 4, moves: 6, interest: 3, bolso: 3 });
    expect(mk(['agio'])).toEqual({ base: 4, moves: 3, interest: 5, agio: 2 });
  });
  it('reembolso (Troca de mãos): vender devolve o preço cheio', () => {
    const run = shopRun('REE');
    run.mods = [{ id: 'reembolso', paid: 9 }, { id: 'plus', paid: 7 }];
    const c = run.coins;
    apply(run, { t: 'sell', m: 1 });
    expect(run.coins).toBe(c + 7);
  });
});

describe('Acabamentos (Brilho, Holo, Prisma)', () => {
  const B = row(C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4)); // O 11 × Xis 3 (Mono)
  const fin = (fin, id = 'diag') => [{ id, paid: 4, fin }];
  it('Brilho: +30 Bolas por forma; Holo: +5 Xis; Prisma: Xis ×1,5', () => {
    expect(score(B, fin('base'))).toMatchObject({ chips: 11, mult: 3, pts: 33 });
    expect(score(B, fin('brilho'))).toMatchObject({ chips: 41, mult: 3, pts: 123 });
    expect(score(B, fin('holo'))).toMatchObject({ chips: 11, mult: 8, pts: 88 });
    expect(score(B, fin('prisma'))).toMatchObject({ chips: 11, mult: 4.5, pts: 50 });
  });
  it('os passos da conta mostram o acabamento', () => {
    expect(score(B, fin('brilho')).steps).toContain('Brilho +30');
    expect(score(B, fin('holo')).steps).toContain('Holo X+5');
    expect(score(B, fin('prisma')).steps).toContain('Prisma X×1,5');
    expect(score(B, fin('base')).steps).toEqual(['5', '+2', '+4']);
  });
  it('cada Trapaça com acabamento conta, na ordem de compra (Holo antes de Prisma ≠ depois)', () => {
    const a = score(B, [{ id: 'x', fin: 'holo' }, { id: 'y', fin: 'prisma' }]).mult;
    const b = score(B, [{ id: 'y', fin: 'prisma' }, { id: 'x', fin: 'holo' }]).mult;
    expect([a, b]).toEqual([12, 9.5]); // (3+5)×1,5 e 3×1,5+5
  });
  it('preço = preço da fase + T$2 / T$3 / T$5', () => {
    expect(FINISHES.brilho.cost).toBe(2);
    expect(FINISHES.holo.cost).toBe(3);
    expect(FINISHES.prisma.cost).toBe(5);
    const run = createRun('FIN');
    run.coins = 0;
    const seen = new Set();
    for (let k = 0; k < 400; k++) {
      openShop(run);
      for (const o of run.offer.filter(o => o.id)) {
        seen.add(o.fin);
        expect(o.price).toBe(priceOf(MODS.find(m => m.id === o.id), 1) + FINISHES[o.fin].cost);
      }
    }
    expect([...seen].sort()).toEqual(['base', 'brilho', 'holo', 'prisma']);
  });
  it('comprar guarda o acabamento e o preço pago', () => {
    const run = shopRun('FIN2');
    run.coins = 999;
    run.offer[0].fin = 'holo';
    run.offer[0].price = 20;
    apply(run, { t: 'buy', o: 0 });
    expect(run.mods[0]).toEqual({ id: run.offer[0].id, paid: 20, fin: 'holo' });
  });
  it('chances: ~82% Base, 10% Brilho, 6% Holo, 2% Prisma', () => {
    const run = createRun('ODDS'), n = { base: 0, brilho: 0, holo: 0, prisma: 0 };
    for (let k = 0; k < 4000; k++) { openShop(run); run.offer.forEach(o => n[o.fin]++); }
    const t = 12000;
    for (const [f, p] of Object.entries(R.FINISH_ODDS)) expect(Math.abs((100 * n[f]) / t - p)).toBeLessThan(1.5);
  });
});

describe('o que agiu (ag e gains)', () => {
  const trio = () => row(C('R', 'circ', 5), C('R', 'circ', 5), C('R', 'circ', 5)); // Família, Tipo e Valor, Mono
  const ag = (B, mods, lvl = 0, rules) => { const [sh] = findShapes(B, 3); return scoreShape(B, 3, sh, lvl, mods, rules).ag; };
  it('cada op: soma o que acrescentou, × fica com o fator e T$ com as moedas', () => {
    expect(ag(trio(), ['plus'])).toEqual([{ i: 0, op: '+', n: 10 }]);
    expect(ag(trio(), ['sym', 'eco', 'chao', 'canto', 'mult'])).toEqual([
      { i: 0, op: '+', n: 2 }, { i: 1, op: '×', n: 6 }, { i: 2, op: '×', n: 2 }, { i: 3, op: 'T$', n: 2 }, { i: 4, op: '+', n: 1 },
    ]);
    expect(ag(trio(), ['igual'])).toEqual([{ i: 0, op: '+', n: 10 }]);
  });
  it('quem não agiu fica de fora', () => {
    expect(ag(trio(), ['vert', 'zero', 'casc', 'repete', 'torre', 'tee'])).toEqual([]);
  });
  it('Acabamento só conta se o efeito do id não agiu', () => {
    expect(ag(trio(), [{ id: 'vert', fin: 'brilho' }])).toMatchObject([{ i: 0, op: '+', n: 30 }]);
    expect(ag(trio(), [{ id: 'chao', fin: 'holo' }])).toEqual([{ i: 0, op: '×', n: 2 }]);
  });
  it('Contraste: posição não age, o multiplicador sim', () => {
    const B = row(C('R', 'circ', 1), C('B', 'quad', 2), C('G', 'tri', 3));
    expect(findShapes(B, 3)[0].k).toBe('Contraste');
    expect(ag(B, ['chao', 'canto', 'mult'])).toEqual([{ i: 2, op: '+', n: 1 }]);
  });
  it('cascata: casc, repete e cofre no quadro do nível', () => {
    const run = createRun('AG');
    run.mods = [{ id: 'casc' }, { id: 'repete' }, { id: 'cofre', fin: 'holo' }];
    run.target = 1e6;
    run.board = [C('R', 'a', 1), C('R', 'b', 3), C('B', 'c', 6), E, C('B', 'b', 5), C('R', 'c', 2), C('B', 'a', 4), E, E]; // o tabuleiro do cofre, acima
    const [n0, n1] = endTurn(run).frames.filter(f => f.ag).map(f => f.ag);
    expect(n0).toEqual([{ i: 2, op: '+', n: 5, f: 1 }]); // sem cascata, o cofre só tem o Acabamento
    expect(n1).toEqual([{ i: 0, op: '+', n: 1 }, { i: 2, op: 'T$', n: 1 }]);
    expect(ag(trio(), ['repete'], 2)).toEqual([{ i: 0, op: '×', n: 2 }]);
  });
  it('gains separa o que o Bolso e o Ágio renderam', () => {
    const ganha = mods => { const r = createRun('GANHO'); r.mods = mods.map(id => ({ id })); r.phase = 'play'; r.coins = 50; r.score = r.target; r.moves = 9; endTurn(r); return r; };
    const sem = ganha([]), com = ganha(['bolso', 'agio']);
    expect(sem.gains.bolso).toBeUndefined();
    expect(sem.gains.agio).toBeUndefined();
    expect(com.gains.bolso).toBe(com.gains.moves - sem.gains.moves);
    expect(com.gains.agio).toBe(com.gains.interest - sem.gains.interest);
    expect(com.gains.bolso).toBeGreaterThan(0);
    expect(com.gains.agio).toBeGreaterThan(0);
    expect(com.gain).toBe(sem.gain + com.gains.bolso + com.gains.agio);
  });
});
