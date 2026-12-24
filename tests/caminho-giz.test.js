import { describe, it, expect } from 'vitest';
import { trecho } from '../src/telas/mapa.js';

describe('giz do mapa', () => {
  const R = { w: 100, h: 100, r: [10, 20], nos: [[0, 0], [100, 0]] };
  it('vai da beira de um prato à do outro', () => expect(trecho({ ...R, por: [[]] }, 0)).toBe('M10,0C22,0 68,0 80,0'));
  it('passa pelos pontos da rua', () => expect(trecho({ ...R, por: [[[50, 40]]] }, 0)).toMatch(/^M8,6C.+ 50,40C.+ 84,12$/));
});
