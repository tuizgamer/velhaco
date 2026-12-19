import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, undo, findShapes, scoreShape, links, rulesOf, cardsPerTurn, ENGINE_VERSION } from '../src/engine/index.js';
import { gravity } from '../src/engine/board.js';
import { BOSSES } from '../src/content/bosses.js';

const K = (c, s, n) => ({ c, s, n });
const X = { x: 1 };
const boardOf = (cells, n = 3) => { const b = Array(n * n).fill(null); Object.entries(cells).forEach(([i, c]) => (b[i] = c)); return b; };

describe('bloco fixo', () => {
  it('gravidade: não cai e cada trecho compacta sozinho', () => {
    // coluna 0 (3×3), de cima para baixo: A, bloco, vazio → A já repousa sobre o bloco; embaixo continua vazio
    const b = boardOf({ 0: K('R', 'a', 1), 3: X, 4: K('G', 'b', 2) });
    gravity(b, 3);
    expect(b[0].c).toBe('R');
    expect(b[3]).toBe(X);
    expect(b[6]).toBeNull();
    expect(b[4]).toBeNull(); // coluna 1 sem bloco: carta desce até o fim
    expect(b[7].c).toBe('G');
    // carta acima do bloco repousa nele
    const c = boardOf({ 0: K('R', 'a', 1), 6: X });
    gravity(c, 3);
    expect(c[3].c).toBe('R');
    expect(c[6]).toBe(X);
    // cartas acima e abaixo do bloco: abaixo desce, acima repousa
    const d = boardOf({ 0: K('R', 'a', 1), 3: X, 6: null });
    d[1] = K('Y', 'a', 1);
    gravity(d, 3);
    expect(d[6]).toBeNull();
  });
  it('não liga (undefined === undefined) e não forma formas', () => {
    expect(links(X, X)).toEqual({ c: false, s: false, n: false });
    expect(links(X, K('R', 'a', 1))).toEqual({ c: false, s: false, n: false });
    expect(findShapes(boardOf({ 0: X, 1: X, 2: X, 3: X, 4: X, 5: X, 6: X, 7: X, 8: X }), 3)).toEqual([]);
    const b = boardOf({ 0: K('R', 'a', 1), 1: X, 2: K('R', 'a', 1) });
    expect(findShapes(b, 3)).toEqual([]);
  });
  it('Limpar remove o bloco fixo', () => {
    const run = createRun('X1');
    run.board[4] = X;
    run.hand[0] = { c: 'W', a: 'clear' };
    expect(apply(run, { t: 'place', h: 0, i: 4 })).toBeTruthy();
    expect(run.board[4]).toBeNull();
    run.board[4] = X;
    expect(apply(run, { t: 'place', h: 0, i: 4 })).toBeNull(); // carta comum não vai em cima do bloco
  });
});

