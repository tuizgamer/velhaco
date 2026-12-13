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

// desktop (tela deitada) usa o livro: o menu tem JOGAR/ARMAZÉM/OPÇÕES e NOVA PARTIDA fica na página JOGAR; o celular mantém o menu de antes
const desk = page => page.viewportSize().width > 900;
const jogar = async page => { if (desk(page)) await page.getByRole('button', { name: 'JOGAR', exact: true }).click(); };
// Caderno: no livro, pela etiqueta Números da página direita; no celular, pelo botão CADERNO
const abreCaderno = page => page.getByRole('button', { name: desk(page) ? 'Números' : 'CADERNO', exact: true }).click();
const toCaderno = async page => {
  await page.locator('#scr').click();
  await abreCaderno(page);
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
  await expect(page.getByRole('button', { name: desk(page) ? 'JOGAR' : 'NOVA PARTIDA', exact: true })).toBeVisible();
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
  await jogar(page);
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  await page.locator('#mn').click();
  await abreCaderno(page);
  await expect(page.locator('.nbr', { hasText: 'Partidas começadas' })).toContainText('1');
  await page.getByRole('tab', { name: 'Compêndio' }).click();
  await expect(page.locator('.cpl .cpr:not(.un)').first()).toBeVisible();
});

// ---- E4 3/3: Conquistas e desbloqueio de Trapaças ----
const seedCol = (page, col) => page.evaluate(c => localStorage.setItem('velhaco.col', JSON.stringify(c)), col);

test('caderno: aba Conquistas lista as 20, todas por conquistar', async ({ page }, testInfo) => {
  await toCaderno(page);
  const tabs = page.getByRole('tab');
  await expect(tabs.nth(0)).toHaveText('Números');
  await expect(tabs.nth(1)).toHaveText('Conquistas');
  await expect(tabs.nth(2)).toHaveText('Compêndio');
  await page.getByRole('tab', { name: 'Conquistas' }).click();
  await expect(page.getByRole('tab', { name: 'Conquistas' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#nbtab-p .cpl .cpr')).toHaveCount(20);
  await expect(page.locator('#nbtab-p .cpr.aok')).toHaveCount(0);
  await expect(page.locator('.nbn').first()).toContainText('0 de 20 conquistas');
  await expect(page.locator('.cpr', { hasText: 'Cascata 3' })).toContainText('Prêmio: T$5');
  await expect(page.locator('.cpr', { hasText: 'Degrau 8' })).toContainText('verso Cume');
  await shot(page, testInfo, 'conquistas');
});

test('caderno: estado salvo mostra conquistas ganhas e progresso das Velhas (lixo e ignorado)', async ({ page }, testInfo) => {
  await seedCol(page, { v: 1, ach: ['win8', 'casc3', 'lad8', 'xx-lixo'], unl: ['mono', 'zzz'], backs: { own: ['cume', 'luto'], eq: '' } });
  await page.evaluate(() => localStorage.setItem('velhaco.bosses', JSON.stringify(['gelo', 'reta', 'eclipse', 'lixo'])));
  await page.reload();
  await toCaderno(page);
  await page.getByRole('tab', { name: 'Conquistas' }).click();
  await expect(page.locator('.nbn').first()).toContainText('3 de 20 conquistas');
  await expect(page.locator('#nbtab-p .cpr.aok')).toHaveCount(3);
  await expect(page.locator('.cpr', { hasText: '3 Velhas' })).toContainText('3 de 3');
  await expect(page.locator('.cpr', { hasText: 'As 6 Velhas' })).toContainText('3 de 6');
  await expect(page.locator('.cpr.aok', { hasText: 'Degrau 8' })).toContainText('Conquistada');
  await shot(page, testInfo, 'conquistas-ganhas');
});

test('compendio: Trapacas trancadas mostram "?" e a dica; a liberada some da lista de trancadas', async ({ page }, testInfo) => {
  await seedCol(page, { v: 1, unl: ['mono'] });
  await page.reload();
  await toCaderno(page);
  await page.getByRole('tab', { name: 'Compêndio' }).click();
  await page.getByRole('tab', { name: 'Trapaças', exact: true }).click();
  const locked = page.locator('.cpl .cpr.un', { hasText: 'Trancada' });
  await expect(locked).toHaveCount(8); // 9 trancadas - mono liberada
  await expect(locked.first().locator('.cpg')).toHaveText('?');
  await expect(page.locator('.cpr', { hasText: 'Faça um Contraste.' })).toBeVisible();
  await expect(page.locator('.cpr', { hasText: 'Faça uma forma Mono' })).toHaveCount(0);
  await page.getByRole('heading', { name: 'Família' }).first().evaluate(e => e.scrollIntoView({ block: 'start' }));
  await shot(page, testInfo, 'compendio-trapacas-trancadas');
});

test('Tipografo: verso exclusivo ganho aparece, sem preco, e pode ser equipado', async ({ page }, testInfo) => {
  await seedCol(page, { v: 1, ach: ['lad8'], backs: { own: ['cume'], eq: '' } });
  await page.reload();
  await page.locator('#scr').click();
  await page.getByRole('button', { name: 'ARMAZÉM', exact: true }).click();
  await page.getByRole('tab', { name: 'Tipógrafo' }).click();
  const row = page.locator('.bs', { hasText: 'Cume' });
  await expect(row).toContainText('Verso exclusivo de conquista.');
  await expect(row).not.toContainText('T$');
  await expect(page.locator('.bs', { hasText: 'Luto' })).toHaveCount(0); // ainda nao ganho
  await row.getByRole('button', { name: 'EQUIPAR' }).click();
  await expect(page.locator('.bs', { hasText: 'Cume' }).getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, testInfo, 'tipografo-exclusivo');
});

test('aviso de conquista no canto: aparece sem bloquear e some em 2 s', async ({ page }) => {
  await seedCol(page, { v: 1 });
  await page.evaluate(() => localStorage.setItem('velhaco.bosses', JSON.stringify(['gelo', 'reta', 'eclipse']))); // 3 Velhas ja vencidas: a conquista "3 Velhas" fica a vista
  await page.reload();
  await page.locator('#scr').click();
  await jogar(page);
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await page.locator('#hd button').filter({ hasNotText: /Pular|Comprar|Coringa|Limpar|Pedra/ }).filter({ has: page.locator('.nm') }).first().click();
  await page.locator('#bd .cell:not(.f)').first().click();
  const toast = page.locator('#toasts .toast');
  await expect(toast).toContainText('Conquista à vista: 3 Velhas');
  await expect(page.locator('#toasts')).toHaveAttribute('aria-live', 'polite');
  await expect(page.locator('#bd .cell.f')).toHaveCount(1); // o jogo continua jogavel com o aviso na tela
  await expect(toast).toHaveCount(0, { timeout: 4000 });
  expect(await page.evaluate(() => (JSON.parse(localStorage.getItem('velhaco.col')).ach || []).length)).toBe(0); // so ao fim da partida
});
