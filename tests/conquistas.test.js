import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, openShop } from '../src/engine/index.js';
import { MODS } from '../src/content/mods.js';
import { ECO } from '../src/content/economy.js';
import { ACH, TIERS, EXCL } from '../src/content/conquistas.js';
import { MOD_LOCKS, MODS_LOCK } from '../src/content/desbloqueios.js';
import * as COL from '../src/meta/colecao.js';
import * as ARM from '../src/meta/armazem.js';
import * as CON from '../src/meta/conquistas.js';
import { t } from '../src/i18n.js';

const C = (c, s, n, e) => (e ? { c, s, n, e } : { c, s, n });
const finish = endTurn;
const st0 = () => ({ sh: {}, cards: 0, disc: 0, big: 0, casc: 0, gold: 0, glass: 0, moldes: 0, rr: 0, trades: 0, stops: 0, evs: 0, mb: {}, mono: 0, rb: 0, zc: 0, maxc: 0 });
const mk = (over = {}, st = {}) => ({ st: { ...st0(), ...st }, deckId: 'inicial', lad: 0, blind: 0, best: 0, endless: false, boss: null, phase: 'lost', ...over });
const ctx = (run, win = false, bosses = 0) => ({ run, win, bosses });

describe('contadores novos do engine', () => {
  it('Mono, Arco-íris (4 Famílias) e maior quantia de T$', () => {
    const r = createRun('CN1');
    r.board = [null, null, null, null, null, null, C('R', 'a', 5), C('R', 'b', 2), C('R', 'c', 4)];
    finish(r);
    expect(r.st.mono).toBe(1);
    const q = createRun('CN2');
    q.board = [null, null, null, C('R', 'a', 1), C('Y', 'a', 2), null, C('G', 'a', 3), C('B', 'a', 4), null];
    finish(q);
    expect(q.st.rb).toBe(1);
    expect(q.st.mono).toBe(0);
    const w = createRun('CN3');
    w.coins = 27;
    apply(w, { t: 'discard', h: 0 });
    expect(w.st.maxc).toBe(27);
    w.coins = 3;
    apply(w, { t: 'discard', h: 0 });
    expect(w.st.maxc).toBe(27);
  });
});

// [id, estado que vale, estado que não vale] para cada conquista com condição
const A = {
  linha4: [[mk({}, { sh: { 'Linha de 4': 1 } })], [mk({}, { sh: { 'Linha de 3': 9 } })]],
  contraste: [[mk({}, { sh: { Contraste: 1 } })], [mk()]],
  arco: [[mk({}, { rb: 1 })], [mk()]],
  zcasc: [[mk({}, { zc: 1 })], [mk()]],
  casc3: [[mk({}, { casc: 3 })], [mk({}, { casc: 2 })]],
  casc5: [[mk({}, { casc: 5 })], [mk({}, { casc: 4 })]],
  p1000: [[mk({}, { big: 1000 })], [mk({}, { big: 999 })]],
  p10000: [[mk({}, { big: 10000 })], [mk({}, { big: 9999 })]],
  win8: [[mk(), true], [mk(), false]],
  vmono: [[mk({ deckId: 'mono' }), true], [mk({ deckId: 'num' }), true]],
  vnum: [[mk({ deckId: 'num' }), true], [mk({ deckId: 'mono' }), true]],
  vcaos: [[mk({ deckId: 'caos' }), true], [mk({ deckId: 'caos' }), false]],
  semdesc: [[mk(), true], [mk({}, { disc: 1 }), true]],
  semtrap: [[mk(), true], [mk({}, { mb: { plus: 1 } }), true]],
  velhas3: [[mk(), false, 3], [mk(), false, 2]],
  velhas6: [[mk(), false, 6], [mk(), false, 5]],
  risca: [[mk({ boss: 'risca' }), true], [mk({ boss: 'risca' }), false]],
  lad4: [[mk({ lad: 4 }), true], [mk({ lad: 3 }), true]],
  lad8: [[mk({ lad: 8 }), true], [mk({ lad: 7 }), true]],
  inf12: [[mk({ endless: true, blind: 11 })], [mk({ endless: true, blind: 10 })]],
};

