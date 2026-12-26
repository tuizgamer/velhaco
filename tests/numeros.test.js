import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, openShop } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';
import * as NUM from '../src/meta/numeros.js';

const C = (c, s, n, e) => (e ? { c, s, n, e } : { c, s, n });
const bottom = (a, b, c) => [null, null, null, null, null, null, a, b, c];
const R3 = (e) => bottom(C('R', 'a', 5, e), C('R', 'b', 2), C('R', 'c', 4));
const finish = endTurn;

describe('contadores do engine (run.st)', () => {
  it('começam zerados', () => {
    expect(createRun('ST').st).toEqual({ sh: {}, cards: 0, disc: 0, big: 0, casc: 0, gold: 0, glass: 0, moldes: 0, rr: 0, trades: 0, stops: 0, evs: 0, mb: {}, mono: 0, rb: 0, zc: 0, maxc: 0 });
  });
  it('forma, cascata, maior jogada e T$ da Dourada', () => {
    const r = createRun('ST1');
    r.board = R3('ouro');
    const s0 = r.score;
    finish(r);
    expect(r.st.sh).toEqual({ 'Linha de 3': 1 });
    expect(r.st.casc).toBe(1);
    expect(r.st.gold).toBe(1);
    expect(r.st.big).toBe(r.score - s0);
    expect(r.st.big).toBeGreaterThan(0);
  });
  it('cartas jogadas e descartes contam; replay devolve os mesmos contadores', () => {
    const r = createRun('ST2');
    let discards = 0, places = 0;
    for (let k = 0; k < 40 && r.phase === 'play'; k++) {
      if (k % 5 === 4 && apply(r, { t: 'discard', h: 0 })) { discards++; continue; }
      const h = r.hand.findIndex(c => !c.a), i = r.board.findIndex(c => !c);
      if (h < 0 || i < 0) { if (!apply(r, { t: 'discard', h: 0 })) break; discards++; continue; }
      if (apply(r, { t: 'place', h, i })) places++;
    }
    expect(r.st.cards).toBe(places);
    expect(r.st.disc).toBe(discards);
    expect(places).toBeGreaterThan(0);
    const again = replay(r.seed, r.actions, {});
    expect(again.st).toEqual(r.st);
    expect(again).toEqual(r);
  });
  it('Mascate: Molde, Trapaça comprada/vendida e rerrolagem', () => {
    const r = createRun('ST3');
    openShop(r);
    r.coins = 99;
    expect(apply(r, { t: 'reroll' })).toBeTruthy();
    expect(r.st.rr).toBe(1);
    const mo = r.offer.findIndex(o => o.molde), mi = r.offer.findIndex(o => o.id);
    expect(apply(r, { t: 'buy', o: mi })).toBeTruthy();
    expect(r.st.trades).toBe(1);
    expect(r.st.mb[r.mods[0].id]).toBe(1);
    expect(apply(r, { t: 'sell', m: 0 })).toBeTruthy();
    expect(r.st.trades).toBe(2);
    r.bought = 0; // nova visita
    expect(apply(r, { t: 'buy', o: mo })).toBeTruthy();
    expect(r.st.moldes).toBe(1);
  });
  it('mapa: paradas e escolhas de evento', () => {
    const r = createRun('ST4', { map: true });
    r.score = r.target;
    endTurn(r);
    expect(r.phase).toBe('map');
    expect(apply(r, { t: 'go', no: 0 })).toBeTruthy();
    expect(r.st.stops).toBe(1);
    if (r.phase === 'event') { apply(r, { t: 'ev', o: -1 }); expect(r.st.evs).toBe(0); }
  });
});

const run = (o = {}) => ({ seed: 'X', deckId: 'inicial', boss: null, score: 500, best: 4, blind: 2, coins: 7, mods: [{ id: 'plus' }], st: { sh: { 'Linha de 3': 2, T: 1 }, cards: 10, disc: 2, big: 120, casc: 3, gold: 4, glass: 1, moldes: 1, rr: 2, trades: 3, stops: 1, evs: 1, mb: { plus: 1, sym: 2 } }, ...o });

