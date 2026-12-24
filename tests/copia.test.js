import { describe, it, expect } from 'vitest';
import { apagar, exportar, ler, trazer } from '../src/meta/copia.js';
import { clamp as clampCol } from '../src/meta/colecao.js';
import { clamp as clampNum } from '../src/meta/numeros.js';

const armazem = (ini = {}, falhaEm) => {
  const m = new Map(Object.entries(ini));
  return {
    m, get length() { return m.size; }, key: i => [...m.keys()][i],
    getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k),
    setItem: (k, v) => { if (k === falhaEm && v === 'novo') throw new Error('cheio'); m.set(k, String(v)); },
  };
};
const codigo = o => 'VELHACO1.' + Buffer.from(JSON.stringify(o)).toString('base64url');
const jogo = { 'velhaco.bank': '42', 'velhaco.bosses': '["gelo"]', 'velhaco.col': '{"v":1}', 'velhaco.tutcaps': 'ação ✓' };

describe('código de progresso', () => {
  it('ida e volta, só com as chaves do jogo, mesmo com quebras de linha', () => {
    const de = armazem({ ...jogo, 'velhaco.lang': 'es', 'velhaco.dev.anim': '1' }), c = exportar(de);
    const colado = `  ${c.slice(0, 20)}\n${c.slice(20)} `;
    expect(ler(colado)).toEqual(jogo);
    const para = armazem({ 'velhaco.played': '1', 'velhaco.lang': 'en' });
    expect(trazer(para, ler(colado))).toBe(true);
    expect(Object.fromEntries(para.m)).toEqual({ ...jogo, 'velhaco.lang': 'en' });
  });

  it('recusa o que não presta', () => {
    const c = exportar(armazem(jogo));
    for (const ruim of ['', c.slice(0, -5), c.replace('VELHACO1', 'VELHACO2'), c.slice(9), c + '!', 'VELHACO1.' + 'A'.repeat(200001),
      codigo({ 'velhaco.lang': 'pt' }), codigo({ 'velhaco.bank': '-1' }), codigo({ 'velhaco.bank': '9'.repeat(20) }), codigo({ 'velhaco.bank': 5 }),
      codigo({ 'velhaco.col': '[1]' }), codigo({ 'velhaco.bosses': '{}' }), codigo({ 'velhaco.num': 'x' }), codigo(['a'])]) expect(ler(ruim), ruim.slice(0, 80)).toBeNull();
  });

  it('valor absurdo dentro de col e num não quebra os carregadores', () => {
    for (const x of [{ v: 1, cards: 5, decks: 'a', g: null, seen: 7, bosses: [], lossAt: 3 }, { v: 1, decks: { inicial: null }, day: null, backs: 1, sh: 'x' }]) {
      expect(() => clampCol(x)).not.toThrow();
      expect(() => clampNum(x)).not.toThrow();
    }
  });

  it('falha no meio devolve tudo como estava', () => {
    const para = armazem({ 'velhaco.bank': '7', 'velhaco.played': '1' }, 'velhaco.col');
    expect(trazer(para, { 'velhaco.bank': '99', 'velhaco.col': 'novo' })).toBe(false);
    expect(Object.fromEntries(para.m)).toEqual({ 'velhaco.bank': '7', 'velhaco.played': '1' });
  });

  it('apagar leva tudo do jogo e deixa o menu DEV', () => {
    const a = armazem({ ...jogo, 'velhaco.lang': 'es', 'velhaco.dev.anim': '1', outra: 'x' });
    apagar(a);
    expect([...a.m.keys()]).toEqual(['velhaco.dev.anim', 'outra']);
  });
});
