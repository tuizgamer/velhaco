import { test, expect } from '@playwright/test';

const shot = (page, nome, info) => page.screenshot({ path: `test-results/screens/${nome}-${info.project.name}.png` });
const vigiar = page => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => m.type() === 'error' && erros.push(m.text()));
  return erros;
};
// aparelho de quem já viu a abertura e o treino; `mais` acrescenta chaves
const voltar = (page, mais = {}) => page.addInitScript(g => { for (const [k, v] of Object.entries(g)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.lang': 'pt', ...mais });
const RICO = { 'velhaco.bank': '500', 'velhaco.played': '1', 'velhaco.bosses': '["gelo","reta"]', 'velhaco.col': JSON.stringify({ v: 1, cards: { ouro: 5, vidro: 4, pedra: 2 }, decks: { inicial: { slots: ['ouro'] }, mono: { slots: [] }, fauna: { slots: [] } }, sel: 'inicial', bought: {}, day: { d: '', n: 0 }, backs: { own: [], eq: '' }, pend: { boss: 'gelo', seed: 'X' }, pq: [], nw: 1, lad: {}, ach: ['contraste'], unl: [] }) };
const a = (page, v) => page.locator(`[data-a="${v}"]`);

test('primeira vez: abertura, treino inteiro com a gralha e a 1ª partida', async ({ page }, info) => {
  const erros = vigiar(page);
  await page.addInitScript(() => { if (!localStorage.getItem('velhaco.lang')) localStorage.setItem('velhaco.lang', 'pt'); });
  await page.goto('/');
  await shot(page, 'abertura', info);
  await page.getByRole('button', { name: 'PULAR' }).click();
  await expect(page.locator('.fala')).toContainText('Eu sou o Empate');
  await shot(page, 'treino-0', info);
  for (let k = 0; k < 10; k++) {
    await expect(page.locator('.partida.anim')).toHaveCount(0);
    const seguir = page.locator('[data-k="licao"]');
    if (await seguir.count()) { await seguir.click(); continue; }
    await page.locator('.carta.dica').first().click();
    if (k === 5) await shot(page, 'treino-5', info);
    if (await page.locator('.casa.dica').count()) await page.locator('.casa.dica').click();
    else await a(page, 'desc').click();
  }
  await expect(page.locator('.barra span')).toHaveText('FASE 1/8');
  await expect(page.locator('.mao button.carta')).toHaveCount(5);
  expect(await page.evaluate(() => localStorage.getItem('velhaco.tutdone'))).toBe('1');
  expect(erros).toEqual([]);
});

test('joga, volta ao menu e continua a mesma partida depois de recarregar', async ({ page }) => {
  await voltar(page);
  await page.goto('/');
  await a(page, 'baralhos').click();
  await a(page, 'jogar').click();
  await expect(page.locator('.cont.jog b')).toHaveText('12');
  await page.locator('.mao button.carta').first().click();
  await a(page, 'desc').click();
  await expect(page.locator('.cont.desc b')).toHaveText('2');
  const mao = await page.locator('.mao').getAttribute('aria-label') + await page.locator('.mao button.carta').evaluateAll(l => l.map(x => x.getAttribute('aria-label')).join());
  await page.reload();
  await a(page, 'cont').click();
  await expect(page.locator('.cont.desc b')).toHaveText('2');
  expect(await page.locator('.mao').getAttribute('aria-label') + await page.locator('.mao button.carta').evaluateAll(l => l.map(x => x.getAttribute('aria-label')).join())).toBe(mao);
});

for (const deck of ['mono', 'fauna'])
  test(`a partida veste o baralho ${deck}`, async ({ page }, info) => {
    const erros = vigiar(page);
    await page.goto(`/?semente=TESTE1&baralho=${deck}`);
    for (let k = 0; k < 3; k++) {
      await page.locator('.mao button.carta.num').first().click();
      await page.locator('.casa.alvo').nth(k * 2).click();
      await expect(page.locator('.partida.anim')).toHaveCount(0);
    }
    await page.waitForLoadState('networkidle');
    await shot(page, `baralho-${deck}`, info);
    expect(erros).toEqual([]);
  });

// toda tela, em cada idioma e tamanho: sem erro, sem rolagem lateral, alvos de 44 px e texto dentro da caixa
const ROTAS = { menu: [], baralhos: ['baralhos'], desafios: ['desafios'], opcoes: ['opcoes'], ajuda: ['ajuda'], recompensa: ['recompensa'], armazem: ['armazem'], caderno: ['caderno'] };
for (const lang of ['pt', 'en', 'es'])
  test(`todas as telas cabem (${lang})`, async ({ page }, info) => {
    test.setTimeout(120_000);
    const erros = vigiar(page);
    await voltar(page, { ...RICO, 'velhaco.lang': lang });
    const medir = async nome => {
      const r = await page.evaluate(() => ({
        lado: document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.corpo')].some(c => c.scrollWidth > c.clientWidth + 1),
        pequenos: [...document.querySelectorAll('#tela button')].map(b => [b.textContent.slice(0, 20), b.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.9 || r.height < 43.9)).map(([x]) => x),
        estouram: [...document.querySelectorAll('#tela [data-cabe]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 40)),
      }));
      expect.soft(r, nome).toEqual({ lado: false, pequenos: [], estouram: [] });
      if (lang === 'pt') await shot(page, `tela-${nome}`, info);
    };
    await page.setViewportSize(info.project.name === 'phone' ? { width: 360, height: 740 } : { width: 1366, height: 768 });
    for (const [nome, passos] of Object.entries(ROTAS)) {
      await page.goto('/');
      for (const p of passos) await a(page, p).click();
      await page.waitForLoadState('networkidle');
      await medir(nome);
      const n = await page.locator('[data-aba]').count();
      for (let k = 1; k < n; k++) { await page.locator('[data-aba]').nth(k).click(); await medir(`${nome}-${k}`); }
    }
    await page.goto('/');
    await a(page, 'armazem').click();
    await a(page, 'mesa').click();
    await medir('mesa');
    expect(erros).toEqual([]);
  });
