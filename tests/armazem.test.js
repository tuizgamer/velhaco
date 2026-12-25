import { describe, it, expect } from 'vitest';
import { ECO } from '../src/content/economy.js';
import * as COL from '../src/meta/colecao.js';
import * as A from '../src/meta/armazem.js';

const D1 = '2026-12-06', D2 = '2026-12-07', RICH = 9999;
const days = Array.from({ length: 30 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
const withCards = (c, bought) => ({ ...COL.fresh(), cards: { ...c }, decks: { inicial: { slots: [] } }, bought: bought ?? {} });

describe('Ourives', () => {
  it('vitrine é determinística por data e muda entre datas', () => {
    expect(A.stock(D1)).toEqual(A.stock(D1));
    expect(A.stock(D1)).toHaveLength(ECO.OURIVES_STOCK);
    expect(new Set(days.map(d => A.stock(d).join())).size).toBeGreaterThan(1);
    for (const id of A.stock(D1)) expect(ECO.CARD_PRICE[id]).toBeGreaterThan(0);
  });
  it('preço cresce por cópia já comprada', () => {
    const st = COL.fresh(), id = A.stock(D1)[0], base = ECO.CARD_PRICE[id];
    expect(A.price(st, id)).toBe(base);
    const r = A.buyCard(st, id, RICH, D1);
    expect(r.cost).toBe(base);
    expect(r.st.cards[id]).toBe((st.cards[id] | 0) + 1);
    expect(A.price(r.st, id)).toBe(Math.round(base * (1 + ECO.PRICE_STEP_COPY)));
    expect(st.bought[id]).toBeUndefined(); // não muda o argumento
  });
  it('limite diário e reset na virada da data; só compra o que está na vitrine; saldo', () => {
    let st = COL.fresh();
    const id = A.stock(D1)[0];
    for (let i = 0; i < ECO.OURIVES_DAILY; i++) st = A.buyCard(st, id, RICH, D1).st;
    expect(A.buyCard(st, id, RICH, D1).why).toBe('limit');
    expect(A.boughtToday(st, D1)).toBe(ECO.OURIVES_DAILY);
    const id2 = A.stock(D2)[0];
    expect(A.boughtToday(st, D2)).toBe(0);
    const r = A.buyCard(st, id2, RICH, D2);
    expect(r.why).toBeUndefined();
    expect(r.st.day).toEqual({ d: D2, n: 1 });
    expect(A.buyCard(COL.fresh(), id, 0, D1).why).toBe('coins');
    const off = Object.keys(ECO.CARD_PRICE).find(k => !A.stock(D1).includes(k));
    if (off) expect(A.buyCard(COL.fresh(), off, RICH, D1).why).toBe('stock');
  });
});

describe('Baralheiro', () => {
  it('compra: preço, saldo curto, já tem, Caos trancado', () => {
    const st = COL.fresh();
    expect(A.buyDeck(st, 'mono', RICH, 0)).toMatchObject({ cost: ECO.DECK_PRICE.mono });
    for (const id of ['fauna', 'espaco']) expect(A.buyDeck(st, id, 100, 0), id).toMatchObject({ cost: 100, st: { decks: { [id]: { slots: [] } } } });
    expect(A.buyDeck(st, 'mono', RICH, 0).st.decks.mono).toEqual({ slots: [] });
    expect(A.buyDeck(st, 'mono', ECO.DECK_PRICE.mono - 1, 0).why).toBe('coins');
    expect(A.buyDeck(A.buyDeck(st, 'num', RICH, 0).st, 'num', RICH, 0).why).toBe('owned');
    expect(A.buyDeck(st, 'caos', RICH, ECO.CAOS_UNLOCK_BOSSES - 1).why).toBe('nosale'); // Caos não se compra, só se desbloqueia
    expect(A.buyDeck(st, 'inicial', RICH, 0).why).toBe('nosale');
  });
});

describe('Fusão', () => {
  it('só com cópias livres e só ids fundíveis', () => {
    const st = withCards({ ouro: ECO.FUSE_N, vidro: 2, pedra: 9 });
    const r = A.fuse(st, 'ouro');
    expect(r.st.cards.ouro).toBe(0);
    expect(r.st.cards['ouro+']).toBe(1);
    expect(A.fuse(st, 'vidro').why).toBe('free');
    expect(A.fuse(st, 'pedra').why).toBe('nofuse');
    const slotted = { ...st, decks: { inicial: { slots: ['ouro'] } } }; // 1 em espaço = só N-1 livres
    expect(A.fuse(slotted, 'ouro').why).toBe('free');
  });
});

describe('Brechó', () => {
  it('preço = piso do percentual; fusão vale 3x; só vende cartas livres', () => {
    expect(A.sellPrice('ouro')).toBe(Math.floor(ECO.CARD_PRICE.ouro * ECO.BRECHO_PCT));
    expect(A.sellPrice('pedra')).toBe(Math.floor(ECO.CARD_PRICE.pedra * ECO.BRECHO_PCT));
    expect(A.sellPrice('vidro+')).toBe(Math.floor(ECO.CARD_PRICE.vidro * 3 * ECO.BRECHO_PCT));
    const st = { ...COL.fresh(), cards: { ouro: 2 }, decks: { inicial: { slots: ['ouro', 'ouro'] } } };
    expect(A.sell(st, 'ouro').why).toBe('free');
    const st2 = { ...st, decks: { inicial: { slots: ['ouro'] } } };
    const r = A.sell(st2, 'ouro');
    expect(r.gain).toBe(A.sellPrice('ouro'));
    expect(r.st.cards.ouro).toBe(1);
    expect(A.sell(r.st, 'ouro').why).toBe('free');
  });
});

describe('Tipógrafo', () => {
  it('compra uma vez, equipa e desequipa; só equipa o que tem', () => {
    const st = COL.fresh(), id = Object.keys(ECO.BACK_PRICE)[0];
    expect(A.buyBack(st, id, ECO.BACK_PRICE[id] - 1).why).toBe('coins');
    expect(A.buyBack(st, 'xx', RICH).why).toBe('nosale');
    expect(A.equipBack(st, id).backs.eq).toBe('');
    const b = A.buyBack(st, id, RICH);
    expect(b.cost).toBe(ECO.BACK_PRICE[id]);
    expect(A.buyBack(b.st, id, RICH).why).toBe('owned');
    const e = A.equipBack(b.st, id);
    expect(e.backs.eq).toBe(id);
    expect(A.equipBack(e, id).backs.eq).toBe('');
  });
  it('clamp valida versos e recompensa pendente', () => {
    const [a, b] = Object.keys(ECO.BACK_PRICE);
    const c = COL.clamp({ ...COL.fresh(), backs: { own: [a, a, 'lixo'], eq: b }, pend: { boss: 'gelo', seed: 5 } });
    expect(c.backs).toEqual({ own: [a], eq: '' }); // duplicado e inválido saem; não equipa o que não tem
    expect(c.pend).toBeNull(); // seed precisa ser texto
    expect(COL.clamp({ ...COL.fresh(), backs: { own: [a], eq: a }, pend: { boss: 'gelo', seed: 'x' } })).toMatchObject({ backs: { eq: a }, pend: { boss: 'gelo', seed: 'x' } });
    expect(COL.clamp({ v: 1 }).backs).toEqual({ own: [], eq: '' });
  });
});

describe('recompensa de Dona Risca: 1 verso entre 3', () => {
  const todos = Object.keys(ECO.BACK_PRICE), com = own => ({ ...COL.fresh(), backs: { own, eq: '' } });
  it('3 versos à venda que faltam ao jogador, sempre os mesmos para a mesma semente', () => {
    const c = A.rewardChoices('risca', 'S1');
    expect(new Set(c).size).toBe(3);
    expect(A.rewardChoices('risca', 'S1')).toEqual(c);
    expect(A.rewardChoices('risca', 'S1', [c[0]])).toEqual([c[1], c[2], expect.any(String)]); // comprar um não sorteia os outros de novo
    for (let i = 0; i < 50; i++) expect(A.rewardChoices('risca', 'S' + i, todos.slice(0, 16))).toHaveLength(2);
  });
  it('levar dá o verso, não uma carta, e uma vez só', () => {
    const st = A.setPending(COL.fresh(), 'risca', 'S1'), [id] = A.rewardChoices('risca', 'S1');
    expect(A.claim(st, 'ouro')).toBe(st);
    const r = A.claim(st, id);
    expect(r.backs.own).toEqual([id]);
    expect(r.cards).toEqual(st.cards);
    expect(r.pend).toBeNull();
    expect(COL.clamp(r).backs.own).toEqual([id]);
  });
  it('quem já tem todos não fica com uma recompensa vazia', () => {
    expect(A.setPending(com(todos), 'risca', 'S1').pend).toBeNull();
    const st = A.setPending(A.setPending(com(todos.slice(1)), 'risca', 'S1'), 'gelo', 2);
    expect(A.buyBack(st, todos[0], 1e6).st.pend).toEqual({ boss: 'gelo', seed: '2' }); // comprou o último: vem a próxima da fila
  });
});

describe('recompensa da Velha', () => {
  it('3 opções distintas e determinísticas por (Velha, seed)', () => {
    const c = A.rewardChoices('gelo', 'S1');
    expect(c).toEqual(A.rewardChoices('gelo', 'S1'));
    expect(c).toHaveLength(ECO.REWARD_N);
    expect(new Set(c).size).toBe(ECO.REWARD_N);
    for (const id of c) expect(ECO.REWARD_W[id]).toBeGreaterThan(0);
    expect(new Set(Array.from({ length: 40 }, (_, i) => A.rewardChoices('gelo', 'S' + i).join())).size).toBeGreaterThan(1);
  });
  it('fusões são mais raras que as base', () => {
    const n = {};
    for (let i = 0; i < 400; i++) for (const id of A.rewardChoices('reta', 'R' + i)) n[id] = (n[id] | 0) + 1;
    expect(n['ouro+']).toBeLessThan(n.ouro);
    expect(n['vidro+']).toBeLessThan(n.vidro);
  });
  it('2ª Velha vencida antes de escolher a 1ª recompensa: entra na fila, nenhuma se perde', () => {
    let st = A.setPending(A.setPending(COL.fresh(), 'gelo', 1), 'reta', 2);
    expect(st.pend.boss).toBe('gelo');
    st = A.claim(st, A.rewardChoices('gelo', '1')[0]);
    expect(st.pend).toEqual({ boss: 'reta', seed: '2' });
    st = A.claim(st, A.rewardChoices('reta', '2')[0]);
    expect(st.pend).toBeNull();
    expect(COL.clamp({ ...COL.fresh(), pend: { boss: 'gelo', seed: '1' }, pq: [{ boss: 'reta', seed: '2' }, 'lixo'] }).pq).toEqual([{ boss: 'reta', seed: '2' }]);
  });
  it('vale uma vez: escolher limpa o pendente e só aceita uma das opções', () => {
    const st = A.setPending(COL.fresh(), 'gelo', 123), [id] = A.rewardChoices('gelo', '123');
    expect(A.claim(st, 'xx')).toBe(st);
    const r = A.claim(st, id);
    expect(r.cards[id]).toBe((st.cards[id] | 0) + 1);
    expect(r.pend).toBeNull();
    expect(A.claim(r, id)).toBe(r); // sem pendente, não ganha de novo
  });
});
