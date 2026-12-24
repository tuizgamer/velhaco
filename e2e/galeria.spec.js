import { test, expect } from '@playwright/test';
import { LANGS } from '../src/content/lang/index.js';

// A galeria só existe no build de teste (porta 4174). O build público (4173) não a traz.
const GALERIA = 'http://localhost:4174/galeria.html';

test('a galeria abre sem erro', async ({ page }, info) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  await page.goto(GALERIA);
  await expect(page.locator('#galeria [data-bloco]').first()).toBeVisible();
  await page.screenshot({ path: `test-results/screens/galeria-pt-${info.project.name}.png`, fullPage: true, timeout: 25_000 });
  expect(erros).toEqual([]);
});

for (const l of Object.keys(LANGS))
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
  await expect(page.locator('#tela h1')).toBeVisible(); // o preview devolve o index
  await expect(page.locator('#galeria')).toHaveCount(0);
});

test('o carimbo nasce desligado, o menu DEV liga, a escolha fica guardada, e no público ele está escondido', async ({ page }) => {
  await page.addInitScript(() => { if (localStorage.getItem('velhaco.dicas') === null) localStorage.setItem('velhaco.dicas', '1'); }); // a prévia nas casas nasce desligada (Opções)
  await page.goto('http://localhost:4174/?semente=TESTE1');
  await expect(page.locator('.carimbo')).toBeHidden(); // desligado por padrão
  await page.locator('.dev > summary').click();
  await expect(page.locator('[data-dev="carimbo"]')).toHaveText('Carimbo: não');
  await page.locator('[data-dev="carimbo"]').click();
  await expect(page.locator('.carimbo')).toBeVisible();
  await page.reload();
  await expect(page.locator('.carimbo')).toBeVisible(); // a escolha fica guardada
  await page.locator('.dev > summary').click();
  await page.locator('[data-dev="carimbo"]').click();
  await expect(page.locator('.carimbo')).toBeHidden();
  await page.goto('/?semente=TESTE1');
  await expect(page.locator('.casa').first()).toBeVisible();
  await expect(page.locator('.carimbo')).toBeHidden(); // no build público
  await page.goto('http://localhost:4174/?semente=TESTE1');
  await page.locator('.dev > summary').click();
  await page.locator('[data-dev="carimbo"]').click();
  await page.locator('.dev > summary').click(); // fecha o menu DEV: aberto, ele cobre o tabuleiro no celular
  // ajuda de campo: sem ela, a carta escolhida não mostra onde cabe nem o resultado, mas ainda joga
  const carta = page.locator('.mao .num').first(), casas = page.locator('.casa');
  await carta.click();
  await casas.nth(4).click();
  await carta.click();
  await expect(page.locator('.fantbox').first()).toBeVisible();
  // cada sinal de giz tem a sua cor, e nenhum é branco como os números
  const cores = await page.evaluate(() => ['mais', 'vezes', 'igual', 'dif', '1'].map(g => {
    const p = document.createElement('span'); p.className = g === '1' ? '' : 'lig'; p.innerHTML = `<i class="gz g-${g}"></i>`;
    document.body.append(p); const c = getComputedStyle(p.firstChild).backgroundColor; p.remove(); return c;
  }));
  expect(new Set(cores).size).toBe(5);
  await page.locator('[data-a="pausa"]').click();
  await page.locator('dialog[open] [data-a="dicas"]').click(); // a ajuda de campo se liga e desliga na Pausa
  await page.keyboard.press('Escape');
  await expect(page.locator('.fantbox')).toHaveCount(0);
  await expect(page.locator('.casa.alvo')).toHaveCount(0);
  await casas.nth(0).click();
  await expect(page.locator('.casa .carta')).toHaveCount(2);
  await page.goto('/?semente=TESTE1');
  await expect(page.locator('.casa').first()).toBeVisible();
  await expect(page.locator('.dev')).toHaveCount(0);
});

test('atalhos do menu DEV abrem cada tela sem erro nem mexer no progresso', async ({ page }) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto('http://localhost:4174/');
  for (const [k, cls] of [['titulo', 'titulo'], ['menu', 'menu'], ['abertura', 'abertura'], ['final', 'final'], ['mapa', 'mapa'], ['mascate', 'mascate'], ['evento', 'evento'], ['vitoria', 'venceu'], ['derrota', 'perdeu'], ['partida', 'partida'], ['risca', 'partida'], ['treino', 'tut']]) {
    await page.locator('.dev > summary').click();
    await page.locator(`[data-ir="${k}"]`).click();
    await expect(page.locator(`#tela .${cls}`).first()).toBeVisible();
  }
  expect(await page.evaluate(() => [localStorage.getItem('velhaco.partida'), localStorage.getItem('velhaco.bank')])).toEqual([null, null]);
  expect(erros).toEqual([]);
});

test('tempos do menu DEV: valem na hora, ficam guardados e voltam ao padrão', async ({ page }) => {
  await page.goto('http://localhost:4174/');
  const abrir = async () => { await page.locator('.dev > summary').click(); await page.locator('.dev-t > summary').click(); };
  const css = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--t-grito'));
  await abrir();
  await page.locator('[data-t="grito"]').fill('0.3');
  await page.locator('[data-t="grito"]').blur();
  expect(await css()).toBe('300ms');
  await page.reload();
  await expect(page.locator('[data-t="grito"]')).toHaveValue('0.3');
  expect(await css()).toBe('300ms');
  await abrir();
  await page.locator('[data-dev="padrao"]').click();
  expect(await css()).toBe('1000ms');
});
