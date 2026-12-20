import { describe, it, expect } from 'vitest';
import { VOZES, vozDe } from '../src/som/efeitos.js';

const PENTA = [0, 3, 5, 7, 10];
describe('Vozes da gralha', () => {
  it('são 10, e todas as notas ficam na pentatônica de lá menor', () => {
    expect(VOZES).toHaveLength(10);
    for (const v of VOZES)
      for (const n of [...(v.notas ?? []), ...(v.pool ?? []), v.final ?? 0].map(x => [].concat(x)[0]))
        expect(PENTA).toContain(((n % 12) + 12) % 12);
  });
  it('a mesma frase soa sempre igual, e cada pontuação escolhe seu grupo', () => {
    expect(vozDe('Olá, freguês')).toBe(vozDe('Olá, freguês'));
    expect(VOZES[vozDe('Vai ficar aí?')].nome).toBe('Pergunta');
    expect(['Risada', 'Espanto', 'Cantoria', 'Pressa']).toContain(VOZES[vozDe('Olha só!')].nome);
    expect(['Conversa', 'Afirmação', 'Cochicho', 'Resmungo', 'Pregão']).toContain(VOZES[vozDe('Bom dia')].nome);
  });
});
