// Procura jogadas boas de filmar: um robô joga partidas inteiras pelo motor do jogo e anota as jogadas grandes.
// node ferramentas/trailer/achar.mjs <de> <até> > lista.json   (uma faixa de sementes por processo)
import { createServer } from 'vite';
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, appType: 'custom', logLevel: 'error' });
const E = await v.ssrLoadModule('/src/engine/index.js'), { MODS } = await v.ssrLoadModule('/src/content/mods.js');
const { createRun, apply, findShapes, scoreShape, links, isFixed, rulesOf, bossOf, isOver } = E;
const [de, ate] = process.argv.slice(2).map(Number), VELHAS = ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca'];
const VALE = { big: 100, casc: 12, repete: 12, mult: 10, trio: 9, mono: 9, eco: 9, sym: 7, plus: 7, igual: 6, centro: 6, arco: 6, mv: 6, vert: 5, diag: 4 };
// valor de uma mesa: o que já pontua, mais as ligações montadas
function nota(run, B) {
  const r = rulesOf(run), n = run.size, f = findShapes(B, n, r);
  let v = f.reduce((a, s) => a + scoreShape(B, n, s, 0, run.mods, r).pts, 0) * 10 + f.length * 60;
  B.forEach((a, i) => { if (!a || isFixed(a)) return; v -= 6; for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const y = (i / n | 0) + dr, x = i % n + dc, b = y < n && x >= 0 && x < n && B[y * n + x]; if (b && !isFixed(b)) { const l = links(a, b, r.dull); v += 8 * (l.c + l.s + l.n); } } });
  return v;
}
function jogada(run) {
  let m = null;
  run.hand.forEach((c, h) => run.board.forEach((x, i) => {
    if (c.a === 'clear' ? !x : x) return;
    for (const wc of c.a === 'wild' ? ['R', 'Y', 'G', 'B'] : [undefined]) {
      const B = run.board.slice(); B[i] = c.a === 'clear' ? null : c.a === 'wild' ? { ...c, c: wc } : c.a === 'pedra' ? { x: 1, a: 'pedra' } : c;
      const v = nota(run, B) - (c.a === 'clear' ? 40 : c.a === 'pedra' ? 60 : 0);
      if (!m || v > m.v) m = { v, a: { t: 'place', h, i, ...(wc ? { wc } : {}) } };
    }
  }));
  return m?.a ?? (run.disc ? { t: 'discard', h: 0 } : null);
}
const out = [];
for (let s = de; s < ate; s++) {
  const boss = s % 3 === 0 ? VELHAS[(s / 3 | 0) % 7] : null, deck = ['inicial', 'inicial', 'caos', 'mono'][s % 4], seed = 'TR' + s;
  const opts = { boss, deck, map: !boss, specials: deck === 'inicial' ? ['ouro', 'vidro', 'pedra'] : [] }, run = createRun(seed, opts);
  for (let k = 0; k < 400 && !isOver(run); k++) {
    let a;
    if (run.phase === 'play') a = jogada(run);
    else if (run.phase === 'shop') {
      const l = run.offer.map((o, i) => ({ o: i, w: o.molde ? 3 : VALE[o.id] ?? 1, ok: !run.bought && run.coins >= o.price && (o.molde || run.mods.length < 5) })).filter(x => x.ok).sort((p, q) => q.w - p.w)[0];
      a = l ? { t: 'buy', o: l.o } : { t: 'next' };
    } else if (run.phase === 'map') a = { t: 'go', no: run.map.step === 'stop' ? Math.max(0, run.map.stops[run.blind].indexOf('mascate')) : run.map.phases[run.blind + 1].length - 1 };
    else a = [{ t: 'ev', o: 0 }, { t: 'ev', o: 1 }].find(x => E.evOk(run, x.o)) ?? { t: 'ev', o: -1 };
    if (!a) break;
    const at = run.actions.length, ini = { score: run.score, blind: run.blind, boss: bossOf(run), size: run.size, mods: run.mods.map(m => m.id), carta: run.hand[a.h]?.a ?? '' }, res = apply(run, a);
    if (!res) break;
    const q = (res.frames ?? []).filter(f => f.shapes);
    if (q.length) out.push({ seed, deck, desafio: boss, at, ...ini, lvls: q.length, ks: q.map(f => f.shapes.map(x => x.k)), pts: run.score - ini.score, fecha: run.phase !== 'play', fim: run.phase });
  }
  if (isOver(run)) out.push({ seed, deck, desafio: boss, at: run.actions.length, acabou: run.phase, blind: run.blind, size: run.size });
  out.push({ seed, opts, actions: run.actions });
}
console.log(JSON.stringify(out));
await v.close();
