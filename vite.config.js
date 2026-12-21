import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));

// sw.js muda a cada build que muda a saída (V entra no nome do cache) → o navegador instala a versão nova
const sw = () => ({
  name: 'velhaco-sw', apply: 'build',
  generateBundle(_, bundle) {
    const names = Object.keys(bundle).sort();
    const pub = walk('public').map(f => '/' + relative('public', f).replaceAll('\\', '/')).filter(f => !['/sw.js', '/_headers'].includes(f) && !f.endsWith('.txt'));
    const V = createHash('sha1').update(names.join() + pkg.version).digest('hex').slice(0, 10);
    const FILES = ['/', ...names.map(n => '/' + n), ...pub];
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const V = '${V}';
const FILES = ${JSON.stringify(FILES, null, 1)};
self.addEventListener('install', e => e.waitUntil(caches.open(\`velhaco-\${V}\`).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('velhaco-') && k !== \`velhaco-\${V}\`).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// ignoreVary: servidores mandam Vary: Origin e o JS/CSS (crossorigin) não casaria com o cache offline
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(r.mode === 'navigate' ? fetch(r).catch(() => caches.match('/')) : caches.match(r, { ignoreVary: true }).then(m => m || fetch(r)));
});
` });
  },
});

// prévias do Cloudflare (toda branch menos a main) também trazem o menu DEV; o Vite lê VITE_* daqui
if (process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main') process.env.VITE_DEV_MENU = '1';

// galeria.html só entra no build de teste (nunca no público); sem `input`, o Vite usa só o index.html
export default ({ mode }) => ({
  plugins: [sw()],
  build: mode === 'test' ? { rollupOptions: { input: { index: 'index.html', galeria: 'galeria.html' } } } : {},
  test: { exclude: ['e2e/**', '**/node_modules/**'] }, // e2e/ roda no Playwright, não no vitest
});
