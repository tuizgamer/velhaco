import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Mesma CSP de public/_headers (a Cloudflare a aplica; o vite preview nao). Sem upgrade-insecure-requests (localhost e http).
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
  // jogador que volta: tutorial feito, ficha do baralho vista, animacao pulada, idioma pt
  await page.addInitScript(() => {
    const seed = { 'velhaco.tutdone': '1', 'velhaco.deckseen': '1', 'velhaco.anim': '0', 'velhaco.lang': 'pt', 'velhaco.played': '1', 'velhaco.contraste': '1', 'velhaco.mapintro': '1' };
    for (const [k, v] of Object.entries(seed)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  });
  await page.goto('/');
});

test.afterEach(({ page }) => { expect(page.errors).toEqual([]); });

const toMenu = async page => { await page.locator('#scr').click(); await expect(page.getByRole('button', { name: 'NOVA PARTIDA' })).toBeVisible(); };
const toCfg = async page => { await toMenu(page); await page.getByRole('button', { name: 'CONFIGURAÇÕES' }).click(); };

test('carrega a tela de titulo sem erros nem violacao de CSP', async ({ page }) => {
  await expect(page.getByText('TOQUE PARA COMEÇAR')).toBeVisible();
});

test('nova partida: baralho Inicial, jogar uma carta numa casa', async ({ page }) => {
  await toMenu(page);
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await expect(page.getByText('ESCOLHA O BARALHO')).toBeVisible();
  await page.getByRole('button', { name: /^Baralho Inicial/ }).click();
  await page.getByRole('button', { name: 'JOGAR' }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  const filled = page.locator('#bd .cell.f');
  await expect(filled).toHaveCount(0);
  // carta numerada (acoes como Limpar/Coringa pedem passos extras)
  await page.locator('#hd button').filter({ hasNotText: /Pular|Comprar|Coringa|Limpar|Pedra/ }).filter({ has: page.locator('.nm') }).first().click();
  await page.locator('#bd .cell:not(.f)').first().click();
  await expect(filled).toHaveCount(1);
  await expect(page.locator('#cs')).toHaveAttribute('aria-label', /^1 de /);
});

test('configuracoes: volumes separados de musica e efeitos', async ({ page }) => {
  await toCfg(page);
  await expect(page.getByRole('heading', { name: 'CONFIGURAÇÕES' })).toBeVisible();
  const sfx = page.getByLabel('Efeitos'), mus = page.getByLabel('Música');
  await expect(sfx).toBeVisible();
  await expect(mus).toBeVisible();
  await sfx.fill('3');
  await expect(page.locator('#vp-sfx')).toHaveText('30%');
  await expect(page.locator('#vp-mus')).not.toHaveText('30%');
});

test('Desafios da Velha lista as 6 Velhas', async ({ page }) => {
  await toMenu(page);
  await page.getByRole('button', { name: 'DESAFIOS DA VELHA' }).click();
  await expect(page.locator('.bs')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'JOGAR' })).toHaveCount(6);
});

test('Armazem abre e troca entre as 4 abas', async ({ page }) => {
  await toMenu(page);
  await page.getByRole('button', { name: 'ARMAZÉM' }).click();
  await expect(page.getByRole('tablist')).toBeVisible();
  for (const name of ['Ourives', 'Tipógrafo', 'Brechó', 'Baralheiro']) {
    const tab = page.getByRole('tab', { name });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
  }
  await expect(page.getByRole('tab')).toHaveCount(4);
});

test('idioma: en e es mudam o menu, depois volta para pt', async ({ page }) => {
  await toCfg(page);
  const lang = page.getByRole('button', { name: /^(IDIOMA|LANGUAGE|IDIOMA): / });
  await lang.click(); // pt -> en
  await page.getByRole('button', { name: 'BACK' }).click();
  await expect(page.getByRole('button', { name: 'NEW GAME' })).toBeVisible();
  await page.getByRole('button', { name: 'SETTINGS' }).click();
  await page.getByRole('button', { name: /^LANGUAGE: / }).click(); // en -> es
  await page.getByRole('button', { name: 'VOLVER' }).click();
  await expect(page.getByRole('button', { name: 'NUEVA PARTIDA' })).toBeVisible();
  await page.getByRole('button', { name: 'AJUSTES' }).click();
  await page.getByRole('button', { name: /^IDIOMA: / }).click(); // es -> pt
  await page.getByRole('button', { name: 'VOLTAR' }).click();
  await expect(page.getByRole('button', { name: 'NOVA PARTIDA' })).toBeVisible();
});

test('daltonico: liga o modo e a partida ainda renderiza', async ({ page }) => {
  await toCfg(page);
  await page.getByRole('button', { name: 'DALTÔNICO: OFF' }).click();
  await expect(page.getByRole('button', { name: 'DALTÔNICO: ON' })).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/\bcb\b/);
  await page.getByRole('button', { name: 'VOLTAR' }).click();
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await page.getByRole('button', { name: 'JOGAR' }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#bd .cell').first()).toBeVisible();
  await expect(page.locator('#hd button').first()).toBeVisible();
});
