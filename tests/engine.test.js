import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, undo, isOver, findShapes, scoreShape } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';
import { TEACHING, modById } from '../src/content/mods.js';

const C = (c, s, n) => ({ c, s, n });

// bot simples: joga a 1ª jogada válida que achar; serve para gerar partidas completas
function botGame(seed, maxSteps = 500) {
  const run = createRun(seed);
  for (let k = 0; k < maxSteps && !isOver(run); k++) {
    if (run.phase === 'shop') {
      const o = run.offer.findIndex((_, i) => apply(run, { t: 'buy', o: i }));
      if (o < 0) apply(run, { t: 'next' });
      continue;
    }
    let done = false;
    for (let h = 0; h < run.hand.length && !done; h++)
      for (let i = 0; i < run.board.length && !done; i++)
        done = !!apply(run, { t: 'place', h, i, wc: 'R' });
    if (!done && !apply(run, { t: 'end' })) apply(run, { t: 'discard', h: 0 });
  }
  return run;
}

describe('engine', () => {
  it('mesma seed gera a mesma partida', () => {
    expect(createRun('ABC').hand).toEqual(createRun('ABC').hand);
    expect(createRun('ABC').hand).not.toEqual(createRun('XYZ').hand);
  });

  it('acha linha de 3 da mesma cor e pontua soma × Mono', () => {
    const B = [null, null, null, null, null, null, C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4)];
    const [sh] = findShapes(B, 3);
    expect(sh.k).toBe('Linha de 3');
    const r = scoreShape(B, 3, sh, 0, []);
    expect(r.chips).toBe(11); // 5 +2 +4
    expect(r.mult).toBe(3);   // Mono
    expect(r.pts).toBe(33);
  });

  it('steps descrevem a conta e batem com os totais', () => {
    const B = [null, null, null, null, null, null, C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4)];
    const [sh] = findShapes(B, 3), r = scoreShape(B, 3, sh, 0, []);
    expect(r.steps).toEqual(['5', '+2', '+4']);
    expect(r.steps.reduce((a, s) => a + +s, 0)).toBe(r.chips);
    expect(Math.round(r.chips * r.mult)).toBe(r.pts);
  });

  it('símbolo igual multiplica e mods alteram a conta', () => {
    const B = [null, null, null, null, null, null, C('R', 'b', 3), C('G', 'b', 4), C('Y', 'b', 5)];
    const [sh] = findShapes(B, 3);
    expect(scoreShape(B, 3, sh, 0, []).chips).toBe(60);       // 3 ×4 ×5
    expect(scoreShape(B, 3, sh, 0, ['sym']).chips).toBe(90);  // 3 ×5 ×6
  });

  describe('forma exige o mesmo atributo em todas as cartas', () => {
    const E = null, ks = (B, n = 3) => findShapes(B, n).map(sh => sh.k);
    it('cadeia mista não forma', () => {
      expect(ks([E, E, E, E, E, E, C('R', 'a', 5), C('R', 'b', 2), C('B', 'c', 2)])).toEqual([]);
    });
    it('linhas de mesma cor, símbolo ou número formam', () => {
      expect(ks([E, E, E, E, E, E, C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3)])).toEqual(['Linha de 3']);
      expect(ks([E, E, E, E, E, E, C('R', 'a', 1), C('G', 'a', 2), C('B', 'a', 3)])).toEqual(['Linha de 3']);
      expect(ks([E, E, E, E, E, E, C('R', 'a', 4), C('G', 'b', 4), C('B', 'c', 4)])).toEqual(['Linha de 3']);
    });
    it('trecho maior vence a sobreposição e o limite é 5', () => {
      const row = (...cs) => [...Array(16 - cs.length).fill(null), ...cs];
      expect(ks(row(C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3), C('R', 'd', 4)), 4)).toEqual(['Linha de 4']);
      const B5 = Array(25).fill(null);
      for (let i = 0; i < 5; i++) B5[20 + i] = C('R', 'abcda'[i], i + 1);
      expect(ks(B5, 5)).toEqual(['Linha de 5']);
    });
    it('Quadrado e Z: só com atributo comum', () => {
      const sq = (a, b, c, d) => [E, E, E, E, a, b, E, d, c];
      expect(ks(sq(C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3), C('R', 'd', 4)))).toContain('Quadrado');
      expect(ks(sq(C('R', 'a', 1), C('R', 'a', 2), C('B', 'a', 3), C('B', 'b', 3)))).not.toContain('Quadrado');
      const z = (a, b, c, d) => [a, b, E, E, c, d, E, E, E];
      expect(ks(z(C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3), C('R', 'd', 4)))).toContain('Z');
      expect(ks(z(C('R', 'a', 1), C('R', 'b', 2), C('B', 'b', 3), C('B', 'c', 3)))).not.toContain('Z');
    });
    it('T: a carta de cima precisa ter o atributo comum', () => {
      const row = [C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3)];
      expect(ks([E, E, E, E, C('G', 'd', 2), E, ...row])).toEqual(['Linha de 3']); // só liga ao meio por número
      expect(ks([E, E, E, E, C('R', 'd', 9), E, ...row])).toEqual(['T']);
    });
  });

  it('ação inválida não muda nada nem entra no log', () => {
    const run = createRun('S1');
    apply(run, { t: 'place', h: 0, i: 0, wc: 'R' });
    const snap = JSON.stringify(run);
    expect(apply(run, { t: 'place', h: 0, i: 0, wc: 'R' })).toBeNull(); // casa ocupada (ou carta Limpar sem alvo)
    expect(apply(run, { t: 'buy', o: 0 })).toBeNull();
    expect(JSON.stringify(run)).toBe(snap);
  });

  it('replay de seed + ações reproduz a mesma pontuação (base do ranking)', () => {
    for (const seed of ['A', 'B', 'C', 'D', 'E']) {
      const run = botGame(seed);
      expect(isOver(run)).toBe(true);
      const again = replay(seed, run.actions);
      expect(again.score).toBe(run.score);
      expect(again.phase).toBe(run.phase);
    }
  });

  it('replay rejeita ação forjada', () => {
    expect(() => replay('A', [{ t: 'buy', o: 0 }])).toThrow();
  });

  it('a partida sobrevive a JSON (salvar/continuar)', () => {
    const run = createRun('SAVE');
    apply(run, { t: 'place', h: 0, i: 6, wc: 'R' });
    const loaded = JSON.parse(JSON.stringify(run));
    apply(run, { t: 'end' });
    apply(loaded, { t: 'end' });
    expect(loaded).toEqual(run);
  });

  it('a partida tem 8 fases', () => {
    expect(R.TARGETS.length).toBe(8);
    expect(createRun('ABC').target).toBe(R.TARGETS[0]);
  });
});

