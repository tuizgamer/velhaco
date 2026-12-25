import { expect, it } from 'vitest';
import { createRun, apply, replay, endTurn, openShop, rerollCost } from '../src/engine/index.js';
import { MOVES, DISCARDS, REROLL_BASE, TARGETS } from '../src/content/rules.js';
import { PASSIVAS } from '../src/content/passivas.js';
import { ACH } from '../src/content/conquistas.js';
import { clamp, fresh, pickPassiva } from '../src/meta/colecao.js';

const com = (passiva, o = {}) => createRun('PAS', { passiva, ...o });
const loja = (run, coins = 99) => { openShop(run); run.coins = coins; return run; };
// vence a fase atual e chega à fase b (sem mapa)
const ate = (run, b) => { while (run.blind < b) { run.score = run.target; endTurn(run, true); if (run.phase === 'shop') { run.blind = Math.max(run.blind, b - 1); run.rounds = 1; apply(run, { t: 'next' }); } } return run; };

it('cada passiva é aberta por uma conquista que existe', () => Object.values(PASSIVAS).forEach(p => expect(ACH.some(a => a.id === p.ach)).toBe(true)));

it('sem passiva, ou com id desconhecido, nada muda', () => {
  for (const x of [undefined, null, '', 'toString', 5, {}]) expect(com(x)).toEqual(com(undefined));
  expect(com(undefined)).toMatchObject({ passiva: null, coins: 0, moves: MOVES, disc: DISCARDS });
});

it('Troco miúdo: começa com T$2 e não muda as cartas', () => {
  expect(com('troco').coins).toBe(2);
  expect(com('troco').hand).toEqual(com(null).hand);
});

it('Carta na manga: +1 descarte só com Velha', () => {
  expect(com('manga').disc).toBe(DISCARDS);
  expect(com('manga', { boss: 'gelo' }).disc).toBe(DISCARDS + 1);
});

it('Toco de giz: +1 jogada só na fase 8, inteira também contra a Apressada', () => {
  const b = TARGETS.length - 1, jogadas = (p, fase, o) => ate(com(p, o), fase).moves;
  expect(jogadas('toco', 1)).toBe(jogadas(null, 1));
  expect(jogadas('toco', b)).toBe(jogadas(null, b) + 1);
  expect(jogadas('toco', b, { boss: 'pressa' })).toBe(jogadas(null, b, { boss: 'pressa' }) + 1);
});

it('Boa conversa: a 1ª rerrolagem da partida é de graça e não encarece a próxima', () => {
  const run = loja(com('conversa'), 0);
  expect(rerollCost(run)).toBe(0);
  expect(apply(run, { t: 'reroll' })).toBeTruthy();
  expect([run.coins, rerollCost(run)]).toEqual([0, REROLL_BASE]);
  expect(apply(run, { t: 'reroll' })).toBeNull();
  expect(rerollCost(loja(run))).toBe(REROLL_BASE); // na visita seguinte também
});

it('Pechincha: a 1ª compra custa T$2 a menos, nunca menos de T$1, e a seguinte volta ao preço', () => {
  const run = loja(com('pechincha')), base = loja(com(null));
  expect(run.offer.map(o => o.price)).toEqual(base.offer.map(o => Math.max(1, o.price - 2)));
  const { price } = run.offer[0];
  apply(run, { t: 'buy', o: 0 });
  expect([run.coins, run.mods[0].paid]).toEqual([99 - price, price]);
  apply(base, { t: 'buy', o: 0 });
  expect(loja(run).offer).toEqual(loja(base).offer);
});

it('o replay refaz a partida com a mesma passiva', () => {
  const opts = { passiva: 'troco', map: true }, run = createRun('PAS', opts);
  for (let i = 0; i < 4; i++) apply(run, { t: 'place', h: run.hand.findIndex(c => c.s), i: run.board.findIndex(c => !c) });
  expect(run.actions).toHaveLength(4);
  expect(replay('PAS', run.actions, opts)).toEqual(run);
});

it('coleção: só escolhe a liberada, tocar de novo tira, e o disco não dá passiva de graça', () => {
  const c = { ...fresh(), ach: ['win8'] };
  expect(pickPassiva(c, 'toco')).toBe(c);
  expect(pickPassiva(c, 'troco').passiva).toBe('troco');
  expect(pickPassiva(pickPassiva(c, 'troco'), 'troco').passiva).toBe('');
  expect(clamp({ ...c, passiva: 'troco' }).passiva).toBe('troco');
  for (const passiva of ['toco', 'toString', 5, null, ['troco', 1]]) expect(clamp({ ...c, passiva }).passiva).toBe('');
});
