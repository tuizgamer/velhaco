// Tablet: as telas da rua em pé (desenho do celular) e deitado (desenho do computador). Só no projeto phone (toque).
import { test, expect } from '@playwright/test';
import { ENGINE_VERSION, createRun, apply } from '../src/engine/index.js';

const TAMANHOS = [[600, 880], [810, 1006], [1024, 1292], [1024, 698], [1194, 760]];
test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone', 'tablet é tela de toque'));

const abrir = async (page, q = '', mais = {}) => {
  await page.addInitScript(g => {
    const anima = Element.prototype.animate; Element.prototype.animate = function (k, o) { return anima.call(this, k, { ...o, delay: 0, duration: 1 }); };
    sessionStorage.setItem('velhaco.titulo', '1');
    for (const [k, v] of Object.entries(g)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
  }, { 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.dicas': '1', 'velhaco.lang': 'pt', ...mais });
  await page.goto('/' + q);
};

// robô guloso: partida salva no ponto pedido
const jogada = r => {
  let m = null;
  r.hand.forEach((c, h) => { if (!c.a) r.board.forEach((b, i) => { if (b) return; const x = structuredClone(r); if (apply(x, { t: 'place', h, i }) && (!m || x.score > m.s)) m = { h, i, s: x.score }; }); });
  return m ? { t: 'place', h: m.h, i: m.i } : { t: 'discard', h: 0 };
};
function salva(quando, parada = 'mascate', map = true) {
  for (let k = 0; k < 500; k++) {
    const opts = { deck: 'inicial', specials: [], map }, r = createRun('MAPA' + k, opts);
    for (let n = 0; n < 100 && r.phase !== 'lost' && !quando(r); n++) {
      const a = r.phase === 'play' ? jogada(r) : r.phase === 'map' ? { t: 'go', no: r.map.step === 'stop' ? Math.max(0, r.map.stops[r.blind].indexOf(parada)) : 0 } : r.phase === 'shop' ? { t: 'next' } : { t: 'ev', o: -1 };
      if (!apply(r, a)) break;
    }
    if (quando(r)) return JSON.stringify({ v: ENGINE_VERSION, seed: r.seed, opts, actions: r.actions, ms: 1000 });
  }
  throw new Error('nenhuma semente chegou lá');
}

// nos 5 tamanhos: sem rolagem lateral, botões de 44 px ou mais, e as peças pedidas sem se cobrir e dentro da tela
async function cabe(page, pecas = []) {
  for (const [width, height] of TAMANHOS) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(pecas => {
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
      const topo = [...document.querySelectorAll('dialog[open]')].pop() ?? document.body, ruim = [];
      if (document.documentElement.scrollWidth > innerWidth) ruim.push('rolagem lateral');
      for (const b of topo.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (vis(b) && !b.closest('.sr') && (r.width < 43.5 || r.height < 43.5)) ruim.push(`botão ${b.className} ${r.width | 0}x${r.height | 0}`); }
      const caixas = pecas.map(s => {
        const l = [...topo.querySelectorAll(s)].filter(vis).map(e => e.getBoundingClientRect());
        if (!l.length) return ruim.push(`sumiu ${s}`), null;
        const c = [Math.min(...l.map(r => r.left)), Math.min(...l.map(r => r.top)), Math.max(...l.map(r => r.right)), Math.max(...l.map(r => r.bottom))];
        if (c[0] < -1 || c[1] < -1 || c[2] > innerWidth + 1 || c[3] > innerHeight + 1) ruim.push(`fora ${s}`);
        return c;
      });
      caixas.forEach((a, i) => caixas.slice(i + 1).forEach((b, j) => { if (a && b && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 3 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 3) ruim.push(`${pecas[i]} cobre ${pecas[i + j + 1]}`); }));
      return ruim;
    }, pecas), { message: `${width}x${height}` }).toEqual([]);
  }
}
const MESA = ['.casa', '.tamps .tamp', '.mao .carta', '.bt.desc', 'button.baralho'];

for (const q of ['', '&velha=gelo', '&velha=risca']) test(`partida${q} cabe no tablet`, async ({ page }) => {
  await abrir(page, '?semente=TESTE1' + q);
  await expect(page.locator('.mao button.carta')).toHaveCount(5);
  await cabe(page, MESA);
});

test('girar no meio da partida mantém a carta escolhida, o tabuleiro e a Pausa', async ({ page }) => {
  await page.setViewportSize({ width: 810, height: 1006 });
  await abrir(page, '?semente=TESTE1&velha=gelo');
  const carta = page.locator('.mao button.carta').first(), casas = () => page.locator('.casa').evaluateAll(l => l.map(c => c.getAttribute('aria-label')));
  await carta.click();
  const antes = await casas();
  for (const [width, height] of [[1194, 760], [810, 1006]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.mao .carta.sel')).toHaveCount(1);
    expect(await casas()).toEqual(antes);
  }
  await page.locator('.partida .mn').click();
  for (const [width, height] of [[1024, 698], [600, 880]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('dialog[open] .ui-tinta')).toBeInViewport();
  }
  await page.locator('dialog[open] .ui-tinta').click();
  await expect(page.locator('.mao .carta.sel')).toHaveCount(1);
});

for (const [nome, abre] of [['Pausa', '.partida .mn'], ['Regras', '.partida .aj'], ['monte', 'button.baralho']]) test(`${nome} na partida cabe no tablet`, async ({ page }) => {
  await abrir(page, '?semente=TESTE1');
  await page.locator(abre).click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await cabe(page, ['.fr-topo', '.ui-tinta']);
});

for (const [nome, quando, parada, pecas] of [
  ['mapa', r => r.phase === 'map', 'mascate', ['.mapa [data-no]']],
  ['mascate', r => r.phase === 'shop', 'mascate', ['.mascate .seguir']],
  ['evento', r => r.phase === 'event', 'evento', ['.evento .ev-op', '.evento footer button']],
  ['banco', r => r.phase === 'event' && r.ev === 'banco', 'banco', ['.evento .ev-op', '.evento footer button']],
]) test(`${nome} cabe no tablet`, async ({ page }) => {
  await abrir(page, '', { 'velhaco.partida': salva(quando, parada), 'velhaco.played': '1' });
  await page.locator('[data-a="cont"]').click();
  await expect(page.locator(pecas[0]).first()).toBeVisible();
  await cabe(page, pecas);
});

test('tutorial cabe no tablet', async ({ page }) => {
  await abrir(page, '', { 'velhaco.tutdone': '', 'velhaco.abertura': '' });
  await page.getByRole('button', { name: 'PULAR' }).click();
  await expect(page.locator('.lousa')).toBeVisible();
  await cabe(page, ['.lousa-seguir']);
});

// joga sempre a primeira jogada que cabe até perder; devolve a partida salva sem a última ação, e a ação
function quasePerdida() {
  for (let k = 0; k < 500; k++) {
    const opts = { deck: 'inicial', specials: [] }, r = createRun('FIM' + k, opts);
    let ultima;
    while (r.phase === 'play') {
      let a = null;
      for (let h = 0; h < r.hand.length && !a; h++) for (let i = 0; i < r.board.length && !a; i++)
        if (!r.hand[h].a && !r.board[i] && apply(structuredClone(r), { t: 'place', h, i })) a = { t: 'place', h, i };
      if (!apply(r, (ultima = a ?? { t: 'discard', h: 0 }))) break;
    }
    if (r.phase === 'lost') return { ultima, salva: JSON.stringify({ v: ENGINE_VERSION, seed: r.seed, opts, actions: r.actions.slice(0, -1), ms: 1000 }) };
  }
  throw new Error('nenhuma semente perdeu');
}

test('derrota cabe no tablet', async ({ page }) => {
  const { ultima, salva } = quasePerdida();
  await abrir(page, '', { 'velhaco.partida': salva });
  await page.locator('[data-a="cont"]').click();
  await page.locator('.mao button.carta').nth(ultima.h).click();
  await (ultima.t === 'place' ? page.locator('.casa').nth(ultima.i) : page.locator('[data-a="desc"]')).click();
  await expect(page.locator('.fim.perdeu')).toBeVisible({ timeout: 15_000 });
  await cabe(page, ['.fim h1', '.fim-folha']);
});
