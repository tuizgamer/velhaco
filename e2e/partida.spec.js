import { test, expect } from '@playwright/test';

const shot = (page, nome, info) => page.screenshot({ path: `test-results/screens/${nome}-${info.project.name}.png` });
const vigiar = page => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  return erros;
};
const abrir = async (page, q = '?semente=TESTE1') => {
  await page.goto('/' + q);
  await expect(page.locator('.casa').first()).toBeVisible();
};
const mao = page => page.locator('.mao button.carta');
const jogadas = page => page.locator('.cont.jog b');
// escolhe a primeira carta numerada da mão e devolve o índice dela
async function numerada(page) {
  const h = await mao(page).evaluateAll(cs => cs.findIndex(c => c.classList.contains('num') && c.getAttribute('aria-disabled') !== 'true'));
  expect(h).toBeGreaterThanOrEqual(0);
  await mao(page).nth(h).click();
  return h;
}

test('abre sem erro e mostra a mão cheia', async ({ page }, info) => {
  const erros = vigiar(page);
  await abrir(page);
  await expect(mao(page)).toHaveCount(5);
  await shot(page, 'partida-inicio', info);
  expect(erros).toEqual([]);
});

test('cada carta é uma jogada: gasta 1, a mão volta a 5 e não há desfazer', async ({ page }) => {
  await abrir(page);
  await expect(jogadas(page)).toHaveText('12');
  await numerada(page);
  await page.locator('.casa.alvo').first().click();
  await expect(jogadas(page)).toHaveText('11');
  await expect(mao(page)).toHaveCount(5);
  await expect(page.locator('.casa .carta')).toHaveCount(1);
  await expect(page.locator('[data-a="undo"], button.carimbo')).toHaveCount(0);
});

test('o carimbo bate sozinho quando a carta fecha uma forma', async ({ page }, info) => {
  await abrir(page);
  let fechou = false;
  for (let k = 0; k < 12 && !fechou; k++) {
    for (let h = 0; h < 5 && !fechou; h++) { // procura uma carta que pontue
      await mao(page).nth(h).click();
      const certa = page.locator('.casa.alvo:has(.fpts)');
      if (await certa.count()) {
        // guarda o instante da batida, que dura menos que uma espera do teste
        await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('.carimbo.bate')) window.bateu = document.querySelector('.previa .conta').textContent; }).observe(document.body, { childList: true, subtree: true }));
        await certa.first().click();
        await page.screenshot({ path: `test-results/screens/partida-carimbo-${info.project.name}.png` });
        fechou = true;
      } else await page.keyboard.press('Escape');
    }
    if (!fechou) { await numerada(page); await page.locator('.casa.alvo').first().click(); await expect(page.locator('.partida.anim')).toHaveCount(0); }
  }
  expect(fechou).toBe(true);
  expect(await page.evaluate(() => window.bateu)).toMatch(/= \d+/);
  // 432 pontos já batem as metas das fases 1 (90) e 2 (270): as duas passam na mesma jogada
  await expect(page.locator('.fasefim')).toContainText('Fases 1 a 2 completas');
  await shot(page, 'partida-duas-fases', info);
  await page.locator('[data-a="prox"]').click();
  await expect(page.locator('.barra span')).toHaveText('FASE 3/8');
});

test('joga até o fim da fase ou da partida', async ({ page }, info) => {
  test.setTimeout(180_000);
  const erros = vigiar(page);
  await abrir(page);
  let cartas = 0, tirou = false;
  for (let k = 0; k < 120; k++) {
    await expect(page.locator('.partida.anim')).toHaveCount(0, { timeout: 15_000 });
    if ((await page.locator('.fim').count()) || (await page.locator('[data-a="prox"]').count())) break;
    if (!tirou && cartas >= 3 && (await page.locator('.mao .num[aria-disabled="false"]').count())) { // captura com uma carta escolhida e os fantasmas à vista
      await numerada(page);
      await expect(page.locator('.fant').first()).toBeVisible();
      await shot(page, 'partida-meio', info);
      await page.keyboard.press('Escape');
      tirou = true;
    }
    let jogou = false;
    const n = await mao(page).count();
    for (let h = 0; h < n && !jogou; h++) {
      if ((await mao(page).nth(h).getAttribute('aria-disabled')) === 'true') continue;
      await mao(page).nth(h).click();
      if (await page.locator('.casa.alvo').count()) {
        await page.locator('.casa.alvo').first().click();
        jogou = true;
        cartas++;
      } else await mao(page).nth(h).click(); // sem casa para esta carta: solta
    }
    if (!jogou) { // tabuleiro cheio: descarta
      await mao(page).first().click();
      await page.locator('[data-a="desc"]').click();
    }
  }
  await expect(page.locator('.fim, [data-a="prox"]').first()).toBeVisible();
  expect(tirou).toBe(true);
  expect(erros).toEqual([]);
});

