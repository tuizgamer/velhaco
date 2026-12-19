import { describe, it, expect } from 'vitest';
import { createRun, apply, replay, undo, targetOf, hardTarget, openShop } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';
import { DEGREES, ladFx, ladRules, clampLad, baseTarget, ENDLESS } from '../src/content/ladeira.js';
import * as COL from '../src/meta/colecao.js';
import * as NUM from '../src/meta/numeros.js';

const win = run => { run.score = run.target; run.placed ||= 1; return apply(run, { t: 'end' }); };
const skip = r => { while (['map', 'event', 'shop'].includes(r.phase)) apply(r, r.phase === 'map' ? { t: 'go', no: 0 } : r.phase === 'event' ? { t: 'ev', o: -1 } : { t: 'next' }); };
// robô guloso: joga de verdade a jogada que mais pontua (ações reais para o replay)
const bot = r => {
  while (r.phase === 'play') {
    let best = null;
    r.hand.forEach((c, h) => { if (c.a && c.a !== 'pedra') return; r.board.forEach((b, i) => { if (b) return; const x = structuredClone(r); apply(x, { t: 'place', h, i }); apply(x, { t: 'end' }); const sc = x.score + (x.phase !== 'play' ? 1e6 : 0); if (!best || sc > best.sc) best = { h, i, sc }; }); });
    if (!best) return apply(r, { t: 'end' }) || apply(r, { t: 'discard', h: 0 });
    if (!apply(r, { t: 'place', h: best.h, i: best.i })) apply(r, { t: 'end' }); // jogada cheia: carimba
  }
};
const hards = r => r.map.phases.flat().filter(n => n.k === 'dificil').length;
const HARD_BOSSES = ['eclipse', 'pressa', 'ladra', 'desbotada'];

