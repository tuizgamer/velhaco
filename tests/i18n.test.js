import { describe, it, expect } from 'vitest';
import { t, setLang, getLang, DICT } from '../src/i18n.js';

const vars = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();

describe('i18n', () => {
  it('pt, en e es têm exatamente as mesmas chaves e placeholders', () => {
    const keys = Object.keys(DICT.pt).sort();
    for (const l of ['en', 'es']) {
      expect(Object.keys(DICT[l]).sort()).toEqual(keys);
      for (const k of keys) expect(vars(DICT[l][k]), `${l}:${k}`).toBe(vars(DICT.pt[k]));
    }
  });
  it('t cai para pt e depois para a chave; idioma padrão é pt', () => {
    expect(getLang()).toBe('pt');
    setLang('xx');
    expect(t('m.new')).toBe('NOVA PARTIDA');
    expect(t('nao.existe')).toBe('nao.existe');
    setLang('en');
    expect(t('m.bank', { n: 3 })).toBe('BANK: T$3');
    setLang('pt');
  });
});
