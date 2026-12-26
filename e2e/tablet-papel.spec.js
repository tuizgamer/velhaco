// Telas fora da partida em tablet (VEL-165): em pé e deitado, cada uma cabe, sem alvo menor que 44 px nem texto estourado.
import { test, expect } from '@playwright/test';

const EM_PE = [[600, 880], [810, 1006], [1024, 1292]], DEITADO = [[1024, 698], [1194, 760]];
const SETE = ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca'];
const COL = { v: 1, cards: { ouro: 5, vidro: 4, pedra: 2 }, decks: { fe: { slots: [] } }, sel: 'inicial', lad: { inicial: 8 } };
const ROTAS = { menu: [], baralhos: ['baralhos'], desafios: ['desafios'], armazem: ['armazem'], mesa: ['armazem', 'mesa'], caderno: ['caderno'], ajuda: ['ajuda'], opcoes: ['opcoes'], progresso: ['opcoes', 'progresso'], sobre: ['opcoes', 'sobre'], recompensa: ['recompensa'], presente: ['recompensa'] };
const a = (page, v) => page.locator(`[data-a="${v}"]`);

test.use({ viewport: { width: 810, height: 1006 } });
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'tablet é toque: só o projeto phone');
  await page.addInitScript(g => { sessionStorage.setItem('velhaco.titulo', '1'); for (const [k, v] of Object.entries(g)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); },
    { 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.lang': 'pt', 'velhaco.played': '1', 'velhaco.bank': '500', 'velhaco.bosses': JSON.stringify(SETE), 'velhaco.col': JSON.stringify({ ...COL, pend: { boss: 'gelo', seed: 'X' } }) });
});

const medir = async (page, nome) => {
  const r = await page.evaluate(() => ({
    lado: document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.corpo')].some(c => c.scrollWidth > c.clientWidth + 1),
    pequenos: [...document.querySelectorAll('#tela button')].map(b => [b.textContent.slice(0, 20), b.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.9 || r.height < 43.9)).map(([x]) => x),
    estouram: [...document.querySelectorAll('#tela [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 40)),
  }));
  expect.soft(r, `${nome} ${JSON.stringify(page.viewportSize())}`).toEqual({ lado: false, pequenos: [], estouram: [] });
};

for (const [nome, passos] of Object.entries(ROTAS))
  test(`tablet: ${nome} cabe em pé e deitado`, async ({ page }) => {
    if (nome === 'presente') await page.addInitScript(() => localStorage.setItem('velhaco.col', '{"v":1,"nw":1}'));
    for (const [width, height] of [...EM_PE, ...DEITADO]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const p of passos) await a(page, p).click();
      await page.evaluate(() => document.fonts.ready);
      await medir(page, nome);
      const n = await page.locator('[data-aba]').count();
      for (let k = 1; k < n; k++) { await page.locator('[data-aba]').nth(k).click(); await medir(page, `${nome}-${k}`); }
    }
  });

test('tablet: girar mantém a aba do Armazém, a página do Tipógrafo e a do Caderno', async ({ page }) => {
  const girar = async nome => { for (const [width, height] of [[1194, 760], [810, 1006]]) { await page.setViewportSize({ width, height }); await medir(page, nome); } };
  await page.goto('/');
  await a(page, 'armazem').click();
  await page.locator('[data-aba="type"]').click();
  await page.locator('[data-sub="campos"]').click();
  await a(page, 'prox').click();
  await girar('tipografo-2');
  await expect(page.locator('[data-sub="campos"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.lista').getByText('Barco da carranca')).toBeVisible();
  await a(page, 'voltar').click();
  await a(page, 'baralhos').click();
  await girar('baralhos');
  await expect(a(page, 'jogar')).toBeInViewport({ ratio: 1 });
  await a(page, 'voltar').click();
  await a(page, 'caderno').click();
  await page.locator('[data-aba]').nth(2).click();
  await girar('caderno');
  await expect(page.locator('[data-aba]').nth(2)).toHaveAttribute('aria-pressed', 'true');
});
