import { describe, it, expect } from 'vitest';
import { findShapes, scoreShape } from '../src/engine/index.js';

// Casos de ouro do PRD §6.8: a conta completa de cada forma. Se um deles mudar, a pontuação do jogo mudou.
const S = { '●': 'a', '▲': 'b', '■': 'c', '◆': 'd' };
const carta = x => (x === '.' ? null : x[1] === '>' ? { c: x[0], a: 'skip' } : { c: x[0], s: S[x[1]], n: +x[2], ...(x[3] ? { e: { V: 'vidro', O: 'ouro' }[x[3]] } : {}) });
const pontos = (mesa, forma, { nivel = 0, mods = [], lv } = {}) => {
  const B = mesa.trim().split(/\s+/).map(carta), n = Math.sqrt(B.length);
  const r = scoreShape(B, n, findShapes(B, n).find(f => f.k === forma), nivel, mods, { lv });
  return [r.chips, r.mult, r.pts, r.coins];
};
const diagonal = 'R●5 . .  . R▲2 .  . . R■4';

describe('casos de ouro', () => {
  it.each([
    [1, '. . .  . . .  R●5 R▲2 R■4', 'Linha de 3', {}, [11, 3, 33, 0]],
    [2, '. . .  . . .  B▲3 G▲4 Y▲5', 'Linha de 3', {}, [60, 2, 120, 0]],
    [3, '. . .  . . .  R●4 G▲4 B■4', 'Linha de 3', {}, [24, 2, 48, 0]],
    [4, '. . .  . . .  R▲2 R▲3 R▲4', 'Linha de 3', {}, [76, 3, 228, 0]],
    [5, '. . .  . G●6 .  G●2 G■6 G▲3', 'T', {}, [66, 3, 198, 0]],
    [6, '. . .  R●1 R▲2 .  R◆4 R■3 .', 'Quadrado', {}, [30, 4, 120, 0]],
    [7, '. . .  R●1 R▲2 .  . R■3 R◆4', 'Z', {}, [35, 4, 140, 0]],
    [8, '. . .  . . .  R●2 G▲5 B■8', 'Contraste', {}, [45, 4, 180, 0]],
    [9, diagonal, 'Linha de 3', { mods: ['diag', 'centro'] }, [82, 3, 246, 0]],
    [10, diagonal, 'Linha de 3', { mods: ['centro', 'diag'] }, [52, 3, 156, 0]],
    [11, '. . .  . . .  R●5 R▲2 R■4', 'Linha de 3', { nivel: 1 }, [11, 4, 44, 0]],
    [12, '. . .  . . .  R●5V R▲2O R■4', 'Linha de 3', {}, [11, 6, 66, 1]],
    [13, '. . .  . . .  R●5 R▲2 R■4', 'Linha de 3', { lv: { Linha: 2 } }, [31, 5, 155, 0]],
    [14, '. . . .  . . . .  . . . .  R●1 R▲2 R■3 R◆4', 'Linha de 4', {}, [30, 3, 90, 0]],
    [15, '. . .  . . .  B▲3 G▲0 Y▲5', 'Linha de 3', {}, [15, 2, 30, 0]],
    [16, '. . .  . . .  R●5 R> R■4', 'Linha de 3', {}, [9, 3, 27, 0]],
  ])('caso %i', (_, mesa, forma, opts, esperado) => expect(pontos(mesa, forma, opts)).toEqual(esperado));
});