describe('record', () => {
  it('vitória normal soma tudo', () => {
    const s = NUM.record(NUM.fresh(), run(), 'win', { ms: 60000, day: '2026-12-06' });
    expect(s.g).toMatchObject({ won: 1, streak: 1, best: 1, n: 1, ms: 60000, days: 1, last: '2026-12-06' });
    expect(s.rec).toEqual({ score: 500, play: 120, form: 4, casc: 3 });
    expect(s.sh['Linha de 3']).toBe(2);
    expect(s).toMatchObject({ cards: 10, disc: 2, gold: 4, glass: 1, moldes: 1, trades: 3, rr: 2, stops: 1, evs: 1 });
    expect(s.decks.inicial).toMatchObject({ p: 1, w: 1 });
    expect(s.mods.plus).toEqual({ b: 1, w: 1 });
    expect(s.mods.sym).toEqual({ b: 2, w: 0 });
    expect(s.seen.shape).toEqual(['Linha de 3', 'T']);
  });
  it('derrota quebra a sequência e registra a fase; abandono não é derrota', () => {
    let s = NUM.fresh();
    s = NUM.record(s, run(), 'win', { day: '2026-12-06' });
    s = NUM.record(s, run(), 'win', { day: '2026-12-06' });
    expect(s.g.streak).toBe(2);
    s = NUM.record(s, run({ blind: 4 }), 'loss', { day: '2026-12-07' });
    expect(s.g).toMatchObject({ lost: 1, streak: 0, best: 2, days: 2 });
    expect(s.lossAt[4]).toBe(1);
    s = NUM.record(s, run(), 'abandon', {});
    expect(s.g).toMatchObject({ aband: 1, lost: 1, won: 2 });
  });
  it('Desafio só conta nos números da Velha; tutorial e DEV não contam; entrada não é alterada', () => {
    const s0 = NUM.fresh(), before = JSON.stringify(s0);
    const s = NUM.record(s0, run({ boss: 'gelo' }), 'win', {});
    expect(JSON.stringify(s0)).toBe(before);
    expect(s.bosses.gelo).toEqual({ a: 1, w: 1, h: 1, d: ['inicial'] });
    expect(s.g).toMatchObject({ won: 0, streak: 0 });
    expect(s.decks.inicial.p).toBe(0);
    expect(NUM.start(s0, run({ boss: 'gelo' }))).toBe(s0);
    expect(NUM.record(s0, run({ tutorial: true }), 'win', {})).toBe(s0);
    expect(NUM.record(s0, run({ dev: true }), 'win', {})).toBe(s0);
    expect(NUM.record(s0, run(), 'qualquer', {})).toBe(s0);
    expect(NUM.start(s0, run()).g.started).toBe(1);
  });
  it('capítulos das Velhas: contam vitória e baralho, vêm do progresso antigo e não somem ao apagar', () => {
    let s = NUM.clamp({ v: 1, bosses: { gelo: { a: 4, w: 3 }, reta: { a: 1, w: 1, h: 'x', d: ['caos', '__proto__', 'caos'] } } });
    expect(s.bosses.gelo).toEqual({ a: 4, w: 3, h: 3, d: [] });
    expect(s.bosses.reta).toEqual({ a: 1, w: 1, h: 1, d: ['caos'] });
    for (const deckId of ['inicial', 'inicial', 'caos']) s = NUM.record(s, run({ boss: 'gelo', deckId }), 'win', {});
    s = NUM.record(s, run({ boss: 'gelo', deckId: 'fauna' }), 'loss', {});
    s = NUM.clamp(JSON.parse(JSON.stringify(NUM.apagar(s))));
    expect(s.bosses.gelo).toEqual({ a: 0, w: 0, h: 6, d: ['inicial', 'caos'] });
  });
  it('duração tem teto e data inválida é ignorada (só dia UTC)', () => {
    const s = NUM.record(NUM.fresh(), run(), 'loss', { ms: 1e15, day: '2026-12-06T10:11:12Z' });
    expect(s.g.ms).toBe(6 * 3600e3);
    expect(s.g.last).toBe('');
    expect(s.g.days).toBe(0);
    expect(JSON.stringify(s)).not.toMatch(/\d{2}:\d{2}/);
  });
  it('run com valores estranhos (boss/deck "__proto__") não polui nada', () => {
    NUM.record(NUM.fresh(), run({ boss: '__proto__', deckId: '__proto__' }), 'win', {});
    NUM.record(NUM.fresh(), run({ deckId: '__proto__' }), 'win', {});
    expect({}.a).toBeUndefined();
  });
  it('coin soma só positivos inteiros de tipos conhecidos', () => {
    let s = NUM.coin(NUM.fresh(), 'armIn', 5);
    s = NUM.coin(s, 'armOut', 3);
    s = NUM.coin(s, 'run', 2);
    expect(s.coins).toEqual({ run: 2, armIn: 5, armOut: 3 });
    expect(NUM.coin(s, 'armIn', -1)).toBe(s);
    expect(NUM.coin(s, 'x', 1)).toBe(s);
    for (const k of ['toString', '__proto__', 'constructor']) expect(NUM.coin(s, k, 1)).toBe(s);
    expect(NUM.coin(s, 'armIn', 1.5)).toBe(s);
  });
});