describe('conquistas: 21, degraus, condições', () => {
  it('são 21, com ids únicos, só 4 com verso exclusivo e T$ 5/10/20', () => {
    expect(ACH.length).toBe(21);
    expect(new Set(ACH.map(a => a.id)).size).toBe(21);
    expect(TIERS).toEqual({ comum: 5, media: 10, dificil: 20 });
    expect(Object.keys(EXCL).sort()).toEqual(['cume', 'luto', 'risco', 'roda']);
    expect(ACH.every(a => TIERS[a.tier])).toBe(true);
    for (const a of ACH) { expect(t(`ach.${a.id}.n`)).not.toBe(`ach.${a.id}.n`); expect(t(`ach.${a.id}.d`)).not.toBe(`ach.${a.id}.d`); }
  });
  for (const a of ACH.filter(x => x.ok)) {
    it(`${a.id}: vale quando deve e não vale quando não deve`, () => {
      const [[r, win = false, b = 0], [r2, win2 = false, b2 = 0]] = A[a.id];
      expect(a.ok(ctx(r, win, b))).toBe(true);
      expect(a.ok(ctx(r2, win2, b2))).toBe(false);
    });
  }
  it('Dona Risca: só a vitória contra ela vale, e dá o verso Risco', () => {
    const a = ACH.find(x => x.id === 'risca');
    expect(a.ok(ctx(mk({ boss: 'gelo' }), true))).toBe(false);
    expect(a.ok(ctx(mk(), true))).toBe(false);
    const g = CON.finish(COL.fresh(), mk({ boss: 'risca', phase: 'victory' }), 'win', 7);
    expect(g.ach.sort()).toEqual(['risca', 'velhas3', 'velhas6']);
    expect(g.st.backs.own).toEqual(['luto', 'risco']);
  });
  it('Desafio vencido não conta como vitória normal; Feira sem fim não vence', () => {
    for (const id of ['win8', 'vmono', 'semdesc', 'semtrap', 'lad4']) expect(ACH.find(a => a.id === id).ok(ctx(mk({ boss: 'gelo', deckId: 'mono', lad: 8 }), true))).toBe(false);
  });
  it('fundir não tem condição de partida', () => expect(ACH.find(a => a.id === 'fundir').ok).toBeNull());
});

describe('desbloqueio de Trapaças', () => {
  it('9 trancadas (as 7 raras + chao e cofre) e 16 iniciais', () => {
    expect(Object.keys(MOD_LOCKS).sort()).toEqual(['big', 'chao', 'cofre', 'eco', 'mono', 'reembolso', 'repete', 'torre', 'trio']);
    expect(MODS.filter(m => m.rarity === 'raro').every(m => MOD_LOCKS[m.id])).toBe(true);
    expect(MODS.length).toBe(25);
    expect(CON.poolOf(COL.fresh()).length).toBe(16);
    expect(MODS_LOCK).toBe(true);
    for (const id of Object.keys(MOD_LOCKS)) expect(t('unl.' + id)).not.toBe('unl.' + id);
  });
  const U = {
    mono: [[mk({}, { mono: 1 })], [mk()]],
    eco: [[mk(), false, 1], [mk(), false, 0]],
    trio: [[mk({}, { sh: { Contraste: 1 } })], [mk()]],
    torre: [[mk({}, { casc: 3 })], [mk({}, { casc: 2 })]],
    repete: [[mk({}, { casc: 4 })], [mk({}, { casc: 3 })]],
    big: [[mk({ best: 4 })], [mk({ best: 3 })]],
    reembolso: [[mk({ deckId: 'mono' }), true], [mk({ deckId: 'mono' }), false]],
    chao: [[mk({ deckId: 'num', blind: 4 })], [mk({ deckId: 'num', blind: 3 })]],
    cofre: [[mk({}, { maxc: 20 })], [mk({}, { maxc: 19 })]],
  };
  for (const id of Object.keys(MOD_LOCKS)) {
    it(`${id}: marco`, () => {
      const [[r, win = false, b = 0], [r2, win2 = false, b2 = 0]] = U[id];
      expect(MOD_LOCKS[id](ctx(r, win, b))).toBe(true);
      expect(MOD_LOCKS[id](ctx(r2, win2, b2))).toBe(false);
    });
  }
  it('chao com outro baralho não vale; reembolso em Desafio não vale', () => {
    expect(MOD_LOCKS.chao(ctx(mk({ deckId: 'inicial', blind: 6 })))).toBe(false);
    expect(MOD_LOCKS.reembolso(ctx(mk({ deckId: 'mono', boss: 'gelo' }), true))).toBe(false);
  });
});

