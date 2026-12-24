import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, findShapes, scoreShape, links, rulesOf, bossOf, targetOf, ENGINE_VERSION } from '../src/engine/index.js';
import { descer } from '../src/engine/board.js';
import { BOSSES, VELHAS, bossById } from '../src/content/bosses.js';
import { DECKS, DECK_IDS } from '../src/content/decks.js';

const K = (c, s, n) => ({ c, s, n });
const X = { x: 1 };
const boardOf = (cells, n = 3) => { const b = Array(n * n).fill(null); Object.entries(cells).forEach(([i, c]) => (b[i] = c)); return b; };

describe('bloco fixo', () => {
  it('queda: 1 linha por casa que sumiu embaixo; quem não está acima fica parado', () => {
    // coluna 0: sumiu 1 casa; coluna 1: nada sumiu, então a carta solta fica onde está
    const b = boardOf({ 0: K('R', 'a', 1), 1: K('G', 'b', 2) });
    expect(descer(b, 3, [6, 8])).toEqual({ 3: 1 });
    expect([b[3].c, b[1].c]).toEqual(['R', 'G']);
    // 2 casas na mesma coluna: desce 2
    const q = boardOf({ 0: K('R', 'a', 1), 2: K('B', 'a', 1) });
    expect(descer(q, 3, [3, 4, 6, 7])).toEqual({ 6: 2 });
    expect([q[6].c, q[2].c]).toEqual(['R', 'B']);
    // a pilha desce junta, e cada carta conta só o que sumiu embaixo dela
    const p = boardOf({ 0: K('R', 'a', 1), 4: K('G', 'b', 2), 8: K('B', 'c', 3) }, 4);
    descer(p, 4, [12]);
    expect([p[0], p[4].c, p[8].c, p[12].c]).toEqual([null, 'R', 'G', 'B']);
    const m = boardOf({ 0: K('R', 'a', 1), 8: K('G', 'b', 2) }, 4);
    expect(descer(m, 4, [4, 12])).toEqual({ 8: 2, 12: 1 });
  });
  it('queda: o bloco fixo não cai e segura quem está acima', () => {
    const b = boardOf({ 0: K('R', 'a', 1), 8: X }, 4);
    expect(descer(b, 4, [12])).toEqual({});
    expect([b[0].c, b[8]]).toEqual(['R', X]);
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
  it('Dona Risca é a 7ª Velha, fora do sorteio (BOSSES)', () => {
    expect(VELHAS.map(b => b.id)).toEqual([...BOSSES.map(b => b.id), 'risca']);
    expect(bossById('risca').name).not.toMatch(/^boss\./);
    expect(BOSSES.some(b => b.id === 'risca')).toBe(false);
    for (let i = 0; i < 60; i++) {
      const m = createRun('N' + i, { map: true }).map, e = createRun('N' + i, { endless: true }).map;
      for (const mp of [m, e]) expect(mp.phases.flat().every(n => n.boss !== 'risca')).toBe(true);
    }
  });
  it('versão do engine', () => expect(ENGINE_VERSION).toBe('1.17.0'));
  it('gelo: 2 blocos em cada fase, o anterior some, determinístico', () => {
    const run = createRun('G1', { boss: 'gelo' });
    const ice = r => r.board.flatMap((c, i) => (c && c.x ? [i] : []));
    expect(ice(run)).toHaveLength(2);
    expect(ice(createRun('G1', { boss: 'gelo' }))).toEqual(ice(run));
    run.score = run.target;
    endTurn(run);
    expect(run.phase).toBe('shop');
    apply(run, { t: 'next' });
    expect(ice(run)).toHaveLength(2);
    expect(createRun('G1').board.some(c => c && c.x)).toBe(false);
  });
  it('gelo: menos blocos se não há espaço', () => {
    const run = createRun('G2', { boss: 'gelo' });
    run.score = run.target;
    endTurn(run);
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
  it('pressa: metade das jogadas', () => {
    expect(createRun('P1', { boss: 'pressa' }).moves).toBe(createRun('P1').moves / 2);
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
  it('desbotada: só sorteia cores que o baralho tem (VEL-124)', () => {
    for (const deck of DECK_IDS) {
      const cols = DECKS[deck].comp.cols, saiu = new Set(Array.from({ length: 60 }, (_, i) => createRun('C' + i, { boss: 'desbotada', deck }).dull));
      expect([...saiu].sort(), deck).toEqual([...cols].sort());
    }
  });
  it('replay com opts mantém a Velha', () => {
    const r0 = replay('R1', [], { boss: 'pressa' });
    expect(r0.boss).toBe('pressa');
    expect(replay('R1', []).boss).toBeNull();
    const g = createRun('R2', { boss: 'gelo' });
    const u = replay('R2', [{ t: 'discard', h: 0 }], { boss: 'gelo' });
    expect(u.boss).toBe(g.boss);
    expect(u.board.filter(c => c && c.x)).toHaveLength(2);
  });
});

describe('Dona Risca', () => {
  const ids = BOSSES.map(b => b.id);
  const avancar = r => { r.score = r.target; endTurn(r); if (r.phase === 'shop') apply(r, { t: 'next' }); };
  it('ordem: 8 fases, as 6 primeiras são todas as Velhas e a 7ª e a 8ª diferem', () => {
    for (let i = 0; i < 80; i++) {
      const o = createRun('O' + i, { boss: 'risca' }).ordem;
      expect(o).toHaveLength(8);
      expect(o.slice(0, 6).sort()).toEqual([...ids].sort());
      expect(ids).toContain(o[6]);
      expect(ids).toContain(o[7]);
      expect(o[6]).not.toBe(o[7]);
    }
  });
  it('ordem determinística pela semente, mas varia entre sementes', () => {
    const o = s => createRun(s, { boss: 'risca' }).ordem;
    expect(o('ABC')).toEqual(o('ABC'));
    expect(new Set(Array.from({ length: 20 }, (_, i) => o('V' + i).join())).size).toBeGreaterThan(1);
  });
  it('em cada fase vale a regra da Velha da ordem; o gelo some ao sair dela', () => {
    const r = createRun('EF1', { boss: 'risca' }), base = createRun('EF1').moves;
    for (let k = 0; k < 8; k++) {
      const v = r.ordem[k], gelo = r.board.filter(c => c && c.x && !c.a).length;
      expect(r.blind).toBe(k);
      expect(r.pboss).toBe(v);
      expect(bossOf(r)).toBe(v);
      expect(rulesOf(r).noDiag).toBe(v === 'reta');
      expect(rulesOf(r).eclipse).toBe(v === 'eclipse');
      expect(r.moves).toBe(v === 'pressa' ? base / 2 : base);
      expect(!!r.dull).toBe(v === 'desbotada');
      expect(gelo).toBe(v === 'gelo' ? 2 : 0);
      if (k < 7) avancar(r); else { r.score = r.target; endTurn(r); expect(r.phase).toBe('victory'); }
    }
  });
  it('pular várias fases de uma vez cai na regra da fase em que se joga', () => {
    const r = createRun('EF2', { boss: 'risca' });
    r.score = targetOf(r, 3);
    endTurn(r);
    expect(r.phase).toBe('shop');
    while (r.phase === 'shop') apply(r, { t: 'next' });
    expect(r.blind).toBe(4);
    expect(bossOf(r)).toBe(r.ordem[4]);
  });
  it('replay refaz a mesma partida; as outras partidas não têm ordem', () => {
    const a = [{ t: 'discard', h: 0 }], r = replay('RP1', a, { boss: 'risca' });
    expect(r.ordem).toEqual(createRun('RP1', { boss: 'risca' }).ordem);
    expect(replay('RP1', a, { boss: 'risca' })).toEqual(r);
    for (const o of [{}, { boss: 'gelo' }, { map: true }]) expect(createRun('RP1', o).ordem).toBeUndefined();
    expect(bossOf(createRun('RP1', { boss: 'gelo' }))).toBe('gelo');
  });
});
