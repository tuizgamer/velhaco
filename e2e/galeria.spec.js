import { test, expect } from '@playwright/test';

// A galeria só existe no build de teste (porta 4174). O build público (4173) não a traz.
const GALERIA = 'http://localhost:4174/galeria.html';

test('a galeria abre sem erro', async ({ page }, info) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  await page.goto(GALERIA);
  await expect(page.locator('#galeria [data-bloco]').first()).toBeVisible();
  await page.screenshot({ path: `test-results/screens/galeria-pt-${info.project.name}.png`, fullPage: true });
  expect(erros).toEqual([]);
});

for (const l of ['pt', 'en', 'es'])
  test(`nenhum texto de peça estoura a caixa em ${l}`, async ({ page }) => {
    await page.goto(GALERIA);
    await page.locator(`[data-lang="${l}"]`).click();
    await expect(page.locator(`[data-lang="${l}"]`)).toHaveAttribute('aria-pressed', 'true');
    const r = await page.evaluate(() => {
      const l = [...document.querySelectorAll('[data-cabe]')];
      return { n: l.length, estouram: l.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.className}: ${e.textContent.slice(0, 30)}`) };
    });
    expect(r.n).toBeGreaterThan(20);
    expect(r.estouram).toEqual([]);
  });

test('o build público não traz a galeria', async ({ page }) => {
  await page.goto('/galeria.html');
  await expect(page.locator('#tela .casa').first()).toBeVisible(); // o preview devolve o index
  await expect(page.locator('#galeria')).toHaveCount(0);
});

test('menu DEV tira e devolve o carimbo, e não existe no build público', async ({ page }) => {
  await page.goto('http://localhost:4174/?semente=TESTE1');
  await expect(page.locator('.carimbo')).toBeVisible();
  await page.locator('.dev summary').click();
  await page.locator('[data-dev="carimbo"]').click();
  await expect(page.locator('.carimbo')).toBeHidden();
  await page.reload();
  await expect(page.locator('.carimbo')).toBeHidden(); // a escolha fica guardada
  await page.locator('.dev summary').click();
  await page.locator('[data-dev="carimbo"]').click();
  await expect(page.locator('.carimbo')).toBeVisible();
  await page.goto('/?semente=TESTE1');
  await expect(page.locator('.casa').first()).toBeVisible();
  await expect(page.locator('.dev')).toHaveCount(0);
});