describe('finish / grant: uma vez só, só partida terminada', () => {
  const w = mk({ phase: 'victory' });
  it('vitória dá as conquistas, T$ e libera marcos; repetir não dá de novo', () => {
    const r = mk({ phase: 'victory', lad: 8, deckId: 'mono' }, { mono: 1, maxc: 30 });
    const g = CON.finish(COL.fresh(), r, 'win', 0);
    expect(g.ach).toEqual(expect.arrayContaining(['win8', 'vmono', 'semdesc', 'semtrap', 'lad4', 'lad8']));
    expect(g.coins).toBe(g.ach.reduce((a, id) => a + TIERS[ACH.find(x => x.id === id).tier], 0));
    expect(g.unl.sort()).toEqual(['cofre', 'mono', 'reembolso']);
    expect(g.st.ach).toEqual(g.ach);
    expect(g.st.backs.own).toContain('cume'); // lad8 dá o verso exclusivo
    const again = CON.finish(g.st, r, 'win', 0);
    expect(again.ach).toEqual([]);
    expect(again.unl).toEqual([]);
    expect(again.coins).toBe(0);
    expect(again.st).toBe(g.st);
  });
  it('derrota também dá (ex.: Cascata 3); abandono, tutorial e DEV não dão nada', () => {
    const r = mk({}, { casc: 3 });
    expect(CON.finish(COL.fresh(), r, 'loss', 0).ach).toEqual(['casc3']);
    const col = COL.fresh();
    for (const out of ['abandon', 'x', undefined]) expect(CON.finish(col, mk({ phase: 'victory' }, { casc: 5 }), out, 9).st).toBe(col);
    expect(CON.finish(col, { ...r, tutorial: true }, 'loss', 0).st).toBe(col);
    expect(CON.finish(col, { ...r, dev: true }, 'loss', 0).st).toBe(col);
    expect(CON.finish(col, null, 'win', 0).st).toBe(col);
    expect(CON.finish(col, w, 'win', 0).ach).toContain('win8');
  });
  it('Velhas: lê a contagem passada (velhaco.bosses) e dá o verso das 6', () => {
    expect(CON.finish(COL.fresh(), mk(), 'loss', 3).ach).toEqual(['velhas3']);
    const g = CON.finish(COL.fresh(), mk(), 'loss', 6);
    expect(g.ach.sort()).toEqual(['velhas3', 'velhas6']);
    expect(g.st.backs.own).toEqual(['luto']);
    expect(g.coins).toBe(10 + 20);
  });
  it('Feira sem fim: fase 12 dá T$20 e o verso Roda', () => {
    const g = CON.finish(COL.fresh(), mk({ endless: true, blind: 11 }), 'loss', 0);
    expect(g.ach).toEqual(['inf12']);
    expect(g.st.backs.own).toEqual(['roda']);
  });
  it('fundir: grant uma vez, e a fusão do Armazém continua igual', () => {
    const col = COL.grantCard(COL.fresh(), 'ouro', 3);
    const f = ARM.fuse(col, 'ouro');
    expect(f.st).toBeTruthy();
    const g = CON.grant(f.st, 'fundir');
    expect(g.coins).toBe(5);
    expect(g.st.ach).toEqual(['fundir']);
    expect(CON.grant(g.st, 'fundir').coins).toBe(0);
    expect(CON.grant(g.st, 'nao-existe').st).toBe(g.st);
  });
  it('o crédito no Banco é exatamente coins (usado por quem chama)', () => {
    let bank = 100;
    const g = CON.finish(COL.fresh(), mk({ phase: 'victory' }), 'win', 0);
    bank += g.coins;
    expect(g.ach.sort()).toEqual(['semdesc', 'semtrap', 'win8']);
    expect(bank).toBe(125); // win8 5 + semdesc 10 + semtrap 10
  });
});

describe('versos exclusivos', () => {
  it('não estão à venda, mas depois de ganhos podem ser equipados', () => {
    for (const id of ['cume', 'luto', 'risco', 'roda']) {
      expect(ECO.BACK_PRICE[id]).toBeUndefined();
      expect(ARM.buyBack(COL.fresh(), id, 9999)).toEqual({ why: 'nosale' });
    }
    const g = CON.finish(COL.fresh(), mk({ lad: 8, phase: 'victory' }), 'win', 0).st;
    const eq = ARM.equipBack(g, 'cume');
    expect(eq.backs.eq).toBe('cume');
    expect(ARM.equipBack(eq, 'cume').backs.eq).toBe('');
    expect(ARM.equipBack(COL.fresh(), 'cume').backs.eq).toBe(''); // sem ter, não equipa
  });
});

