// Gera src/pixel.css: máscaras de pixel art (data URI SVG) para o Tipo das cartas e as artes das janelas.
// Dados de forma vindos do guia de marca (gerar.mjs). Rodar: node tools/gerar-pixel-css.mjs
import fs from 'node:fs';
const grid = (rows) => rows.map((r) => [...r].map((c) => c === '#'));
const blank = (w, h) => Array.from({ length: h }, () => Array(w).fill(false));
const put = (g, x, y) => { if (g[y] && x >= 0 && x < g[0].length) g[y][x] = true; };
const center = (g, W = 12, H = 12) => { const h = g.length, w = g[0].length, o = blank(W, H), ox = (W - w) >> 1, oy = (H - h) >> 1; g.forEach((r, y) => r.forEach((v, x) => v && put(o, x + ox, y + oy))); return o; };
const fn = (W, H, f) => { const g = blank(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f(x + 0.5, y + 0.5)) g[y][x] = true; return g; };
const ring = (W, rO, rI, extra = () => true) => fn(W, W, (x, y) => { const d = Math.hypot(x - W / 2, y - W / 2); return d <= rO && d >= rI && extra(x, y); });
const disc = (W, r) => ring(W, r, 0);
const star = (n) => { const c = (n - 1) / 2, pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? n * 0.2 : n * 0.5, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([c + r * Math.cos(a), c + 0.6 + r * Math.sin(a)]); }
  return fn(n, n, (x, y) => { x -= 0.5; y -= 0.5; let ins = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; }); };
const chev = () => { const g = blank(17, 15); for (const x0 of [0, 7]) for (let j = 0; j < 15; j++) { const d = j <= 7 ? j : 14 - j; for (let k = 0; k < 3; k++) g[j][x0 + d + k] = true; } return g; };
const lines = (W, H, segs) => { const g = blank(W, H); for (const [x0, y0, x1, y1] of segs) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(g, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)); } return g; };
const thick = (g) => { const o = g.map((r) => r.slice()); g.forEach((r, y) => r.forEach((v, x) => v && put(o, x + 1, y))); return o; };

const MINI = { // 7×7: Tipo (a círculo, b triângulo, c quadrado, d losango) e ações
  a: ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'],
  b: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '#######'],
  c: ['.......', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.......'],
  d: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  skip: ['.......', '#..#...', '##.##..', '#######', '##.##..', '#..#...', '.......'],
  wild: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
  clear: ['##.#.##', '#.....#', '.......', '#.....#', '.......', '#.....#', '##.#.##'],
};
const BROOM = ['..............##', '.............##.', '............##..', '...........##...', '..........##....', '.........##.....', '......#####.....', '.....######.....', '....#######.....', '...##.##.##.....', '..##.##.##......', '.##.##.##.......', '##.##.##........'];
const ART = { // janelas das cartas de ação
  chev: chev(), star: star(22), broom: grid(BROOM),
};
const TRAP = { // Trapaças (12×12). + × T ↕ vêm do guia; o resto segue o mesmo traço
  plus: grid(['......##......', '......##......', '......##......', '......##......', '......##......', '##############', '##############', '......##......', '......##......', '......##......', '......##......', '......##......']),
  sym: grid(['##........##', '###......###', '.###....###.', '..###..###..', '...######...', '....####....', '....####....', '...######...', '..###..###..', '.###....###.', '###......###', '##........##']),
  tee: grid(['############', '############', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '.....##.....']),
  vert: grid(['.....##.....', '....####....', '...######...', '..##.##.##..', '.....##.....', '.....##.....', '.....##.....', '.....##.....', '..##.##.##..', '...######...', '....####....', '.....##.....']),
  arco: ring(12, 6, 4.4).map((r, y) => r.map((v, x) => v || (x < 6 && fn(12, 12, (a, b) => Math.hypot(a - 6, b - 6) < 4.4)[y][x]))),
  mono: center(grid(['#....##....#', '##...##...##', '###.####.###', '############', '############', '############', '.##########.'])),
  eco: center(grid(['..##....##..', '.#..#..#..#.', '#....##....#', '............', '..##....##..', '.#..#..#..#.', '#....##....#'])),
  zero: center(grid(['.######.', '##....##', '##...###', '##.#.###', '###...##', '##....##', '.######.'])),
  igual: center(grid(['##########', '##########', '..........', '..........', '##########', '##########'])),
  trio: center(grid(['############', '############', '............', '############', '############', '............', '############', '############'])),
  diag: center(lines(12, 12, [[1, 10, 10, 1], [2, 10, 10, 2]]).map((r, y) => r.map((v, x) => v || (x <= 3 && y >= 8 && (x === 1 || y === 10)) || (x >= 8 && y <= 3 && (x === 10 || y === 1))))),
  centro: ring(12, 6, 4.4).map((r, y) => r.map((v, x) => v || disc(12, 2.2)[y][x])),
  casc: center(grid(['.......###..', '......###...', '.....###....', '....#######.', '.......###..', '......###...', '.....###....', '....##......'])),
  cofre: ring(12, 6, 4.4).map((r, y) => r.map((v, x) => v || ((x === 5 || x === 6) && (y < 2 || y > 9)))),
  repete: ring(12, 6, 4, (x, y) => !(x > 6 && y < 6)).map((r, y) => r.map((v, x) => v || [[8, 1], [9, 1], [10, 1], [9, 2], [10, 2], [10, 3], [8, 0], [9, 0]].some(([a, b]) => a === x && b === y))),
  bolso: center(grid(['...##...', '.######.', '##.##...', '.#####..', '...#####', '...##.##', '.######.', '...##...'])),
  agio: center(grid(['##....#.', '##...#..', '....#...', '...#....', '..#..##.', '.#...##.'])),
  reembolso: lines(12, 12, [[1, 3, 10, 3], [1, 4, 10, 4], [10, 3, 7, 0], [10, 3, 7, 6], [10, 4, 8, 6], [1, 8, 10, 8], [1, 9, 10, 9], [1, 8, 4, 5], [1, 8, 4, 11], [1, 9, 3, 11]]),
  mv: fn(12, 12, (x, y) => x > 2 && x < 10.5 * (1 - Math.abs(y - 6) / 7)),
  dc: ring(12, 6, 4, (x, y) => !(x > 6 && y < 6)).map((r, y) => r.map((v, x) => v || [[3, 1], [2, 1], [1, 1], [2, 2], [1, 2], [1, 3], [3, 0], [2, 0]].some(([a, b]) => a === x && b === y))),
  big: grid(['############', '#.....#....#'.replace(/./g, '#'), '##..##..##..'].slice(0, 0).concat(['############', '#...#...#..#', '#...#...#..#', '#...#...#..#', '############', '#...#...#..#', '#...#...#..#', '#...#...#..#', '############', '#...#...#..#', '#...#...#..#', '############'])),
  mult: fn(12, 12, (x, y) => Math.abs(x - 6) < y / 2 + 0.5 && y > 1),
};
// 'big' acima: grade 3x3 simples (linhas a cada 4)
TRAP.big = fn(12, 12, (x, y) => x < 1 || x > 11 || y < 1 || y > 11 || Math.floor(x) % 4 === 0 || Math.floor(y) % 4 === 0);