for (const [w, h] of [[360, 640], [390, 844]])
  for (const velha of [false, true])
    test(`cabe em ${w}x${h}${velha ? ' com a Velha do Gelo' : ''}`, async ({ page }, info) => {
      await page.setViewportSize({ width: w, height: h });
      await abrir(page, '?semente=TESTE1' + (velha ? '&velha=gelo' : ''));
      const m = await page.evaluate(() => ({
        sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth,
        fundo: document.querySelector('.acoes').getBoundingClientRect().bottom,
        pequenos: [...document.querySelectorAll('button, .casa, .tamp:not(.vazia)')].map(e => ({ e: e.className || e.tagName, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width && r.height && (r.width < 43.9 || r.height < 43.9)).map(({ e, r }) => `${e} ${r.width}x${r.height}`),
      }));
      expect(m.sh).toBeLessThanOrEqual(m.ih);
      expect(m.sw).toBeLessThanOrEqual(m.iw);
      expect(m.fundo).toBeLessThanOrEqual(m.ih);
      expect(m.pequenos).toEqual([]);
      if (w === 390) {
        const b = await page.locator('.tabuleiro').boundingBox();
        expect(b.width / w).toBeGreaterThanOrEqual(0.86);
        expect(b.width / w).toBeLessThanOrEqual(0.9);
      }
      await shot(page, `partida-${w}${velha ? '-velha' : ''}`, info);
    });

for (const [w, h, velha] of [[1920, 1080, false], [1920, 1080, true], [1366, 650, true], [1024, 768, true]])
  for (const lang of w === 1920 ? ['pt'] : ['pt', 'en', 'es'])
    test(`computador ${w}x${h}${velha ? ' com Velha' : ''} (${lang})`, async ({ page }, info) => {
      await page.setViewportSize({ width: w, height: h });
      await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
      await abrir(page, '?semente=TESTE1' + (velha ? '&velha=gelo' : ''));
      await numerada(page);
      await page.locator('.casa.alvo').first().click();
      await numerada(page);
      await shot(page, `computador-${w}${velha ? '-velha' : ''}-${lang}`, info);
      const m = await page.evaluate(() => {
        const r = s => document.querySelector(s)?.getBoundingClientRect(), tab = r('.tabuleiro'), mao = r('.mao');
        const lados = ['.placa', '.velha-l', '.tamps', '.gralha', '.previa', '.carimbo', '.desc .marcas', '.bt.desc', '.baralho', '.aj'].flatMap(s => (r(s) ? [[s, r(s)]] : []));
        return {
          rola: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
          tab: tab.height / innerHeight, quadrado: Math.abs(tab.width - tab.height) < 1, casa: r('.casa').width, carta: r('.mao .carta').width, mao: mao.bottom <= innerHeight && mao.top >= tab.bottom,
          largos: lados.filter(([, b]) => b.width > innerWidth * 0.25).map(([s]) => s),
          batem: lados.filter(([, b]) => (b.right > tab.left && b.left < tab.right) || b.bottom > mao.top).map(([s]) => s),
          jogEmCima: r('.cont.jog').top >= 0 && r('.cont.jog').bottom <= tab.top, saco: r('.cont.desc').bottom <= r('.bt.desc').top + 1 && r('.cont.desc').right <= r('.baralho').left,
          cortados: [...document.querySelectorAll('.placa, .velha-l span + span, .gralha, .previa, .cont.desc')].filter(e => e.scrollHeight > e.clientHeight + 2).map(e => e.className || e.textContent),
          estouram: [...document.querySelectorAll('.partida [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent),
        };
      });
      expect(m).toMatchObject({ rola: false, quadrado: true, mao: true, largos: [], batem: [], jogEmCima: true, saco: true, cortados: [], estouram: [] });
      expect(m.tab).toBeCloseTo(0.6, 2);
      if (w === 1920) {
        expect(m.casa).toBeGreaterThan(205);
        expect(m.carta).toBeCloseTo(150, -1);
      }
    });

test('joga uma carta só com o teclado', async ({ page }) => {
  await abrir(page);
  const h = await mao(page).evaluateAll(cs => cs.findIndex(c => c.classList.contains('num')));
  await page.keyboard.press(String(h + 1));
  await expect(mao(page).nth(h)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.casa[tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.casa[data-i="1"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(jogadas(page)).toHaveText('11');
  await expect(page.locator('.casa[data-i="1"] .carta')).toHaveCount(1);
  await expect(page.locator('.casa[data-i="1"]')).toBeFocused(); // o foco não se perde ao redesenhar
});

for (const lang of ['pt', 'en', 'es'])
  test(`nenhum texto da partida estoura em 360 (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.addInitScript(l => localStorage.setItem('velhaco.lang', l), lang);
    await abrir(page, '?semente=TESTE1&velha=gelo');
    const r = await page.evaluate(() => [...document.querySelectorAll('.partida [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 4).map(e => e.textContent));
    expect(r).toEqual([]);
  });