describe('clamp da coleção com lixo nos campos novos', () => {
  it('ach/unl: só ids conhecidos, sem repetir; verso exclusivo exige a conquista', () => {
    const o = COL.clamp({ v: 1, ach: ['win8', 'win8', 'xx', 7, null, {}, '__proto__'], unl: ['mono', 'plus', 'constructor', 'mono'], backs: { own: ['cume', 'noite', 'toString', 'luto'], eq: 'cume' } });
    expect(o.ach).toEqual(['win8']);
    expect(o.unl).toEqual(['mono']);
    expect(o.backs.own).toEqual(['noite']);
    expect(o.backs.eq).toBe('');
    const ok = COL.clamp({ v: 1, ach: ['lad8'], backs: { own: ['cume'], eq: 'cume' } });
    expect(ok.backs).toEqual({ own: ['cume'], eq: 'cume' });
  });
  it('tipos errados viram vazio e não quebram', () => {
    for (const bad of [null, 5, 'x', {}, [[]], { length: 3 }]) {
      const o = COL.clamp({ v: 1, ach: bad, unl: bad });
      expect(o.ach).toEqual([]);
      expect(o.unl).toEqual([]);
    }
    expect(COL.clamp({ v: 1, ach: Array(500).fill('win8') }).ach).toEqual(['win8']);
    expect(COL.fresh().ach).toEqual([]);
  });
  it('quem carrega estado tampado não ganha Trapaça liberada nem T$', () => {
    const col = COL.clamp({ v: 1, unl: ['mono', 'eco', 'zzz'], ach: ['q'] });
    expect(col.unl).toEqual(['mono', 'eco']); // lista conhecida: só libera Trapaça (não dá T$)
    expect(col.ach).toEqual([]);
  });
});

describe('pool de Trapaças no Mascate', () => {
  const ids = m => m.map(x => x.id);
  const shopOf = (seed, opts) => { const r = createRun(seed, opts); openShop(r); return r; };
  it('o Mascate só oferece Trapaças do pool, em todas as visitas e rerrolagens', () => {
    const pool = CON.poolOf(COL.fresh());
    for (let k = 0; k < 20; k++) {
      const r = shopOf('P' + k, { pool });
      r.coins = 99;
      for (let j = 0; j < 4; j++) {
        for (const o of r.offer) if (o.id) expect(pool, o.id).toContain(o.id);
        apply(r, { t: 'reroll' });
      }
    }
  });
  it('pool é validado (ids desconhecidos saem, ordenado) e vazio/ausente = todas', () => {
    expect(createRun('V', { pool: ['plus', 'sym', 'xx', 'plus', 5] }).pool).toEqual(['plus', 'sym']);
    expect(createRun('V', { pool: [] }).pool).toBeNull();
    expect(createRun('V', { pool: 'plus' }).pool).toBeNull();
    expect(createRun('V').pool).toBeNull();
  });
  it('pool com todas = igual a sem pool (compatibilidade); replay mantém o pool', () => {
    const all = MODS.map(m => m.id);
    expect(shopOf('Q', { pool: all }).offer).toEqual(shopOf('Q').offer);
    const opts = { pool: CON.poolOf(COL.fresh()), map: true };
    const r = createRun('RP', opts);
    let n = 0;
    while (r.phase === 'play' && n++ < 30) {
      const i = r.board.findIndex(c => !c), h = r.hand.findIndex(c => !c.a);
      if (i < 0 || h < 0 || !apply(r, { t: 'place', h, i })) break;
    }
    const x = replay('RP', r.actions, opts);
    expect(x.hand).toEqual(r.hand);
    expect(x.pool).toEqual(opts.pool);
    expect(x.board).toEqual(r.board);
    expect(replay('RP', r.actions, { ...opts, pool: undefined }).pool).toBeNull();
  });
  it('liberar uma Trapaça põe ela no pool da próxima partida; a partida em curso não muda', () => {
    const col = COL.fresh();
    const r = createRun('L', CON.poolOpts(col));
    const g = CON.finish(col, mk({}, { mono: 1 }), 'loss', 0);
    expect(CON.poolOf(g.st)).toContain('mono');
    expect(CON.poolOf(col)).not.toContain('mono');
    expect(r.pool).not.toContain('mono');
    expect(CON.poolOpts(g.st).pool.length).toBe(17);
  });
  it('locked: só as trancadas e ainda não liberadas', () => {
    const col = COL.fresh();
    expect(CON.locked(col, 'mono')).toBe(true);
    expect(CON.locked(col, 'plus')).toBe(false);
    expect(CON.locked({ ...col, unl: ['mono'] }, 'mono')).toBe(false);
  });
});