const dil = (g) => { const H = g.length + 2, W = g[0].length + 2, o = blank(W, H), b = blank(W, H); g.forEach((r, y) => r.forEach((v, x) => { if (v) { b[y + 1][x + 1] = true; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) o[y + 1 + dy][x + 1 + dx] = true; } })); return { body: b, out: o.map((r, y) => r.map((v, x) => v && !b[y][x])), W, H }; };
const runs = (g, pick = () => true) => { let d = ''; g.forEach((r, y) => { for (let x = 0; x < r.length;) { if (!(r[x] && pick(y))) { x++; continue; } let e = x; while (e < r.length && r[e] && pick(y)) e++; d += `M${x} ${y}h${e - x}v1h-${e - x}z`; x = e; } }); return d; };
const wrap = (W, H, inner) => `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' shape-rendering='crispEdges'>${inner}</svg>")`;
const mask = (g) => wrap(g[0].length, g.length, `<path d='${runs(g)}'/>`);
// arte pronta: contorno tinta de 1 px + corpo em bandas de uma rampa (claro em cima)
const bake = (g, ramp) => { const { body, out, W, H } = dil(g); const n = ramp.length; let s = `<path fill='%23181425' d='${runs(out)}'/>`;
  ramp.forEach((c, i) => { s += `<path fill='${c.replace('#', '%23')}' d='${runs(body, (y) => Math.min(n - 1, Math.floor(((y - 1) / (H - 2)) * n)) === i)}'/>`; });
  return { W, H, uri: wrap(W, H, s) }; };
const CREME = ['#f7e8ca', '#f0deba', '#ead4aa', '#b2a285'], OURO = ['#ffd99b', '#fec468', '#feae34', '#c1852c'];

let css = '/* GERADO por tools/gerar-pixel-css.mjs. Não editar à mão. */\n';
for (const [k, rows] of Object.entries(MINI)) css += `.mn-${k}{--m:${mask(grid(rows))}}\n`;
{ const { body, out, W, H } = dil(ART.chev); css += `.px-chev{--w:${W};--h:${H}}.px-chev::before{-webkit-mask-image:${mask(out)};mask-image:${mask(out)}}.px-chev::after{-webkit-mask-image:${mask(body)};mask-image:${mask(body)}}\n`; }
const pa = (n, g, ramp) => { const b = bake(g, ramp); css += `.pa-${n}{--w:${b.W};--h:${b.H};background-image:${b.uri}}\n`; };
pa('star', ART.star, OURO); pa('broom', ART.broom, OURO);
for (const [k, g] of Object.entries(TRAP)) pa('t-' + k, center(g, 14, 12), CREME);
{ const g = bake(grid(['.#.', '###', '.#.']), ['#fec468']), c = bake(grid(['#.#.#', '#####']), ['#feae34']); css += `:root{--gem:${g.uri};--crown:${c.uri}}
`; }
fs.writeFileSync(new URL('../src/pixel.css', import.meta.url), css);
console.log('src/pixel.css', css.length, 'bytes');