import { defeatTip } from '../src/engine/index.js';
describe('defeatTip', () => {
  const base = { target: 100, score: 60, moves: 0, board: Array(9).fill(null), disc: 0, coins: 0, mods: [], best: 5 };
  it('diz quantos pontos faltaram e escolhe a dica pelo estado', () => {
    expect(defeatTip(base).miss).toBe(40);
    expect(defeatTip({ ...base, moves: 2, board: Array(9).fill({}) }).tip).toMatch(/encheu/);
    expect(defeatTip({ ...base, disc: 2 }).tip).toMatch(/2 descartes/);
    expect(defeatTip({ ...base, coins: 4 }).tip).toMatch(/nenhuma Trapaça/);
    expect(defeatTip({ ...base, best: 3 }).tip).toMatch(/3 cartas/);
    expect(defeatTip(base).tip).toMatch(/cascata/i);
  });
});

describe('1ª loja didática', () => {
  it('sempre oferece um mod de Posição ou Cascata', () => {
    for (let k = 0; k < 40; k++) {
      const run = createRun('T' + k);
      run.score = run.target; // meta batida: o fim da jogada abre a loja
      run.placed = 1;
      apply(run, { t: 'end' });
      expect(run.phase).toBe('shop');
      expect(run.offer.length).toBe(R.SHOP_OFFERS + 1); // + o Molde
      expect(run.offer.some(o => o.id && TEACHING.includes(modById(o.id).arch))).toBe(true);
    }
  });
});

