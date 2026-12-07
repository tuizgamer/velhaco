import { describe, it, expect, vi } from 'vitest';
vi.mock('../src/content/desbloqueios.js', async orig => ({ ...(await orig()), MODS_LOCK: false }));
const CON = await import('../src/meta/conquistas.js');
const COL = await import('../src/meta/colecao.js');
const { createRun, openShop } = await import('../src/engine/index.js');

describe('MODS_LOCK = false: tudo liberado como antes', () => {
  it('sem opção pool e nada aparece trancado', () => {
    const col = COL.fresh();
    expect(CON.poolOpts(col)).toEqual({});
    expect(CON.locked(col, 'mono')).toBe(false);
    const r = createRun('NL', CON.poolOpts(col));
    expect(r.pool).toBeNull();
    openShop(r);
    expect(r.offer.length).toBeGreaterThan(0);
  });
});
