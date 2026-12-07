import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Mesmo setup de smoke.spec.js: CSP real de public/_headers e jogador que volta.
const CSP = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].replace(/;?\s*upgrade-insecure-requests/, '');

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Content Security Policy/i.test(m.text())) page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(String(e)));
  await page.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });
  await page.addInitScript(() => {
    const seed = { 'velhaco.tutdone': '1', 'velhaco.deckseen': '1', 'velhaco.anim': '0', 'velhaco.lang': 'pt', 'velhaco.played': '1', 'velhaco.contraste': '1', 'velhaco.mapintro': '1' };
    for (const [k, v] of Object.entries(seed)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  });
  await page.goto('/');
});

test.afterEach(({ page }) => { expect(page.errors).toEqual([]); });

const toCaderno = async page => {
  await page.locator('#scr').click();
  await page.getByRole('button', { name: 'CADERNO' }).click();
  await expect(page.getByRole('heading', { name: 'CADERNO' })).toBeVisible();
};
const shot = (page, testInfo, name) => page.screenshot({ path: `test-results/screens/${testInfo.project.name}-${name}.png`, fullPage: true });

test('caderno: abas Numeros e Compendio, grupos e abas internas', async ({ page }, testInfo) => {
  await toCaderno(page);
  await expect(page.getByRole('tab', { name: 'Números' })).toHaveAttribute('aria-selected', 'true');
  for (const g of ['Geral', 'Recordes', 'Jogo', 'Escolhas', 'Economia']) await expect(page.getByRole('heading', { name: g, exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Apagar meus números' })).toBeVisible();
  await shot(page, testInfo, 'numeros');

  await page.getByRole('tab', { name: 'Compêndio' }).click();
  await page.getByRole('heading', { name: 'Especiais' }).evaluate(e => e.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-compendio-especiais.png` });
  await page.evaluate(() => document.getElementById('scr').scrollTo(0, 0));
  await expect(page.getByRole('tab', { name: 'Compêndio' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Cartas' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.cpr.un').first()).toBeVisible();
  await shot(page, testInfo, 'compendio');

  for (const k of ['Formas', 'Trapaças', 'Velhas', 'Baralhos', 'Cartas']) {
    await page.getByRole('tab', { name: k, exact: true }).click();
    await expect(page.getByRole('tab', { name: k, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.cpl .cpr').first()).toBeVisible();
  }
  await page.getByRole('tab', { name: 'Trapaças' }).click();
  await shot(page, testInfo, 'compendio-trapacas');
  await page.getByRole('button', { name: 'VOLTAR' }).click();
  await expect(page.getByRole('button', { name: 'NOVA PARTIDA' })).toBeVisible();
});

test('caderno: apagar meus numeros pede confirmacao', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('velhaco.num', JSON.stringify({ v: 1, g: { started: 3, won: 2 }, seen: { deck: ['mono'] } })));
  await page.reload();
  await toCaderno(page);
  const started = page.locator('.nbr', { hasText: 'Partidas começadas' });
  await expect(started).toContainText('3');
  await page.getByRole('button', { name: 'Apagar meus números' }).click();
  await page.getByRole('button', { name: 'CANCELAR' }).click();
  await expect(started).toContainText('3');
  await page.getByRole('button', { name: 'Apagar meus números' }).click();
  await page.getByRole('button', { name: 'SIM' }).click();
  await expect(page.locator('.nbr', { hasText: 'Partidas começadas' })).toContainText('0');
  expect(await page.evaluate(() => localStorage.getItem('velhaco.num'))).toBeNull();
});

test('compendio: cartas que apareceram na mao ficam vistas e a partida conta como comecada', async ({ page }) => {
  await page.locator('#scr').click();
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await page.getByRole('button', { name: 'JOGAR' }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  await page.locator('#mn').click();
  await page.getByRole('button', { name: 'CADERNO' }).click();
  await expect(page.locator('.nbr', { hasText: 'Partidas começadas' })).toContainText('1');
  await page.getByRole('tab', { name: 'Compêndio' }).click();
  await expect(page.locator('.cpl .cpr:not(.un)').first()).toBeVisible();
});
