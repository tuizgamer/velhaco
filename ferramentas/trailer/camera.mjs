// A câmera: abre o jogo de verdade no Chromium, joga com o mouse (ou o dedo) e grava 60 quadros por segundo do relógio virtual, mais a lista de sons que o jogo tocou.
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const FPS = 60, DT = 1000 / FPS;
// o mesmo jogo do ar; só `snd` e `falar` avisam o que tocaram
const ouvir = { name: 'ouvir', enforce: 'pre', transform(c, id) {
  if (!id.replaceAll('\\', '/').endsWith('src/som/efeitos.js')) return;
  const r = c.replace(/(export function snd\(k, lvl = 0\) \{)/, "$1 globalThis.__toca?.('snd', k, lvl);").replace(/(export function falar\(texto, espera = 0\.1, k\) \{)/, "$1 globalThis.__toca?.('fala', texto, espera, k);");
  if (r.split('__toca').length !== 3) throw new Error('snd ou falar mudou de assinatura');
  return r;
} };
export const montarSite = site => build({ logLevel: 'error', plugins: [ouvir], build: { outDir: site, emptyOutDir: true } });
export const servir = (site, port) => preview({ logLevel: 'error', build: { outDir: site }, preview: { port, strictPort: true } });

export const BASE = { 'velhaco.lang': 'pt', 'velhaco.abertura': '1', 'velhaco.tutdone': '1', 'velhaco.played': '1', 'velhaco.anim': '1', 'velhaco.usadas': 'skip,p2,clear,ouro,vidro,pedra,ouro+,vidro+', 'velhaco.bank': '240' };

export async function filmar(nome, { guarda = {}, titulo = false, cena }, { site, saida, url, cel }) {
  const tela = cel ? { viewport: { width: 432, height: 768 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true } : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5 }, px = cel ? 2.5 : 1; // px: do jogo para o quadro do trailer
  const dir = join(saida, nome);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const nav = await chromium.launch({ args: ['--disable-checker-imaging', '--force-color-profile=srgb', '--font-render-hinting=none'] });
  try {
    const ctx = await nav.newContext({ ...tela, locale: 'pt-BR', serviceWorkers: 'block', reducedMotion: 'no-preference' });
    const page = await ctx.newPage(), erros = [];
    page.on('pageerror', e => erros.push(e.message));
    await page.addInitScript({ content: readFileSync(new URL('relogio.js', import.meta.url), 'utf8') });
    await page.addInitScript(([g, tt]) => { for (const [k, v] of Object.entries(g)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); if (!tt) sessionStorage.setItem('velhaco.titulo', '1'); }, [{ ...BASE, ...guarda }, titulo]);
    await page.goto(url);
    await page.evaluate(async fs => { window.__img = await Promise.all(fs.map(f => { const i = new Image(); i.src = '/assets/' + f; return i.decode().then(() => i, () => i); })); await document.fonts.ready; }, readdirSync(join(site, 'assets')).filter(f => /\.(webp|png|svg)$/.test(f)));
    const cdp = await ctx.newCDPSession(page), marcas = {}, mouse = [], fotos = [];
    let x = 960, y = 1200, n = 0, gravando = false, t0 = 0, aperta = 0;
    const passo = () => cdp.send('Runtime.evaluate', { expression: `__passo(${DT})` });
    const quadro = async () => {
      await passo();
      if (!gravando) return;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true });
      writeFileSync(join(dir, String(n).padStart(5, '0') + '.jpg'), Buffer.from(data, 'base64'));
      mouse.push([Math.round(x * px * 10) / 10, Math.round(y * px * 10) / 10, aperta > 0 ? 1 : 0]);
      aperta--; n++;
    };
    const C = {
      page, marcas, cel,
      espera: async ms => { for (let i = Math.round(ms / DT); i > 0; i--) await quadro(); },
      gravar: async () => { await page.evaluate(() => document.fonts.ready); t0 = await page.evaluate(() => __agora()); gravando = true; },
      corta: () => { gravando = false; },
      marca: k => { marcas[k] = n; },
      // o mouse anda numa curva leve, freando no alvo
      mover: async (alvo, ms = 380) => {
        const l = typeof alvo === 'string' ? page.locator(alvo).first() : alvo;
        const b = Array.isArray(alvo) ? { x: cel ? 216 : alvo[0], y: cel ? 600 : alvo[1], width: 0, height: 0 } : await l.boundingBox();
        if (!b) throw new Error(`${nome}: não achei ${alvo}`);
        const ax = x, ay = y, bx = b.x + b.width / 2, by = b.y + b.height * 0.55, k = Math.max(1, Math.round(ms / DT)), arco = Math.min(60, Math.hypot(bx - ax, by - ay) * 0.08);
        for (let i = 1; i <= k; i++) { const p = i / k, e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; x = ax + (bx - ax) * e; y = ay + (by - ay) * e - Math.sin(Math.PI * e) * arco; if (!cel) await page.mouse.move(x, y); await quadro(); }
      },
      clica: async () => { aperta = 7; if (cel) await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); },
      tocar: async (alvo, ms) => { await C.mover(alvo, ms); await C.clica(); },
    };
    await C.espera(700);
    await cena(C);
    gravando = false;
    const sons = (await page.evaluate(() => __sons)).map(([t, ...r]) => [t - t0, ...r]).filter(s => s[0] >= -1 && s[0] <= n * DT);
    writeFileSync(join(dir, 'tomada.json'), JSON.stringify({ nome, quadros: n, marcas, mouse, sons }));
    if (erros.length) throw new Error(`${nome}: ${erros.join(' | ')}`);
    return n;
  } finally { await nav.close(); }
}
