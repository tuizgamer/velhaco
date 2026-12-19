import { test, expect } from '@playwright/test';

test('a página abre e as regras rodam', async ({ page }, info) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  await page.goto('/');
  await expect(page.locator('#regras')).toContainText('mão com 5 cartas');
  await page.screenshot({ path: `test-results/screens/base-${info.project.name}.png` });
  expect(erros).toEqual([]);
});
