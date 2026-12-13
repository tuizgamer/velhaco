import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Mesmo setup de smoke.spec.js: CSP real de public/_headers e jogador que volta; aqui a coleção (velhaco.col) é semeada por teste.
const CSP = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1].replace(/;?\s*upgrade-insecure-requests/, '');
// jogador que já venceu: nw = vitórias normais; lad = degrau mais alto vencido por baralho
const WON = { v: 1, cards: { ouro: 2, vidro: 2, pedra: 1 }, decks: { inicial: { slots: ['ouro', 'ouro', 'vidro', 'vidro', 'pedra'] } }, sel: 'inicial', bought: {}, day: { d: '', n: 0 }, backs: { own: [], eq: '' }, pend: null, pq: [], nw: 1, lad: { inicial: 4 } };

const open = async (page, col) => {
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error' || /Content Security Policy/i.test(m.text())) page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(String(e)));
  await page.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });
  await page.addInitScript(c => {
    const seed = { 'velhaco.tutdone': '1', 'velhaco.deckseen': '1', 'velhaco.anim': '0', 'velhaco.lang': 'pt', 'velhaco.played': '1', 'velhaco.contraste': '1', 'velhaco.mapintro': '1' };
    for (const [k, v] of Object.entries(seed)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    if (c && localStorage.getItem('velhaco.col') === null) localStorage.setItem('velhaco.col', JSON.stringify(c));
  }, col);
  await page.goto('/');
  await page.locator('#scr').click();
  await jogar(page);
  await expect(page.getByRole('button', { name: 'NOVA PARTIDA' })).toBeVisible();
};
// desktop (tela deitada) usa o livro: o menu tem JOGAR/ARMAZÉM/OPÇÕES e NOVA PARTIDA fica na página JOGAR; o celular mantém o menu de antes
const desk = page => page.viewportSize().width > 900;
const jogar = async page => { if (desk(page)) await page.getByRole('button', { name: 'JOGAR', exact: true }).click(); };
test.afterEach(({ page }) => { expect(page.errors).toEqual([]); });
const shot = (page, testInfo, name) => page.screenshot({ path: `test-results/screens/${testInfo.project.name}-${name}.png`, fullPage: true });
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('velhaco.run')));

test('sem vitória: Feira sem fim trancada com o motivo e sem seletor de degrau', async ({ page }, testInfo) => {
  await open(page, null);
  const b = page.getByRole('button', { name: 'FEIRA SEM FIM' });
  await expect(b).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByText('Vença uma partida para abrir.')).toBeVisible();
  await shot(page, testInfo, 'feira-menu-trancada');
  await b.click({ force: true }); // aria-disabled: o Playwright esperaria habilitar
  await expect(page.getByRole('button', { name: 'NOVA PARTIDA' })).toBeVisible(); // continua na página JOGAR (no celular, o menu)
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await expect(page.getByText('ESCOLHA O BARALHO')).toBeVisible();
  await expect(page.getByText('LADEIRA', { exact: true })).toHaveCount(0);
});

test('depois da 1a vitória: seletor de degrau com a lista de regras e partida no degrau escolhido', async ({ page }, testInfo) => {
  await open(page, WON);
  await page.getByRole('button', { name: 'NOVA PARTIDA' }).click();
  await expect(page.getByText('LADEIRA', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Degrau 5', exact: true })).toHaveAttribute('aria-pressed', 'true'); // padrão = o mais alto aberto
  await expect(page.getByRole('button', { name: 'Degrau 6', exact: true })).toHaveCount(0);
  await expect(page.getByText('Metas +30% (no lugar dos +15%)')).toBeVisible();
  await expect(page.getByText('Juros do fim da fase pela metade')).toBeVisible();
  await shot(page, testInfo, 'ladeira-baralho');
  await page.getByRole('button', { name: 'Degrau 2', exact: true }).click();
  await expect(page.getByText('Metas +15%')).toBeVisible();
  await expect(page.getByText('−1 descarte por fase')).toHaveCount(0);
  await page.getByRole('button', { name: 'Degrau 5', exact: true }).click();
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  await expect(page.locator('#st .ldh')).toHaveText('LADEIRA 5');
  expect((await saved(page)).lad).toBe(5);
  await shot(page, testInfo, 'ladeira-hud');
});

test('Feira sem fim: abre depois da vitória, mesma escolha de baralho, sem degrau', async ({ page }, testInfo) => {
  await open(page, WON);
  await shot(page, testInfo, 'feira-menu-aberta');
  await page.getByRole('button', { name: 'FEIRA SEM FIM' }).click();
  await expect(page.getByRole('heading', { name: 'FEIRA SEM FIM: ESCOLHA O BARALHO' })).toBeVisible();
  await expect(page.getByText('LADEIRA', { exact: true })).toHaveCount(0);
  await shot(page, testInfo, 'feira-baralho');
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: 'ENTRAR NA PARTIDA' }).click();
  await expect(page.locator('#scr')).toBeHidden();
  await expect(page.locator('#st')).toContainText('∞');
  const r = await saved(page);
  expect(r.endless).toBe(true);
  expect(r.lad).toBe(0);
});