describe('undo', () => {
  const withCard = pred => { for (let k = 0; ; k++) { const s = createRun('U' + k); const h = s.hand.findIndex(pred); if (h >= 0) return [s, h]; } };
  it('restaura tabuleiro, mão e sorteios (inclusive +2)', () => {
    for (const pred of [c => c.a === 'p2', c => !c.a, c => c.a === 'skip']) {
      const [s, h] = withCard(pred), snap = JSON.stringify(s);
      apply(s, { t: 'place', h, i: 4 });
      expect(JSON.stringify(s)).not.toBe(snap);
      expect(JSON.stringify(undo(s))).toBe(snap);
    }
  });
  it('recusa depois que a jogada terminou', () => {
    const s = createRun('END1');
    apply(s, { t: 'place', h: 0, i: 0 });
    apply(s, { t: 'end' });
    expect(undo(s)).toBeNull();
    const [t, h] = withCard(c => !c.a);
    apply(t, { t: 'place', h, i: 0 });
    apply(t, { t: 'place', h: t.hand.findIndex(c => !c.a), i: 1 }); // a 2ª carta não fecha a jogada
    expect(undo(t).placed).toBe(1);
    apply(t, { t: 'end' });
    expect(undo(t)).toBeNull();
  });
  it('só o carimbo termina a jogada, e a 3ª carta não entra', () => {
    const s = createRun('CAR'), moves = s.moves;
    s.hand = [C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3), { c: 'R', a: 'skip' }];
    apply(s, { t: 'place', h: 0, i: 6 });
    expect(apply(s, { t: 'place', h: 0, i: 7 }).resolved).toBeUndefined();
    expect([s.moves, s.placed, s.turn]).toEqual([moves, 2, [6, 7]]);
    expect(apply(s, { t: 'place', h: 0, i: 8 })).toBeNull();
    expect(apply(s, { t: 'place', h: 1, i: 0 })).toBeTruthy(); // Pular não conta
    expect(apply(s, { t: 'end' }).resolved).toBe(true);
    expect([s.moves, s.placed, s.turn]).toEqual([moves - 1, 0, []]);
  });
  it('sem carta da jogada para tirar do campo (só Limpar), passa sozinha', () => {
    const X = { c: 'W', a: 'clear' }, s = createRun('LIM'), moves = s.moves;
    s.hand = [X, X];
    s.board[0] = C('R', 'a', 1);
    s.board[1] = C('G', 'b', 2);
    expect(apply(s, { t: 'place', h: 0, i: 0 }).resolved).toBeUndefined();
    expect(apply(s, { t: 'place', h: 0, i: 1 }).resolved).toBe(true);
    expect(s.moves).toBe(moves - 1);
    const p = createRun('LIM2'); // Limpar em cima da própria carta da jogada
    p.hand = [C('R', 'a', 1), X];
    apply(p, { t: 'place', h: 0, i: 0 });
    expect(apply(p, { t: 'place', h: 0, i: 0 }).resolved).toBe(true);
  });
  it('descartar com a jogada aberta e o tabuleiro cheio não faz perder: ainda dá para carimbar', () => {
    const s = createRun('CHEIO');
    s.hand = [C('R', 'a', 1), C('G', 'b', 2), C('B', 'c', 3)];
    s.board = [...Array(8).fill({ x: 1 }), null];
    s.disc = 1;
    s.deck.push(C('Y', 'd', 4));
    apply(s, { t: 'place', h: 0, i: 8 });
    apply(s, { t: 'discard', h: 0 });
    expect(s.phase).toBe('play');
  });
  it('devolve à mão qualquer carta da jogada, com o resto igual', () => {
    const num = c => !c.a;
    const [a] = (() => { for (let k = 0; ; k++) { const s = createRun('T' + k); if (s.hand.filter(num).length >= 4) return [s]; } })();
    const hs = a.hand.flatMap((c, h) => (num(c) ? [h] : []));
    // x antes de y na mão, e y antes de x: os dois jeitos de o índice andar; com um descarte depois
    for (const [x, y] of [[hs[0], hs[2]], [hs[2], hs[0]]]) {
      const s = createRun(a.seed), b = createRun(a.seed);
      apply(s, { t: 'place', h: x, i: 4 });
      apply(s, { t: 'place', h: y > x ? y - 1 : y, i: 5 });
      apply(s, { t: 'discard', h: 2 });
      apply(b, { t: 'place', h: y, i: 5 });
      const u = undo(s, 4);
      expect(u.board).toEqual(b.board);
      expect(u.placed).toBe(1);
      const ord = cs => cs.map(c => JSON.stringify(c)).sort();
      expect(ord(u.hand)).toEqual(ord([...s.hand, a.hand[x]]));
      expect(replay(u.seed, u.actions)).toEqual(u);
      expect(undo(s, 0)).toBeNull(); // casa sem carta desta jogada
    }
  });
  it('Comprar só volta se nada veio depois dele', () => {
    const [s, h] = withCard(c => c.a === 'p2');
    apply(s, { t: 'place', h, i: 4 });
    expect(undo(s, 4).board[4]).toBeNull();
    apply(s, { t: 'place', h: s.hand.findIndex(c => !c.a), i: 5 });
    expect(undo(s, 4)).toBeNull();
    expect(undo(s, 5).board[5]).toBeNull();
  });
  it('recusa Pular logo após encerrar, descarte, run.dev e fase fora de play', () => {
    const [s, h] = withCard(c => c.a === 'skip');
    apply(s, { t: 'place', h: 0, i: 0 });
    apply(s, { t: 'end' });
    const h2 = s.hand.findIndex(c => c.a === 'skip');
    if (h2 >= 0) { apply(s, { t: 'place', h: h2, i: 1 }); expect(undo(s)).not.toBeNull(); }
    const d = createRun('DEV1');
    apply(d, { t: 'place', h: 0, i: 0 });
    apply(d, { t: 'discard', h: 0 });
    expect(undo(d)).toBeNull();
    const e = createRun('DEV2');
    apply(e, { t: 'place', h: 0, i: 0 });
    e.dev = true;
    expect(undo(e)).toBeNull();
  });
});