describe('Ladeira: tabela e opção lad', () => {
  it('metas: +15 % nos degraus 1-4, +30 % do 5 em diante (não soma), sem degrau = igual', () => {
    for (let lad = 0; lad <= 8; lad++) {
      const pct = lad >= 5 ? 130 : lad >= 1 ? 115 : 100, r = createRun('T' + lad, { lad });
      R.TARGETS.forEach((T, b) => expect(targetOf(r, b)).toBe(Math.round((T * pct) / 100)));
      expect(r.target).toBe(targetOf(r, 0));
    }
    expect(targetOf(createRun('x', { lad: 1 }), 0)).toBe(104); // 90 × 1,15 = 103,5 arredonda para cima
  });
  it('meta difícil acompanha o degrau', () => {
    expect(hardTarget(3, 1, false, 30)).toBe(Math.round(hardTarget(3) * 1.3));
    const r = createRun('H', { lad: 5, map: true });
    expect(hardTarget(3, 1, false, 30)).toBeGreaterThan(targetOf(createRun('H', { map: true }), 3));
    expect(r.lad).toBe(5);
  });
  it('lad é validado: fora de 0-8, não inteiro ou texto vira faixa/0; Desafio e Feira sem fim ignoram', () => {
    expect(createRun('c', { lad: 99 }).lad).toBe(8);
    expect(createRun('c', { lad: -3 }).lad).toBe(0);
    expect(createRun('c', { lad: 2.5 }).lad).toBe(0);
    expect(createRun('c', { lad: '4' }).lad).toBe(0);
    expect(createRun('c', { lad: NaN }).lad).toBe(0);
    expect(createRun('c').lad).toBe(0);
    expect(createRun('c', { lad: 4, boss: 'gelo' }).lad).toBe(0);
    expect(createRun('c', { lad: 4, endless: true }).lad).toBe(0);
    expect(clampLad(null)).toBe(0);
  });
  it('lista de regras: cumulativa, o degrau 5 tira o +15 %', () => {
    expect(ladRules(0)).toEqual([]);
    expect(ladRules(4)).toEqual([1, 2, 3, 4]);
    expect(ladRules(5)).toEqual([2, 3, 4, 5]);
    expect(ladRules(8)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(DEGREES).toHaveLength(8);
    expect(ladFx(8)).toMatchObject({ tgt: 30, interest: 0.5, disc: 1, moves: 1, shop: 1, hard: 1 });
  });
});

describe('Ladeira: cada regra', () => {
  it('2: juros do fim da fase pela metade', () => {
    for (const [lad, want] of [[0, 3], [1, 3], [2, 1], [8, 1]]) {
      const r = createRun('J', { lad, map: true });
      r.coins = 15;
      win(r);
      expect(r.gains.interest).toBe(want);
    }
  });
  it('3: Velha da fase 8 só entre as difíceis (e solta sem degrau)', () => {
    const boss = (lad, i) => createRun('V' + i, { lad, map: true }).map.phases[7][0].boss;
    const seen = new Set();
    for (let i = 0; i < 80; i++) { expect(HARD_BOSSES).toContain(boss(3, i)); expect(HARD_BOSSES).toContain(boss(8, i)); seen.add(boss(0, i)); }
    expect([...seen].some(b => !HARD_BOSSES.includes(b))).toBe(true);
    expect(createRun('V1', { lad: 3, map: true }).map).toEqual(createRun('V1', { lad: 3, map: true }).map); // sorteio com a seed
  });
  it('4: -1 descarte; 8: -1 jogada (a partir do degrau, também nas fases seguintes)', () => {
    expect(createRun('D', { lad: 3 }).disc).toBe(R.DISCARDS);
    expect(createRun('D', { lad: 4 }).disc).toBe(R.DISCARDS - 1);
    expect(createRun('D', { lad: 7 }).moves).toBe(R.MOVES);
    expect(createRun('D', { lad: 8 }).moves).toBe(R.MOVES - 1);
    const r = createRun('D', { lad: 8, map: true });
    win(r); skip(r);
    expect(r.moves).toBe(R.MOVES - 1);
    expect(r.disc).toBe(R.DISCARDS - 1 + (r.map.nd | 0));
  });
  it('6: Mascate com 1 oferta a menos (o Molde continua)', () => {
    const n = lad => { const r = createRun('M', { lad }); openShop(r); return [r.offer.filter(o => !o.molde).length, r.offer.filter(o => o.molde).length]; };
    expect(n(5)).toEqual([3, 1]);
    expect(n(6)).toEqual([2, 1]);
  });
  it('7: uma fase difícil a mais no mapa', () => {
    let more = 0;
    for (let i = 0; i < 40; i++) {
      const a = hards(createRun('X' + i, { lad: 6, map: true })), b = hards(createRun('X' + i, { lad: 7, map: true }));
      expect([a, a + 1]).toContain(b);
      if (b === a + 1) more++;
    }
    expect(more).toBeGreaterThan(30);
  });
  it('degrau 0 não muda nada', () => {
    expect(createRun('Z', { map: true, lad: 0 })).toEqual(createRun('Z', { map: true }));
    expect(createRun('Z').target).toBe(R.TARGETS[0] * 1);
  });
});

describe('replay com {lad, endless}', () => {
  it('replay e desfazer reproduzem partidas de degrau e da Feira sem fim', () => {
    for (const o of [{ lad: 8, map: true }, { lad: 5, map: true, deck: 'caos' }, { endless: true }]) {
      const r = createRun('RP' + (o.lad || 0), o);
      bot(r);
      if (r.phase === 'map') { skip(r); bot(r); }
      expect(r.actions.length).toBeGreaterThan(0);
      const p = replay(r.seed, r.actions, o);
      expect(p).toEqual(r);
      expect(replay(r.seed, r.actions, o).v).toBe(r.v);
    }
    const r = createRun('UN', { lad: 6, map: true });
    apply(r, { t: 'place', h: r.hand.findIndex(c => !c.a), i: 0 });
    const u = undo(r);
    expect(u && u.lad).toBe(6);
    expect(u.actions).toEqual([]);
    const e = createRun('UN', { endless: true });
    apply(e, { t: 'place', h: e.hand.findIndex(c => !c.a), i: 0 });
    expect(undo(e).endless).toBe(true);
  });
  it('estado guardado (JSON) volta igual e continua', () => {
    const r = createRun('JS', { endless: true });
    const b = JSON.parse(JSON.stringify(r));
    expect(b.endless).toBe(true);
    expect(apply(b, { t: 'place', h: b.hand.findIndex(c => !c.a), i: 0 })).not.toBeNull();
  });
});

describe('Feira sem fim', () => {
  it('metas ×1,5 depois da fase 8 (arredondadas) e Velha a cada 4 fases (12, 16, 20...)', () => {
    const r = createRun('E1', { endless: true });
    expect(r.endless).toBe(true);
    expect(r.map).toBeTruthy();
    for (let f = 0; f < 7; f++) { win(r); skip(r); }
    expect(r.blind).toBe(7);
    expect(r.pboss).toBeTruthy();
    expect(r.target).toBe(R.TARGETS[7]);
    let prev = r.target;
    for (let b = 7; b < 24; b++) {
      expect(r.blind).toBe(b);
      win(r);
      expect(r.phase).not.toBe('victory');
      skip(r);
      expect(r.blind).toBe(b + 1);
      const hard = r.map.phases[b + 1][r.map.pick[b + 1]].k === 'dificil';
      if (!hard) {
        const want = Math.round((prev * ENDLESS.mult) / ENDLESS.round) * ENDLESS.round;
        expect(r.target).toBe(want);
        expect(r.target / prev).toBeGreaterThan(1.49);
        expect(r.target / prev).toBeLessThan(1.51);
      }
      expect(r.target).toBe(hard ? hardTarget(b + 1, 1, true) : baseTarget(b + 1, true));
      const phase = b + 2; // número da fase (de 1)
      expect(!!r.pboss).toBe(phase % 4 === 0 || hard);
      expect(r.map.phases[b + 1].some(n => n.k === 'velha')).toBe(phase % 4 === 0);
      prev = baseTarget(b + 1, true);
    }
  });
  it('baseTarget só passa da fase 8 no modo infinito', () => {
    expect(baseTarget(7, true)).toBe(R.TARGETS[7]);
    expect(baseTarget(8, true)).toBe(10050);
    expect(baseTarget(8, false)).toBeUndefined();
  });
  it('Desafio da Velha ignora endless; partida normal nunca é infinita', () => {
    expect(createRun('b', { boss: 'gelo', endless: true }).endless).toBe(false);
    expect(createRun('b').endless).toBe(false);
    const r = createRun('n', { map: true });
    for (let f = 0; f < 7; f++) { win(r); skip(r); }
    win(r);
    expect(r.phase).toBe('victory');
  });
});

describe('meta: Banco, recompensa, recorde e desbloqueio', () => {
  const endless = { endless: true, deckId: 'mono', blind: 11, boss: null, coins: 40, score: 5, best: 3, mods: [], st: { cards: 7, disc: 2 } };
  it('Feira sem fim não manda T$ ao Banco; normal manda; DEV não', () => {
    expect(COL.banks(endless)).toBe(false);
    expect(COL.banks({ coins: 3 })).toBe(true);
    expect(COL.banks({ coins: 3, dev: true })).toBe(false);
  });
  it('recordWin: normal sobe o degrau do baralho; Feira sem fim, Desafio, tutorial e DEV não contam', () => {
    const st = COL.fresh();
    expect(COL.recordWin(st, endless)).toBe(st);
    expect(COL.recordWin(st, { boss: 'gelo', deckId: 'inicial', lad: 3 })).toBe(st);
    expect(COL.recordWin(st, { tutorial: true, deckId: 'inicial' })).toBe(st);
    expect(COL.recordWin(st, { dev: true, deckId: 'inicial' })).toBe(st);
    const a = COL.recordWin(st, { deckId: 'mono', lad: 0 });
    expect(a.nw).toBe(1); expect(a.lad.mono).toBe(0);
    const b = COL.recordWin(COL.recordWin(a, { deckId: 'mono', lad: 3 }), { deckId: 'mono', lad: 1 });
    expect(b.lad.mono).toBe(3); expect(b.nw).toBe(3);
    expect(st.nw).toBe(0); // não mexe no argumento
  });
  it('desbloqueio: trancada sem vitória; depois, 0..mais alto vencido + 1 por baralho, máx. 8', () => {
    let st = COL.fresh();
    expect(COL.ladOpen(st)).toBe(false);
    expect(COL.ladMax(st, 'inicial')).toBe(0);
    st = COL.recordWin(st, { deckId: 'inicial', lad: 0 });
    expect(COL.ladOpen(st)).toBe(true);
    expect(COL.ladMax(st, 'inicial')).toBe(1);
    expect(COL.ladMax(st, 'mono')).toBe(1); // outro baralho: o seu próprio degrau
    st = COL.recordWin(st, { deckId: 'inicial', lad: 1 });
    expect(COL.ladMax(st, 'inicial')).toBe(2);
    expect(COL.ladMax(st, 'num')).toBe(1);
    st = COL.recordWin(st, { deckId: 'inicial', lad: 8 });
    expect(COL.ladMax(st, 'inicial')).toBe(8);
  });
  it('colecao.clamp valida nw e lad (lixo vira 0 / faixa / some)', () => {
    const c = COL.clamp({ v: 1, nw: 'x', lad: { inicial: 99, mono: -1, num: 2.5, caos: '3', evil: 5, __proto__: { x: 1 } } });
    expect(c.nw).toBe(0);
    expect(c.lad).toEqual({ inicial: 8 });
    expect(COL.clamp({ v: 1, nw: 4, lad: { mono: 2 } })).toMatchObject({ nw: 4, lad: { mono: 2 } });
    expect(COL.clamp({ v: 1, nw: -1, lad: [1, 2] }).lad).toEqual({});
    expect(COL.clamp({ v: 1, nw: 1e99 }).nw).toBeLessThanOrEqual(1e9);
    expect(COL.clamp({ v: 1, lad: 'x' }).nw).toBe(0);
    expect(COL.clamp({ v: 1, ...COL.recordWin(COL.fresh(), { deckId: 'inicial', lad: 2 }) })).toMatchObject({ nw: 1, lad: { inicial: 2 } });
  });
  it('números: recorde da Feira sem fim por baralho, sem mexer em vitórias/derrotas/sequência', () => {
    let n = NUM.fresh();
    expect(NUM.start(n, endless)).toBe(n); // não conta como partida normal começada
    n = NUM.record(n, endless, 'loss', { ms: 1000, day: '2026-12-06' });
    expect(n.inf.mono).toBe(12);
    expect(n.g).toMatchObject({ started: 0, won: 0, lost: 0, aband: 0, streak: 0, best: 0 });
    expect(n.decks.mono).toEqual({ p: 0, w: 0, lad: 0 });
    expect(n.lossAt.every(v => v === 0)).toBe(true);
    expect(n.rec.score).toBe(0);
    expect(n.cards).toBe(7); expect(n.disc).toBe(2); // contadores de jogo somam
    n = NUM.record(n, { ...endless, blind: 5 }, 'abandon');
    expect(n.inf.mono).toBe(12); // só sobe
    n = NUM.record(n, { ...endless, blind: 14 }, 'loss');
    expect(n.inf.mono).toBe(15);
  });
  it('números: vitória normal guarda o degrau mais alto vencido', () => {
    const run = { deckId: 'num', lad: 4, blind: 7, score: 9, best: 3, mods: [], st: {} };
    let n = NUM.record(NUM.fresh(), run, 'win');
    expect(n.decks.num).toEqual({ p: 1, w: 1, lad: 4 });
    n = NUM.record(n, { ...run, lad: 2 }, 'win');
    expect(n.decks.num.lad).toBe(4);
    n = NUM.record(n, { ...run, lad: 7 }, 'loss');
    expect(n.decks.num.lad).toBe(4);
  });
});
