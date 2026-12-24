// Depois da parada: com uma só fase possível entra direto; com duas, o mapa pergunta (PRD §15.7).
import { describe, expect, it, vi } from 'vitest';
import { createRun } from '../src/engine/index.js';
vi.hoisted(() => { const m = new Map(); globalThis.localStorage ??= { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; });
const { seguirCaminho } = await import('../src/telas/base.js');

const noMapa = fases => {
  const r = createRun('CAMINHO', { deck: 'inicial', specials: [], map: true });
  r.phase = 'map'; r.map.step = 'phase'; r.map.phases[1] = fases;
  return r;
};
describe('caminho depois da parada', () => {
  it('uma fase só: entra nela', () => {
    const r = noMapa([{ k: 'normal' }]), ir = vi.fn();
    seguirCaminho(r, ir);
    expect(r.blind).toBe(1);
    expect(ir).toHaveBeenCalledWith('partida', { run: r });
  });
  it('normal ou difícil: volta ao mapa sem escolher', () => {
    const r = noMapa([{ k: 'normal' }, { k: 'dificil', boss: 'gelo' }]), ir = vi.fn();
    seguirCaminho(r, ir);
    expect(r.blind).toBe(0);
    expect(ir).toHaveBeenCalledWith('mapa', { run: r });
  });
});
