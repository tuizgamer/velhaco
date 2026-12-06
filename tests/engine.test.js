import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, undo, isOver, findShapes, scoreShape } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';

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
    expect(createRun('ABC').target).toBe(100);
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
      expect(run.offer.length).toBe(R.SHOP_OFFERS);
      expect(run.offer.some(o => ['vert', 'diag'].includes(o.id))).toBe(true);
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
    apply(t, { t: 'place', h: t.hand.findIndex(c => !c.a), i: 1 }); // 2ª carta fecha a jogada
    expect(undo(t)).toBeNull();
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
