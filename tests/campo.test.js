// O campo de prêmio (Dona Risca): só com a conquista, e valor estranho no disco vira vazio.
import { test, expect } from 'vitest';
import { clamp, fresh } from '../src/meta/colecao.js';
import { equipField } from '../src/meta/armazem.js';

const ganha = () => ({ ...fresh(), ach: ['risca'] });

test('equipa e tira com a conquista; sem ela nada muda', () => {
  const eq = equipField(ganha());
  expect(eq.campo).toBe('risca');
  expect(clamp(eq).campo).toBe('risca');
  expect(equipField(eq).campo).toBe('');
  expect(equipField(fresh()).campo).toBe('');
});

test('valor adulterado, conquista que falta e coleção antiga', () => {
  expect(clamp({ ...fresh(), campo: 'risca' }).campo).toBe('');
  for (const campo of ['outro', true, 1, { a: 1 }, null]) expect(clamp({ ...ganha(), campo }).campo).toBe('');
  const antiga = ganha();
  delete antiga.campo;
  expect(clamp(antiga).campo).toBe('');
});
