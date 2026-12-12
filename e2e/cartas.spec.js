import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Mesma CSP de public/_headers, sem upgrade-insecure-requests (localhost e http).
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
});

test.afterEach(({ page }) => { expect(page.errors).toEqual([]); });

test('cartas px: cores, simbolos e numeros', async ({ page }, testInfo) => {
  await page.goto('/cartas/teste.html');
  await page.locator('body.ok').waitFor();
  await expect(page.locator('.card')).toHaveCount(32);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-cartas-px.png`, fullPage: true });
});

test('cartas px no jogo: mao e tabuleiro', async ({ page }, testInfo) => {
  // jogador que volta: tutorial feito, ficha do baralho vista, animacao pulada, idioma pt
  await page.addInitScript(() => {
    const seed = { 'velhaco.tutdone': '1', 'velhaco.deckseen': '1', 'velhaco.anim': '0', 'velhaco.lang': 'pt', 'velhaco.played': '1', 'velhaco.contraste': '1', 'velhaco.mapintro': '1' };
    for (const [k, v] of Object.entries(seed)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  });
  await page.goto('/');
  await page.locator('#scr').click();
  if (page.viewportSize().width > 900) await page.getByRole('button', { name: 'JOGAR', exact: true }).click(); // desktop: NOVA PARTIDA fica na página JOGAR do livro
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await page.getByRole('button', { name: /^Baralho Inicial/ }).click();
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  expect(await page.locator('#hd .card.px').count()).toBeGreaterThan(0);
  await page.locator('#hd button').filter({ hasNotText: /Pular|Comprar|Coringa|Limpar|Pedra/ }).filter({ has: page.locator('.nm') }).first().click();
  await page.locator('#bd .cell:not(.f)').first().click();
  await expect(page.locator('#bd .cell.f')).toHaveCount(1);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/screens/${testInfo.project.name}-cartas-px-jogo.png`, fullPage: true });
});