describe('see', () => {
  it('registra uma vez, ignora desconhecidos e devolve o mesmo objeto sem mudança', () => {
    const s = NUM.see(NUM.fresh(), 'card', 'ouro');
    expect(s.seen.card).toEqual(['ouro']);
    expect(NUM.see(s, 'card', 'ouro')).toBe(s);
    expect(NUM.see(s, 'card', 'nada')).toBe(s);
    expect(NUM.see(s, 'xx', 'ouro')).toBe(s);
    expect(NUM.see(s, '__proto__', 'ouro')).toBe(s);
    expect(NUM.see(NUM.see(s, 'deck', 'mono'), 'boss', 'gelo').seen).toMatchObject({ deck: ['mono'], boss: ['gelo'] });
  });
});

describe('clamp (armazenamento adulterado ou corrompido)', () => {
  it('lixo vira estado novo; estado novo passa intacto', () => {
    for (const x of [null, undefined, 0, 'x', [], {}, { v: 2 }, true]) expect(NUM.clamp(x)).toEqual(NUM.fresh());
    expect(NUM.clamp(NUM.fresh())).toEqual(NUM.fresh());
    expect(NUM.clamp(JSON.parse(JSON.stringify(NUM.record(NUM.fresh(), run(), 'win', { day: '2026-12-06' }))))).toEqual(NUM.record(NUM.fresh(), run(), 'win', { day: '2026-12-06' }));
  });
  it('números inválidos, gigantes e tipos errados', () => {
    const o = NUM.clamp({ v: 1, g: { started: -5, won: '9', lost: 1.5, aband: null, streak: 1e99, ms: 1e99, last: '2020-01-01T10:00:00Z', days: {} }, rec: [], sh: { 'Linha de 3': NaN, T: 7, falsa: 9 }, cards: Infinity, lossAt: 'abc', coins: { run: -1, armIn: 3, extra: 1 }, decks: { inicial: { p: 2, w: 'x', lad: 99 }, falso: { p: 1 } }, inf: { mono: 5000 } });
    expect(o.g).toMatchObject({ started: 0, won: 0, lost: 0, aband: 0, streak: 1e9, last: '', days: 0 });
    expect(o.g.ms).toBeLessThanOrEqual(1e13);
    expect(o.sh).toEqual({ ...NUM.fresh().sh, T: 7 });
    expect(o.cards).toBe(0);
    expect(o.lossAt).toEqual(Array(R.TARGETS.length).fill(0));
    expect(o.coins).toEqual({ run: 0, armIn: 3, armOut: 0 });
    expect(o.decks.inicial).toEqual({ p: 2, w: 0, lad: 8 });
    expect(Object.keys(o.decks)).toEqual(Object.keys(NUM.fresh().decks));
    expect(o.inf.mono).toBe(999);
  });
  it('lossAt: tamanho fixo mesmo com array enorme', () => {
    const o = NUM.clamp({ v: 1, lossAt: Array(10000).fill(3) });
    expect(o.lossAt).toEqual(Array(R.TARGETS.length).fill(3));
  });
  it('seen: só ids conhecidos, sem repetição, com limite; tipos errados somem', () => {
    const o = NUM.clamp({ v: 1, seen: { card: ['R', 'R', '__proto__', 5, {}, 'ouro', ...Array(1000).fill('x')], shape: 'T', mod: null, boss: ['gelo', 'fantasma'], deck: { 0: 'mono' }, extra: ['x'] } });
    expect(o.seen).toEqual({ card: ['R', 'ouro'], shape: [], mod: [], boss: ['gelo'], deck: [] });
  });
  it('JSON com __proto__ não polui Object.prototype', () => {
    const o = NUM.clamp(JSON.parse('{"v":1,"__proto__":{"polluted":1},"g":{"__proto__":{"polluted":2}},"mods":{"__proto__":{"b":9}},"seen":{"__proto__":["R"]}}'));
    expect({}.polluted).toBeUndefined();
    expect(o).toEqual(NUM.fresh());
  });
  it('load/save usam o localStorage; JSON inválido vira estado novo', () => {
    const m = {};
    globalThis.localStorage = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
    try {
      expect(NUM.load()).toEqual(NUM.fresh());
      m[NUM.NUM_KEY] = '{lixo';
      expect(NUM.load()).toEqual(NUM.fresh());
      const s = NUM.see(NUM.fresh(), 'mod', 'plus');
      NUM.save(s);
      expect(NUM.load()).toEqual(s);
      NUM.clear();
      expect(m[NUM.NUM_KEY]).toBeUndefined();
    } finally { delete globalThis.localStorage; }
  });
});