describe('Velhas', () => {
  it('lista com 6 Velhas com nome e regra', () => {
    expect(BOSSES.map(b => b.id)).toEqual(['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada']);
    BOSSES.forEach(b => { expect(b.name).not.toMatch(/^boss\./); expect(b.rule).not.toMatch(/^boss\./); });
  });
  it('versão do engine', () => expect(ENGINE_VERSION).toBe('1.11.0'));
  it('gelo: 2 blocos em cada fase, o anterior some, determinístico', () => {
    const run = createRun('G1', { boss: 'gelo' });
    const ice = r => r.board.flatMap((c, i) => (c && c.x ? [i] : []));
    expect(ice(run)).toHaveLength(2);
    expect(ice(createRun('G1', { boss: 'gelo' }))).toEqual(ice(run));
    run.score = run.target; run.placed = 1;
    apply(run, { t: 'end' });
    expect(run.phase).toBe('shop');
    apply(run, { t: 'next' });
    expect(ice(run)).toHaveLength(2);
    expect(createRun('G1').board.some(c => c && c.x)).toBe(false);
  });
  it('gelo: menos blocos se não há espaço', () => {
    const run = createRun('G2', { boss: 'gelo' });
    run.score = run.target; run.placed = 1;
    apply(run, { t: 'end' });
    run.board = run.board.map((c, i) => (i < 8 ? K('R', 'a', i) : null)); // 1 casa livre
    apply(run, { t: 'next' });
    expect(run.board.filter(c => c && c.x)).toHaveLength(1);
  });
  it('reta: diagonais não valem', () => {
    const b = boardOf({ 0: K('R', 'a', 1), 4: K('G', 'a', 2), 8: K('B', 'a', 3) });
    expect(findShapes(b, 3)).toHaveLength(1);
    expect(findShapes(b, 3, rulesOf({ boss: 'reta' }))).toHaveLength(0);
    const h = boardOf({ 0: K('R', 'a', 1), 1: K('G', 'a', 2), 2: K('B', 'a', 3) });
    expect(findShapes(h, 3, rulesOf({ boss: 'reta' }))).toHaveLength(1);
  });
  it('eclipse: ligação de Tipo não multiplica', () => {
    const b = boardOf({ 0: K('R', 'a', 2), 1: K('G', 'a', 3), 2: K('B', 'a', 4) });
    const [sh] = findShapes(b, 3);
    const normal = scoreShape(b, 3, sh, 0, []), ecl = scoreShape(b, 3, sh, 0, [], rulesOf({ boss: 'eclipse' }));
    expect(normal.chips).toBe(2 * 3 * 4);
    expect(ecl.chips).toBe(2);
    expect(ecl.steps.some(s => s.startsWith('×'))).toBe(false);
  });
  it('pressa: 1 carta por jogada', () => {
    const run = createRun('P1', { boss: 'pressa' });
    expect(cardsPerTurn(run)).toBe(1);
    const moves = run.moves;
    run.hand[0] = K('R', 'a', 1);
    run.hand[1] = K('R', 'b', 2);
    expect(apply(run, { t: 'place', h: 0, i: 0 }).resolved).toBeUndefined();
    expect(apply(run, { t: 'place', h: 0, i: 1 })).toBeNull(); // a 2ª carta não entra
    expect(apply(run, { t: 'end' }).resolved).toBe(true);
    expect(run.moves).toBe(moves - 1);
    expect(cardsPerTurn(createRun('P1'))).toBe(2);
  });
  it('ladra: descarte custa T$1, nunca abaixo de 0', () => {
    const run = createRun('L1', { boss: 'ladra' });
    run.coins = 1;
    expect(apply(run, { t: 'discard', h: 0 })).toBeTruthy();
    expect(run.coins).toBe(0);
    expect(apply(run, { t: 'discard', h: 0 })).toBeTruthy();
    expect(run.coins).toBe(0);
    const n = createRun('L1'); n.coins = 3;
    apply(n, { t: 'discard', h: 0 });
    expect(n.coins).toBe(3);
  });
  it('desbotada: sorteia uma cor por fase e ela não liga por Família', () => {
    const run = createRun('D1', { boss: 'desbotada' });
    expect(['R', 'Y', 'G', 'B']).toContain(run.dull);
    expect(createRun('D1', { boss: 'desbotada' }).dull).toBe(run.dull);
    const d = run.dull, o = ['R', 'Y', 'G', 'B'].find(c => c !== d);
    const b = boardOf({ 0: K(d, 'a', 1), 1: K(d, 'b', 2), 2: K(d, 'c', 3) });
    expect(findShapes(b, 3)).toHaveLength(1);
    expect(findShapes(b, 3, rulesOf(run))).toHaveLength(0);
    const b2 = boardOf({ 0: K(o, 'a', 1), 1: K(o, 'b', 2), 2: K(o, 'c', 3) });
    expect(findShapes(b2, 3, rulesOf(run))).toHaveLength(1);
    expect(links(K(d, 'a', 1), K(d, 'b', 2), d).c).toBe(false);
    expect(createRun('D1').dull).toBeNull();
  });
  it('replay com opts e undo mantêm a Velha', () => {
    const r0 = replay('R1', [], { boss: 'pressa' });
    expect(r0.boss).toBe('pressa');
    expect(replay('R1', []).boss).toBeNull();
    const g = createRun('R2', { boss: 'gelo' });
    const empty = g.board.findIndex(c => !c);
    expect(apply(g, { t: 'place', h: 0, i: empty })).toBeTruthy();
    const u = undo(g);
    expect(u).toBeTruthy();
    expect(u.boss).toBe('gelo');
    expect(u.board.filter(c => c && c.x)).toHaveLength(2);
  });
});
