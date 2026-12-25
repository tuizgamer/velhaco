// Campos da partida: os à venda no Tipógrafo e o prêmio (Dona Risca), só com a conquista. Valor estranho no disco vira vazio.
import { test, expect } from 'vitest';
import { clamp, fresh } from '../src/meta/colecao.js';
import { buyField, equipField } from '../src/meta/armazem.js';
import { ECO } from '../src/content/economy.js';

const ganha = () => ({ ...fresh(), ach: ['risca'] });

test('equipa e tira com a conquista; sem ela nada muda', () => {
  const eq = equipField(ganha(), 'risca');
  expect(eq.campo).toBe('risca');
  expect(clamp(eq).campo).toBe('risca');
  expect(equipField(eq, 'risca').campo).toBe('');
  expect(equipField(fresh(), 'risca').campo).toBe('');
});

test('valor adulterado, conquista que falta e coleção antiga', () => {
  expect(clamp({ ...fresh(), campo: 'risca' }).campo).toBe('');
  for (const campo of ['outro', true, 1, { a: 1 }, null]) expect(clamp({ ...ganha(), campo }).campo).toBe('');
  const antiga = ganha();
  delete antiga.campo;
  expect(clamp(antiga).campo).toBe('');
});

test('campos à venda: preço, compra, troca e volta ao chão da rua', () => {
  expect(ECO.FIELD_PRICE).toEqual({ lousa: 150, pano: 200, cordel: 250, caju: 200, barco: 200, quintal: 200 });
  expect(buyField(fresh(), 'lousa', 149).why).toBe('coins');
  for (const id of ['risca', 'xx', 'toString']) expect(buyField(ganha(), id, 999).why).toBe('nosale');
  expect(equipField(fresh(), 'lousa').campo).toBe('');
  const { st, cost } = buyField(ganha(), 'lousa', 150);
  expect(cost).toBe(150);
  expect(st.campo).toBe(''); // comprar não troca o campo em uso
  expect(buyField(st, 'lousa', 999).why).toBe('owned');
  const eq = equipField(st, 'lousa');
  expect(clamp(JSON.parse(JSON.stringify(eq)))).toMatchObject({ campo: 'lousa', campos: ['lousa'] });
  expect(equipField(eq, 'risca').campo).toBe('risca');
  expect(equipField(eq, 'lousa').campo).toBe('');
});

test('campo adulterado: nada de graça, repetido nem desconhecido', () => {
  expect(clamp({ ...fresh(), campo: 'cordel' }).campo).toBe('');
  expect(clamp({ ...fresh(), campos: ['pano', 'pano', 'risca', 'toString', 5, null], campo: 'pano' })).toMatchObject({ campos: ['pano'], campo: 'pano' });
  for (const campos of ['lousa', { 0: 'lousa' }, 7, null]) expect(clamp({ ...fresh(), campos }).campos).toEqual([]);
});
