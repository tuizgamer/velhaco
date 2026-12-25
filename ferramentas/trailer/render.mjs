// Monta um trailer: som + quadros + ffmpeg. Os quadros saem em trechos paralelos, um navegador por trecho.
// node ferramentas/trailer/render.mjs <pasta> <jogo|celular|historia|curta> <ffmpeg> [so-som | provas f1,f2,...]
import { chromium } from '@playwright/test';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const [pasta, nome, ffmpeg, modo, lista] = process.argv.slice(2), P = resolve(pasta), RAIZ = resolve('.'), N = 7, cel = nome === 'celular', roteiro = cel ? 'jogo' : nome; // celular: a mesma edição do trailer de jogo, em pé
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const srv = createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), base = /^\/(tomadas|tomadas-celular|vozes)\//.test(u) ? P : RAIZ, f = resolve(join(base, u));
  if (!f.startsWith(base + sep)) return r.writeHead(403).end();
  try {
    let b = readFileSync(f);
    // as notas dos temas do jogo não são exportadas: o estúdio abre só na cópia que ele lê
    if (u === '/src/som/musica.js') b = b.toString().replace(/^const (SANFONA|FEIRA|BAIXO|FRASES|LEAD|ROOTS)\b/gm, 'export const $1');
    r.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=999' }).end(b);
  } catch { r.writeHead(404).end(); }
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}/`;
async function abrir() {
  const nav = await chromium.launch({ args: ['--force-color-profile=srgb'] }), page = await nav.newPage({ viewport: cel ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
  page.on('pageerror', e => { console.error('ERRO', e.message); process.exitCode = 1; });
  await page.goto(base + 'ferramentas/trailer/ilha.html' + (cel ? '?celular' : ''));
  return { nav, page };
}
async function som() {
  const { nav, page } = await abrir();
  const b64 = await page.evaluate(async n => (await import('/ferramentas/trailer/trilha.js')).gravar(n), roteiro);
  await nav.close();
  writeFileSync(`${P}/${nome}-cru.wav`, Buffer.from(b64, 'base64'));
  // volume de vídeo na internet: -14 LUFS, com o pico segurado em -1,5 dB; o curta não é ajustado, para a música ficar os 5 dB abaixo que foram pedidos
  const m = spawnSync(ffmpeg, ['-hide_banner', '-i', `${P}/${nome}-cru.wav`, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr, I = +m.match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0];
  execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', `${P}/${nome}-cru.wav`, '-af', `volume=${nome === 'curta' ? 0 : (-14 - I).toFixed(2)}dB,alimiter=limit=0.84:attack=3:release=80:level=0`, `${P}/${nome}.wav`]);
  console.log('som pronto; antes do ajuste:', I, 'LUFS');
}
const carregar = page => page.evaluate(async n => {
  const M = window.M = await import(`/ferramentas/trailer/${n}.js`), { preparar } = await import('/ferramentas/trailer/pincel.js');
  await Promise.all([...['700 40px Fraunces', '700 40px Kalam', '40px Scapholene'].map(f => document.fonts.load(f, 'Aé')), preparar(M.FIXAS)]);
  return M.FIM;
}, roteiro);
async function trecho(k, seg) {
  const { nav, page } = await abrir(), cdp = await page.context().newCDPSession(page), FIM = await carregar(page), a = Math.round(FIM * k / seg), b = Math.round(FIM * (k + 1) / seg);
  const ff = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', `${P}/partes/${nome}-${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    await page.evaluate(n => M.quadro(n), f);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(ok => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  await new Promise((ok, nao) => ff.on('close', x => (x ? nao(new Error('ffmpeg ' + x)) : ok())));
  await nav.close();
}
if (modo === 'provas') {
  const { page } = await abrir();
  await carregar(page);
  mkdirSync(`${P}/provas`, { recursive: true });
  for (const f of lista.split(',')) { await page.evaluate(n => M.quadro(n), +f); await page.screenshot({ path: `${P}/provas/${nome}-${f.padStart(5, '0')}.jpg`, quality: 90, type: 'jpeg' }); }
} else if (modo === 'so-som') await som();
else {
  rmSync(`${P}/partes`, { recursive: true, force: true });
  mkdirSync(`${P}/partes`, { recursive: true });
  await Promise.all([som(), ...Array.from({ length: N }, (_, k) => trecho(k, N))]);
  writeFileSync(`${P}/partes/lista.txt`, Array.from({ length: N }, (_, k) => `file '${nome}-${k}.mp4'`).join('\n'));
  execFileSync(ffmpeg, ['-y', '-v', 'error', '-f', 'concat', '-i', `${P}/partes/lista.txt`, '-i', `${P}/${nome}.wav`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', `${P}/${nome}.mp4`]);
  console.log('pronto', `${P}/${nome}.mp4`);
}
process.exit(process.exitCode ?? 0);
