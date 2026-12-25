import { describe, it, expect } from 'vitest';
import { readFileSync, globSync } from 'node:fs';
import { SFX, sound, snd, variar } from '../src/som/efeitos.js';

describe('Efeitos sonoros', () => {
  it('todo som que uma tela pede existe na tabela', () => {
    const pedidos = globSync('src/{main,dev,telas/*}.js').flatMap(f => [...readFileSync(f, 'utf8').matchAll(/snd\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/(?<![=!]= )'([a-z]+)'/g)].map(x => x[1])));
    expect(pedidos.length).toBeGreaterThan(30);
    for (const k of new Set(pedidos)) expect(k === 'folha' || k in SFX, k).toBe(true);
  });
  it('com mais de um jeito, nunca repete o mesmo duas vezes seguidas e usa todos', () => {
    for (const [k, x] of Object.entries(SFX)) {
      const v = Array.from({ length: 60 }, () => variar(k));
      expect(new Set(v).size, k).toBe(x.jeitos.length);
      if (x.jeitos.length > 1) v.slice(1).forEach((n, i) => expect(n).not.toBe(v[i]));
    }
  });
  it('conta o pedido mesmo sem áudio: é o que cala o toque comum por cima da ação', () => {
    const n = sound.n;
    snd('buy');
    expect(sound.n).toBe(n + 1);
  });
});
