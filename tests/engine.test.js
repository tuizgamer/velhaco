import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, isOver, findShapes, scoreShape } from '../src/engine/index.js';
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
    if (!done) apply(run, { t: 'discard', h: 0 });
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
    describe('T nas 4 direções', () => {
      const T = B => { const l = findShapes(B, 3); return l.map(s => [s.k, s.top]); };
      const linha = (casas, ...cs) => { const B = Array(9).fill(null); casas.forEach((i, k) => (B[i] = cs[k])); return B; };
      const r = [C('R', 'a', 1), C('R', 'b', 2), C('R', 'c', 3)], p = C('R', 'd', 9);
      it.each([['acima', [6, 7, 8, 4], 4], ['abaixo', [0, 1, 2, 4], 4], ['à esquerda', [2, 5, 8, 4], 4], ['à direita', [0, 3, 6, 4], 4]])('a carta %s do meio', (_, casas, top) =>
        expect(T(linha(casas, ...r, p))).toEqual([['T', top]]));
      it('a carta fora do meio e a linha na diagonal não fazem T', () => {
        expect(T(linha([0, 1, 2, 3], ...r, p)).some(s => s[0] === 'T')).toBe(false);
        expect(T(linha([0, 4, 8, 1], ...r, p)).some(s => s[0] === 'T')).toBe(false);
      });
      it('com os dois lados, vale a carta de maior Valor; no empate, a de cima', () => {
        const mesa = (a, b) => findShapes(linha([3, 4, 5, 1, 7], ...r, a, b), 3).find(s => s.idx[0] === 3).top;
        expect(mesa(C('R', 'd', 4), C('R', 'd', 8))).toBe(7);
        expect(mesa(C('R', 'd', 8), C('R', 'd', 8))).toBe(1);
      });
      it('serve qualquer coisa que as 4 cartas tenham em comum, não só a 1ª da linha', () =>
        expect(T(linha([6, 7, 8, 4], C('R', 'a', 1), C('R', 'a', 2), C('R', 'a', 3), C('B', 'a', 5)))).toEqual([['T', 4]]));
      it('em pé: 2 +3 +4 = 9, ×5 da carta ao lado, ×3 de Mono', () => {
        const B = linha([0, 3, 6, 4], C('R', 'a', 2), C('R', 'b', 3), C('R', 'c', 4), C('R', 'd', 5)), [sh] = findShapes(B, 3);
        expect(scoreShape(B, 3, sh, 0, [])).toMatchObject({ chips: 45, mult: 3, pts: 135 });
        expect(scoreShape(B, 3, sh, 0, ['vert']).chips).toBe(90); // o Prumo vale para o T em pé
      });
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
    apply(run, { t: 'discard', h: 0 });
    apply(loaded, { t: 'discard', h: 0 });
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
      endTurn(run);
      expect(run.phase).toBe('shop');
      expect(run.offer.length).toBe(R.SHOP_OFFERS + 1); // + o Molde
      expect(run.offer.some(o => o.id && TEACHING.includes(modById(o.id).arch))).toBe(true);
    }
  });
});

describe('cada carta é uma jogada', () => {
  it('gasta 1 jogada e completa a mão; Pular é de graça, mas pontua', () => {
    const s = createRun('CAR');
    expect(s.moves).toBe(12);
    s.hand = [C('R', 'a', 5), { c: 'R', a: 'skip' }, C('R', 'c', 4), C('G', 'b', 2), C('B', 'd', 3)];
    expect(apply(s, { t: 'place', h: 0, i: 6 }).resolved).toBe(true);
    expect([s.moves, s.hand.length]).toEqual([11, 5]);
    apply(s, { t: 'place', h: 1, i: 8 });
    expect([s.moves, s.hand.length]).toEqual([10, 5]);
    expect(apply(s, { t: 'place', h: 0, i: 7 }).frames.length).toBeGreaterThan(0);
    expect([s.moves, s.hand.length, s.score]).toEqual([10, 5, 27]); // caso de ouro 16
  });
  it('Limpar só limpa a casa: nada desce', () => {
    const s = createRun('LIM');
    s.hand[0] = { c: 'W', a: 'clear' };
    s.board = [null, null, null, C('R', 'a', 1), null, null, C('G', 'b', 2), null, null];
    apply(s, { t: 'place', h: 0, i: 6 });
    expect([s.board[3], s.board[6], s.moves]).toEqual([C('R', 'a', 1), null, 11]);
  });
  it('não existe mais encerrar nem desfazer', () => {
    const s = createRun('FIM');
    apply(s, { t: 'place', h: 0, i: 0, wc: 'R' });
    expect(apply(s, { t: 'end' })).toBeNull();
    expect(apply(s, { t: 'undo' })).toBeNull();
  });
});
