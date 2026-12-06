// Gerador dos 12 mockups pixel-art do VELHACO. Uso: node gerar.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const OUT = path.dirname(fileURLToPath(import.meta.url));
const W = 64, H = 88;

// ---------- grade de pixels ----------
class G {
  constructor(w, h) { this.w = w; this.h = h; this.p = Array.from({ length: h }, () => Array(w).fill(null)); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y][x] = c; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.p[y][x]; }
}
const hash = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
const rect = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, c); };
const frame = (g, x, y, w, h, c, t = 1) => { rect(g, x, y, w, t, c); rect(g, x, y + h - t, w, t, c); rect(g, x, y, t, h, c); rect(g, x + w - t, y, t, h, c); };
const rrect = (g, x, y, w, h, c, r = 1) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
    const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
    if (dx * dx + dy * dy <= r * r + 0.01) g.set(x + i, y + j, c);
  }
};
const ro = (g, x, y, w, h, fill, line, t = 1, r = 1) => { rrect(g, x, y, w, h, line, r); rrect(g, x + t, y + t, w - 2 * t, h - 2 * t, fill, Math.max(r - t, 0)); };
const line = (g, x0, y0, x1, y1, c) => {
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (;;) { g.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
};
const disc = (g, cx, cy, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) g.set(cx + i, cy + j, c); };
const ring = (g, cx, cy, r, c) => { for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const d = i * i + j * j; if (d <= r * r + r && d > (r - 1) * (r - 1) + (r - 1)) g.set(cx + i, cy + j, c); } };
const poly = (g, pts, c, clip) => {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) ins = !ins;
    }
    if (ins && (!clip || clip(x, y))) g.set(x, y, c);
  }
};
const dither = (g, x, y, w, h, c1, c2) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, (i + j) % 2 ? c2 : c1); };
const spark = (g, cx, cy, n, c) => { for (let i = -n; i <= n; i++) { g.set(cx + i, cy, c); g.set(cx, cy + i, c); } };
const blit = (d, s, x, y, o = {}) => {
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.p[o.fy ? s.h - 1 - j : j][o.fx ? s.w - 1 - i : i];
    if (c) d.set(x + i, y + j, c);
  }
};
const rot90 = (s) => { const d = new G(s.h, s.w); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) d.p[x][s.h - 1 - y] = s.p[y][x]; return d; };
const crop = (s, x0, y0, x1, y1) => { const d = new G(x1 - x0, y1 - y0); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) d.p[y - y0][x - x0] = s.p[y][x]; return d; };
// contorno em volta de qualquer grade (t px; diag = 8 vizinhos; rough = 2o px irregular)
const outlineG = (s, t, color, o = {}) => {
  const d = new G(s.w + 2 * t, s.h + 2 * t);
  blit(d, s, t, t);
  for (let k = 0; k < t; k++) {
    const add = [];
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
      if (d.p[y][x]) continue;
      if (o.rough && k > 0 && hash(x, y) < 0.45) continue;
      const nb = d.get(x - 1, y) || d.get(x + 1, y) || d.get(x, y - 1) || d.get(x, y + 1) ||
        (o.diag && (d.get(x - 1, y - 1) || d.get(x + 1, y - 1) || d.get(x - 1, y + 1) || d.get(x + 1, y + 1)));
      if (nb) add.push([x, y]);
    }
    add.forEach(([x, y]) => d.set(x, y, color));
  }
  return d;
};
const mixc = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const tint = (g, test, col, amt) => { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.p[y][x] && test(x, y)) g.p[y][x] = mixc(g.p[y][x], col, amt); };
const gradient = (g, x, y, w, h, cols) => {
  const n = cols.length;
  for (let j = 0; j < h; j++) {
    const t = (j / h) * n, i = Math.floor(t), f = t - i;
    for (let k = 0; k < w; k++) {
      let c = cols[i];
      if (f > 0.75 && i < n - 1 && (k + j) % 2 === 0) c = cols[i + 1];
      else if (f < 0.25 && i > 0 && (k + j) % 2 === 1) c = cols[i - 1];
      g.set(x + k, y + j, c);
    }
  }
};

// ---------- fonte 3x5 ----------
const F = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '111101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
  '/': '001001010100100', '.': '000000000000010', '·': '000000010000000', '-': '000000111000000', ' ': '000000000000000',
};
const textW = (s, sc = 1, sp = 1) => s.length * (3 * sc + sp) - sp; // sp = espaco entre letras em px finais
const textG = (str, c, sc = 1, sp = 1) => {
  const g = new G(textW(str, sc, sp), 5 * sc);
  [...str.toUpperCase()].forEach((ch, n) => {
    const b = F[ch]; if (!b) throw new Error('glifo ' + ch);
    for (let i = 0; i < 15; i++) if (b[i] === '1') rect(g, n * (3 * sc + sp) + (i % 3) * sc, Math.floor(i / 3) * sc, sc, sc, c);
  });
  return g;
};
const T = (g, str, x, y, c, sc = 1, sp = 1) => blit(g, textG(str, c, sc, sp), x, y);
const bold = (g, str, x, y, c) => { T(g, str, x, y, c, 1, 2); T(g, str, x + 1, y, c, 1, 2); };

// ---------- capivara: sprites em string-art ----------
// x = corpo (sombreado automatico), r = orelha, m = focinho claro, n = nariz/boca, e = olho
const SIDE = [
  '.................rr.........',
  '................rrrr........',
  '......xxxxxxxxxxxxxxxxxxxx..',
  '....xxxxxxxxxxxxxxxxxxxxxxx.',
  '...xxxxxxxxxxxxxxxxxxxxxxxxn',
  '..xxxxxxxxxxxxxxxxxxxexxxmmn',
  '..xxxxxxxxxxxxxxxxxxxxxxmmmm',
  '..xxxxxxxxxxxxxxxxxxxxxxmmmm',
  '..xxxxxxxxxxxxxxxxxxxxxxmmmm',
  '..xxxxxxxxxxxxxxxxxxxxxxmnnm',
  '..xxxxxxxxxxxxxxxxxxxxxxxmm.',
  '...xxxxxxxxxxxxxxxxxxxxxxxx.',
  '...xxxxxxxxxxxxxxxxxxxxxxx..',
  '...xxxxxxxxxxxxxxxxxxxxxx...',
  '....xxxx...xxxx..xxxx.xxxx..',
  '....xxxx...xxxx..xxxx.xxxx..',
];
const FRONT = [
  '..rrr............rrr..',
  '.rrrr............rrrr.',
  '.xxxxxxxxxxxxxxxxxxxx.',
  'xxxxxxxxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxxxxxxxx',
  'xxxxexxxxxxxxxxxxexxxx',
  'xxxxexxxxxxxxxxxxexxxx',
  'xxxxxxxmmmmmmmmxxxxxxx',
  'xxxxxxmmmnnnnmmmxxxxxx',
  'xxxxxxmmmmmmmmmmxxxxxx',
  '.xxxxxxxmmmmmmxxxxxxx.',
  '..xxxxxxxxxxxxxxxxxx..',
  '.xxxxxxxxxxxxxxxxxxxx.',
  'xxxxxxxxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxxxxxxxx',
  'xxxxxxxxxxxxxxxxxxxxxx',
  '.xxxxxx........xxxxxx.',
  '.xxxxxx........xxxxxx.',
];
[SIDE, FRONT].forEach((s) => s.forEach((r, i) => { if (r.length !== s[0].length) throw new Error('sprite linha ' + i + ' len ' + r.length); }));
const BASE = { l: '#c48f5e', b: '#a8724a', d: '#8a5a3b', m: '#dcaa78', n: '#2a1a10', e: '#1a0f0a', r: '#8a5a3b', w: '#ffffff', p: '#f08fa0' };
// opts: pal, scale, outline(cor), thick, closed, chibi, blush, round, flat, crop[x0,y0,x1,y1], fx, fy, wobble, rough, diag
function sprite(rows, o = {}) {
  const pal = { ...BASE, ...(o.pal || {}) };
  let a = rows.map((r) => [...r]);
  const h = a.length, w = a[0].length;
  const fl = (x, y) => y >= 0 && y < h && x >= 0 && x < w && a[y][x] !== '.';
  const sh = a.map((r, y) => r.map((c, x) => {
    if (c !== 'x') return c;
    if (!fl(x, y - 1)) return 'l';
    if (!fl(x - 1, y) || !fl(x + 1, y) || (!fl(x, y + 1) && true) || !fl(x, y + 2)) return 'd';
    return 'b';
  }));
  a = sh;
  const set = (x, y, c) => { if (y >= 0 && y < h && x >= 0 && x < w) a[y][x] = c; };
  if (o.round) [[0, 3], [21, 3], [0, 13], [21, 13], [0, 16], [21, 16], [1, 16], [20, 16]].forEach(([x, y]) => set(x, y, '.'));
  if (o.chibi) { [[4, 5], [5, 5], [4, 6], [5, 6], [16, 5], [17, 5], [16, 6], [17, 6]].forEach(([x, y]) => set(x, y, 'e')); set(4, 5, 'w'); set(16, 5, 'w'); }
  if (o.blush) [[2, 7], [3, 7], [18, 7], [19, 7]].forEach(([x, y]) => set(x, y, 'p'));
  if (o.closed) {
    const es = []; a.forEach((r, y) => r.forEach((c, x) => { if (c === 'e') es.push([x, y]); }));
    es.forEach(([x, y]) => { if (a[y + 1] && a[y + 1][x] === 'e') set(x, y, 'b'); });
    es.forEach(([x, y]) => { if (!(a[y + 1] && a[y + 1][x] === 'e') && !(a[y - 1] && a[y - 1][x] === 'e' && false)) { if (a[y - 1] && a[y - 1][x] === 'b') set(x, y - 1, 'b'); set(x - 1, y, 'e'); if (rows === FRONT) set(x + 1, y, 'e'); } });
  }
  let g = new G(w, h);
  a.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') g.set(x, y, o.flat && (c === 'l') ? pal.b : pal[c]); }));
  if (o.crop) g = crop(g, ...o.crop);
  if (o.fx) { const t = new G(g.w, g.h); blit(t, g, 0, 0, { fx: true }); g = t; }
  const s = o.scale || 1;
  if (s > 1) { const t = new G(g.w * s, g.h * s); for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) t.p[y][x] = g.p[Math.floor(y / s)][Math.floor(x / s)]; g = t; }
  if (o.wobble) { const t = new G(g.w + 2, g.h); for (let y = 0; y < g.h; y++) { const dx = Math.floor(hash(Math.floor(y / 3), 7) * 3) - 1; for (let x = 0; x < g.w; x++) t.p[y][x + 1 + dx] = g.p[y][x]; } g = t; }
  if (o.outline) g = outlineG(g, o.thick || s, o.outline, { diag: o.diag, rough: o.rough });
  if (o.fy) { const t = new G(g.w, g.h); blit(t, g, 0, 0, { fy: true }); g = t; }
  return g;
}
const OL = '#3a2214';

// ---------- E01 esmalte holo ----------
function E01() {
  const g = new G(W, H), D = '#2b1b2e', C = '#ff7b7b', P = '#ffd9d2', Y = '#ffd35c', Wh = '#ffffff';
  rrect(g, 0, 0, 64, 88, D, 4); rrect(g, 2, 2, 60, 84, C, 3);
  T(g, '0007', 6, 5, D);
  disc(g, 56, 8, 4, D); disc(g, 56, 8, 3, Y); disc(g, 56, 8, 1, D);
  ro(g, 7, 20, 50, 31, P, D, 2, 4);
  dither(g, 9, 22, 46, 4, P, '#ffc4bb');
  blit(g, sprite(FRONT, { scale: 2, outline: D, thick: 2, round: true, blush: true }), 8, 13);
  ro(g, 6, 53, 52, 10, Wh, D, 1, 2); T(g, 'CAPIVARA', 10, 56, D);
  ro(g, 6, 65, 52, 12, Wh, D, 1, 2);
  disc(g, 12, 71, 3, D); disc(g, 12, 71, 2, C);
  T(g, '7', 19, 66, D, 2); T(g, 'PODER', 31, 69, D);
  rect(g, 13, 79, 38, 7, D); rect(g, 12, 80, 40, 5, D); T(g, 'VERMELHO', 16, 80, Wh);
  tint(g, (x, y) => { const s = x + y; return (s >= 38 && s <= 45) || (s >= 52 && s <= 54) || (s >= 28 && s <= 29); }, '#ffffff', 0.38);
  [[50, 30], [9, 29]].forEach(([x, y]) => spark(g, x, y, 3, Wh));
  spark(g, 24, 15, 2, Wh);
  return g;
}

// ---------- E02 raios kawaii ----------
function E02() {
  const g = new G(W, H), K = '#1b1522', R1 = '#e63946', R2 = '#ff7a85', Cr = '#fff4e0';
  rrect(g, 0, 0, 64, 88, K, 4); rrect(g, 2, 2, 60, 84, R1, 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g.get(x, y) === R1) {
    const k = Math.floor(((Math.atan2(y - 44, x - 32) + Math.PI) / (2 * Math.PI)) * 20);
    if (k % 2) g.set(x, y, R2);
  }
  blit(g, sprite(FRONT, { scale: 2, outline: K, thick: 2, round: true, chibi: true, blush: true }), 8, 19);
  ro(g, 4, 4, 56, 12, Cr, K, 1, 2); T(g, 'CAPIVARA', 8, 8, K);
  disc(g, 44, 9, 3, K); disc(g, 44, 9, 2, R1);
  T(g, '7', 51, 5, '#c1121f', 2);
  ro(g, 4, 63, 56, 10, Cr, K, 1, 2); T(g, 'ROLAR', 8, 66, K); T(g, '10', 49, 66, K);
  ro(g, 4, 74, 56, 10, Cr, K, 1, 2); disc(g, 10, 79, 2, R1); T(g, 'MORDER', 16, 77, K); T(g, '7', 52, 77, K);
  return g;
}

// ---------- E03 valete pixel ----------
function E03() {
  const g = new G(W, H), cr = '#f3e6c8', dk = '#2a1c1c', rd = '#c1272d', dr = '#8b1e24', br = '#9a6a42';
  rrect(g, 0, 0, 64, 88, dk, 3); rrect(g, 1, 1, 62, 86, cr, 2);
  frame(g, 3, 3, 58, 82, dr); frame(g, 5, 5, 54, 78, dk);
  const cg = new G(12, 19); T(cg, '7', 3, 0, rd, 2); disc(cg, 6, 15, 3, rd); cg.set(5, 14, '#ff8a8a');
  blit(g, cg, 8, 8); blit(g, cg, 44, 61, { fx: true, fy: true });
  rect(g, 6, 27, 52, 34, rd); rect(g, 6, 27, 52, 1, dk); rect(g, 6, 60, 52, 1, dk); rect(g, 6, 28, 52, 1, '#e0585c'); rect(g, 6, 59, 52, 1, '#e0585c');
  const s = sprite(SIDE, { outline: dk, crop: [0, 0, 28, 14], pal: { l: '#c9a06c', b: '#a8724a', d: '#7a4c2c' } });
  blit(g, s, 17, 28); blit(g, s, 17, 44, { fy: true });
  rect(g, 6, 43, 52, 2, dk);
  disc(g, 32, 44, 6, dk); disc(g, 32, 44, 5, rd); rect(g, 29, 41, 2, 2, '#ff9a9a');
  return g;
}

// ---------- E04 vitral neon ----------
function E04() {
  const g = new G(W, H), K = '#0b0b14', N = '#ff2d55', Dm = '#8f1535';
  rrect(g, 0, 0, 64, 88, K, 3);
  ring(g, 32, 43, 24, N); // circulo
  frame(g, 12, 22, 40, 42, Dm); // retangulo
  line(g, 32, 4, 32, 84, Dm); line(g, 6, 43, 58, 43, Dm);
  line(g, 12, 22, 52, 64, Dm); line(g, 52, 22, 12, 64, Dm);
  ring(g, 32, 43, 12, Dm);
  rrect(g, 1, 1, 62, 86, null, 3); // limpa nada (mantem)
  const fr = new G(W, H); frame(fr, 1, 1, 62, 86, N); frame(fr, 3, 3, 58, 82, Dm);
  blit(g, fr, 0, 0);
  for (const [x, y] of [[1, 1], [62, 1], [1, 86], [62, 86]]) g.set(x, y, K);
  blit(g, sprite(FRONT, { scale: 2, outline: '#ffffff', thick: 1, round: true }), 9, 24);
  T(g, '7', 6, 6, N, 2); disc(g, 9, 21, 2, N);
  T(g, 'CAPIVARA', 6, 77, N);
  ring(g, 52, 74, 7, N); disc(g, 52, 74, 3, N);
  return g;
}

// ---------- E05 colecao pop ----------
function E05() {
  const g = new G(W, H), R = '#e63946', Bk = '#14121a', Y = '#ffd23f', Tl = '#2ec4b6', Wh = '#ffffff', O = '#ff8c1a';
  rrect(g, 0, 0, 64, 88, Wh, 5); rrect(g, 2, 2, 60, 84, R, 3);
  // titulo em fonte grossa com contorno
  const t = outlineG(textG('CAPIVARA', Wh, 2, 1), 1, Bk); blit(g, t, 3, 4);
  // etiqueta
  ro(g, 14, 21, 36, 13, Y, Bk, 1, 2); disc(g, 21, 27, 2, Bk); disc(g, 21, 27, 1, R); T(g, '07', 28, 23, Bk, 2);
  // ilustracao
  disc(g, 32, 66, 18, Y); disc(g, 32, 66, 17, Y);
  rect(g, 2, 76, 60, 10, Tl); frame(g, 2, 75, 60, 1, Bk);
  for (let x = 4; x < 60; x += 6) rect(g, x, 79, 3, 1, '#1b9a8e');
  blit(g, sprite(FRONT, { scale: 2, outline: Bk, thick: 1, closed: true, round: true, blush: true }), 8, 46);
  // laranja flutuando
  disc(g, 32, 40, 5, Bk); disc(g, 32, 40, 4, O); rect(g, 29, 38, 2, 2, '#ffc27a'); rect(g, 32, 34, 3, 2, Bk); rect(g, 33, 33, 2, 1, '#3aa84a');
  rect(g, 25, 47, 14, 1, Y);
  spark(g, 9, 40, 2, Wh); spark(g, 55, 52, 2, Wh); spark(g, 52, 38, 1, Y);
  return g;
}

// ---------- E06 selo postal ----------
function E06() {
  const g = new G(W, H), cr = '#f8f1de', dk = '#4a1018', R1 = '#c8323c', R2 = '#df5560', Bl = '#8ec5ea';
  rect(g, 0, 0, W, H, cr);
  for (let i = 0; i < W; i += 4) { for (const y of [0, 1, 86, 87]) { g.set(i + 1, y, null); g.set(i + 2, y, null); } }
  for (let i = 0; i < H; i += 4) { for (const x of [0, 1, 62, 63]) { g.set(x, i + 1, null); g.set(x, i + 2, null); } }
  g.set(0, 0, null); g.set(63, 0, null); g.set(0, 87, null); g.set(63, 87, null);
  rect(g, 4, 4, 56, 62, dk);
  for (let y = 0; y < 60; y++) rect(g, 5, 5 + y, 54, 1, Math.floor(y / 2) % 2 ? R2 : R1);
  rect(g, 5, 56, 54, 9, '#b02430');
  rect(g, 5, 22, 54, 1, Bl);
  T(g, 'BRASIL', 7, 7, '#ffffff'); T(g, '7', 49, 7, '#ffffff', 2);
  blit(g, rot90(textG('VELHACO', Bl)), 52, 24);
  blit(g, sprite(SIDE, { outline: dk, pal: { l: '#d09a68' } }), 11, 33);
  disc(g, 50, 77, 9, '#f0c8c8');
  bold(g, 'CAPIVARA', 6, 69, dk);
  disc(g, 9, 80, 2, R1); T(g, 'NV 7', 15, 78, dk);
  return g;
}

// ---------- E07 mascote doodle ----------
function E07() {
  const g = new G(W, H), R = '#e8212f', Bk = '#0d0d0d', Yl = '#fff200', Wh = '#ffffff';
  rect(g, 0, 0, W, H, R);
  blit(g, outlineG(textG('CAPI', Wh, 3, 1), 1, Bk), 3, 4);
  blit(g, textG('CAPI', Bk, 3, 1), 6, 7); blit(g, textG('CAPI', Wh, 3, 1), 4, 5);
  T(g, 'ROEDOR OFICIAL', 5, 26, Yl);
  const zig = (x, y, n) => { for (let i = 0; i < n; i++) g.set(x + i, y + ((i >> 1) % 2), Yl); };
  zig(47, 6, 13); zig(49, 11, 11); zig(46, 16, 9);
  spark(g, 58, 31, 2, Yl); spark(g, 6, 42, 2, Yl); spark(g, 57, 62, 2, Yl);
  [[11, 33, 9, 29], [14, 31, 12, 27], [53, 36, 58, 33], [55, 40, 60, 38]].forEach(([a, b, c, d]) => line(g, a, b, c, d, Yl));
  zig(4, 58, 8); zig(5, 62, 6);
  for (let i = 0; i < 6; i++) rect(g, 52 + i, 50 + i, 6 - i, 1, Yl); // cone
  blit(g, sprite(FRONT, { scale: 2, outline: Bk, thick: 2, round: true }), 8, 33);
  disc(g, 7, 82, 3, Yl); T(g, '7', 54, 77, Yl, 2);
  return g;
}

// ---------- E08 taro pastel ----------
function E08() {
  const g = new G(W, H), cr = '#f7edd8', pk = '#e58a8a', dk = '#8a5a5a';
  rrect(g, 0, 0, 64, 88, '#ffffff', 5);
  rrect(g, 2, 2, 60, 84, cr, 4);
  frame(g, 4, 4, 56, 80, pk);
  T(g, '7', 7, 6, '#c75b5b', 2); disc(g, 54, 11, 3, '#c75b5b'); rect(g, 53, 9, 2, 1, '#ff9d9d');
  rect(g, 18, 8, 28, 1, pk); rect(g, 20, 10, 24, 1, pk); spark(g, 32, 4, 0, pk);
  rect(g, 6, 16, 52, 51, dk); gradient(g, 7, 17, 50, 49, ['#ffe0e6', '#ffc9d0', '#ffb3b3', '#ffc7a6', '#ffe3b5']);
  // lua
  disc(g, 46, 27, 6, '#fffaf0'); disc(g, 49, 25, 5, '#ffc9d0');
  [[14, 24], [24, 32], [52, 44], [12, 48]].forEach(([x, y]) => spark(g, x, y, 1, '#ffffff'));
  spark(g, 20, 22, 2, '#ffffff');
  T(g, 'Z', 44, 40, '#ffffff'); T(g, 'Z', 49, 35, '#ffffff', 1);
  blit(g, sprite(SIDE, { outline: '#7a4a4a', closed: true, blush: false, pal: { l: '#d9a373', m: '#e8bf90' }, fx: true }), 16, 50);
  ro(g, 10, 74, 44, 9, cr, pk, 1, 2); T(g, '·O SONO·', 16, 76, '#a04848');
  return g;
}

// ---------- E09 medieval ilustrado ----------
function E09() {
  const g = new G(W, H), R = '#c62828', K = '#171717', Wh = '#fbf3df', S = '#3a8ee6', Gr = '#3fa34d', Dg = '#1f6b2e';
  rrect(g, 0, 0, 64, 88, K, 3); rrect(g, 1, 1, 62, 86, R, 3);
  rect(g, 4, 4, 56, 61, K);
  rect(g, 6, 6, 52, 57, S);
  // nuvem
  [[22, 18, 4], [28, 15, 5], [34, 18, 4]].forEach(([x, y, r]) => disc(g, x, y, r, Wh)); rect(g, 18, 18, 20, 5, Wh);
  // colinas
  for (let x = 6; x < 58; x++) { const hh = 36 + Math.round(3 * Math.sin(x / 7)); rect(g, x, hh, 1, 63 - hh, Gr); }
  [[10, 50], [46, 46], [50, 56], [14, 58], [40, 59]].forEach(([x, y]) => { line(g, x, y, x + 1, y - 1, Dg); line(g, x + 1, y - 1, x + 3, y, Dg); line(g, x + 3, y, x + 4, y - 1, Dg); });
  rect(g, 6, 59, 52, 4, '#2f8a40');
  blit(g, sprite(SIDE, { outline: K, flat: true, pal: { l: '#a8724a', d: '#8a5a3b' } }), 16, 38);
  // selos 7 e bola
  ro(g, 6, 6, 12, 16, Wh, K, 1, 1); T(g, '7', 9, 9, R, 2);
  disc(g, 51, 13, 5, K); disc(g, 51, 13, 4, Wh); disc(g, 51, 13, 2, R);
  ro(g, 4, 66, 56, 18, Wh, K, 2, 1); T(g, 'CAPIVARA', 16, 69, K); disc(g, 10, 78, 2, R); T(g, '7 VERMELHO', 16, 76, R);
  return g;
}

// ---------- E10 recorte vibrante ----------
function E10() {
  const g = new G(W, H), K = '#0a0a0a';
  rect(g, 0, 0, W, H, K);
  rect(g, 6, 16, 52, 62, '#7a0a3a');
  const inwin = (x, y) => x >= 6 && x < 58 && y >= 16 && y < 78;
  poly(g, [[6, 16], [40, 16], [6, 56]], '#c1121f', inwin);
  poly(g, [[40, 16], [58, 16], [58, 44], [30, 78], [6, 78], [6, 56]], '#e63d8a', (x, y) => inwin(x, y) && y > 16 + (x - 40) * 0 && true && x + y > 62);
  poly(g, [[58, 30], [58, 78], [20, 78]], '#ff6b1a', inwin);
  poly(g, [[6, 70], [30, 78], [6, 78]], '#a30f4a', inwin);
  poly(g, [[44, 16], [58, 16], [58, 28]], '#ff9a3a', inwin);
  const face = sprite(FRONT, { scale: 3, outline: K, thick: 2, crop: [2, 0, 20, 12], pal: { l: '#e0a56e', b: '#b97a4a', d: '#8a5a3b' } });
  frame(g, 5, 15, 54, 64, '#ffffff'); blit(g, face, 3, 14);
  // brilhos duros
  rect(g, 17, 20, 9, 3, '#fff2d9'); rect(g, 14, 23, 3, 6, '#fff2d9'); rect(g, 29, 20, 4, 3, '#ffd9a8');
  spark(g, 52, 24, 3, '#ffffff'); spark(g, 11, 70, 2, '#ffffff'); spark(g, 51, 66, 2, '#ffffff');
  T(g, '7', 6, 3, '#ffffff', 2); disc(g, 56, 9, 4, '#c1121f'); disc(g, 56, 9, 3, '#ff4d5e');
  T(g, 'CAPIVARA', 6, 81, '#ffffff'); T(g, '7', 54, 81, '#ff4d5e');
  return g;
}

// ---------- E11 pixel RPG ----------
function E11() {
  const g = new G(W, H), fr = '#4a1a1c', hl = '#8c2a2e', pl = '#1d1214', bd = '#7a5a50', tx = '#ecd9b8';
  rect(g, 0, 0, W, H, fr);
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [62, 0], [63, 0], [63, 1], [0, 86], [0, 87], [1, 87], [63, 86], [62, 87], [63, 87]]) g.set(x, y, null);
  frame(g, 1, 2, 62, 85, hl); rect(g, 2, 2, 60, 1, hl);
  for (const [x, y] of [[1, 2], [62, 2]]) g.set(x, y, null);
  rect(g, 3, 3, 12, 12, pl); frame(g, 3, 3, 12, 12, bd); T(g, '7', 6, 4, '#ff5a5a', 2);
  ro(g, 16, 4, 33, 10, pl, bd, 1, 1); T(g, 'CAPIVARA', 17, 7, tx);
  rect(g, 50, 3, 11, 12, pl); frame(g, 50, 3, 11, 12, bd); disc(g, 55, 9, 3, '#d62a30'); rect(g, 54, 7, 2, 1, '#ff9a9a');
  // cena
  frame(g, 3, 16, 58, 38, pl);
  gradient(g, 4, 17, 56, 36, ['#6a1226', '#a31f2e', '#d8402a', '#ef7a2e', '#f6a940']);
  disc(g, 44, 42, 6, '#ffe2a0');
  const tree = (x, y, hgt) => { for (let i = 0; i < hgt; i++) rect(g, x - Math.floor(i / 2), y + i, 1 + 2 * Math.floor(i / 2), 1, '#1a0f14'); rect(g, x, y + hgt, 1, 3, '#1a0f14'); };
  tree(8, 22, 14); tree(14, 28, 11); tree(54, 24, 13); tree(49, 30, 10); tree(25, 34, 6);
  rect(g, 4, 47, 56, 6, '#241214'); for (let x = 4; x < 60; x += 5) g.set(x, 47, '#3a2020');
  blit(g, sprite(SIDE, { outline: '#120a0c' }), 14, 27);
  // coracoes
  const heart = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
  [8, 18].forEach((x) => heart.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'r') g.set(x + i, 56 + j, j === 0 && i === 1 ? '#ff9a9a' : '#e8303a'); })));
  // barras
  [['ATK', '7', '#e8303a', 62], ['DEF', '5', '#3a8ee6', 70], ['VEL', '3', '#f2c230', 78]].forEach(([l, n, c, y]) => {
    T(g, l, 6, y, tx); rect(g, 22, y, 28, 5, pl); frame(g, 22, y, 28, 5, bd);
    rect(g, 23, y + 1, 5 * parseInt(n) * 0.78 | 0, 3, c); T(g, n, 54, y, tx);
  });
  return g;
}

// ---------- E12 rabisco selvagem ----------
function E12() {
  const g = new G(W, H), R = '#d6322d', Dk = '#2a1a16', Cr = '#f6ecd0';
  rect(g, 0, 0, W, H, R);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hash(x * 3, y * 5) < 0.12) g.set(x, y, '#b82522');
  // contorno irregular da moldura
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.floor(hash(x, y) * 1.8); if ((x < 1 + e && hash(y, 3) > 0.2) || (x > 62 - e) || y < e || y > 86 + e) g.set(x, y, null); }
  const tri = (v) => Math.abs((v % 6) - 3); // 0..3
  for (let y = 5; y < 83; y++) for (let x = 5; x < 59; x++) {
    if (x < 5 + tri(y) || x > 58 - tri(y + 3) || y < 5 + tri(x) || y > 82 - tri(x + 3)) continue;
    const n = hash(x, y); g.set(x, y, n < 0.18 ? '#e0a93a' : n < 0.3 ? '#f7d878' : n < 0.4 ? '#3aa89a' : '#f2c14e');
  }
  // placa de titulo
  rect(g, 11, 9, 42, 11, Dk); rect(g, 12, 10, 40, 9, Cr); rect(g, 11, 20, 3, 1, Dk); T(g, 'CAPIVARA', 16, 12, Dk);
  blit(g, sprite(FRONT, { scale: 2, outline: Dk, thick: 2, wobble: true, rough: true, round: true }), 10, 32);
  T(g, '7', 8, 24, Dk, 2); disc(g, 53, 28, 3, Dk); disc(g, 53, 28, 2, R);
  rect(g, 40, 73, 19, 10, Dk); rect(g, 41, 74, 17, 8, Cr); T(g, '7/7', 44, 76, Dk);
  [[10, 62], [52, 46]].forEach(([x, y]) => { line(g, x, y, x + 4, y - 3, Dk); line(g, x + 4, y - 3, x + 6, y, Dk); });
  return g;
}

// ---------- saida ----------
const ESTILOS = [
  ['E01', 'E01-esmalte-holo', 'Esmalte holo', 'Pin esmaltado colecionável: contorno grosso, rosa-coral chapado, brilho diagonal e faíscas.', E01],
  ['E02', 'E02-raios-kawaii', 'Raios kawaii', 'Carta chibi: raios saindo de trás, bochechas rosa, faixa de nome e dois ataques.', E02],
  ['E03', 'E03-valete-pixel', 'Valete pixel', 'Baralho clássico: creme, borda dupla, figura espelhada, naipe grande no meio.', E03],
  ['E04', 'E04-vitral-neon', 'Vitral neon', 'Fundo preto, geometria sagrada em linhas neon vermelhas, personagem com contorno branco.', E04],
  ['E05', 'E05-colecao-pop', 'Coleção pop', 'Cores chapadas, título em caps contornado, ilustração esquisita com laranja flutuando.', E05],
  ['E06', 'E06-selo-postal', 'Selo postal', 'Selo perfurado, listras horizontais, texto vertical e marca d\'água do naipe.', E06],
  ['E07', 'E07-mascote-doodle', 'Mascote doodle', 'Fundo vermelho saturado, título gigante e rabiscos amarelos neon.', E07],
  ['E08', 'E08-taro-pastel', 'Tarô pastel', 'Tarô creme, degradê pastel pontilhado, criatura dormindo saindo da moldura.', E08],
  ['E09', 'E09-medieval-ilustrado', 'Medieval ilustrado', 'Livro de história ingênuo: céu, nuvem, colinas, moldura grossa e faixa de nome.', E09],
  ['E10', 'E10-recorte-vibrante', 'Recorte vibrante', 'Close do rosto estourando a moldura, cacos de joia e brilhos duros.', E10],
  ['E11', 'E11-pixel-rpg', 'Pixel RPG', 'Carta de jogo escuro: pôr do sol, silhuetas de árvores, corações e barras de atributo.', E11],
  ['E12', 'E12-rabisco-selvagem', 'Rabisco selvagem', 'Giz de cera: moldura vermelha, borda zigue-zague, fundo pintado ruidoso, traço torto.', E12],
];
const svg = (g) => {
  let r = '';
  for (let y = 0; y < g.h; y++) {
    let x = 0;
    while (x < g.w) {
      const c = g.p[y][x]; if (!c) { x++; continue; }
      let n = 1; while (x + n < g.w && g.p[y][x + n] === c) n++;
      r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`; x += n;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 88" width="384" height="528" shape-rendering="crispEdges">${r}</svg>\n`;
};
for (const [code, file, , , fn] of ESTILOS) {
  const g = fn();
  fs.writeFileSync(path.join(OUT, file + '.svg'), svg(g));
  const cols = new Set(g.p.flat().filter(Boolean)).size;
  console.log(code, file, cols + ' cores');
}
const cards = ESTILOS.map(([code, file, nome, desc]) => `<figure><img src="${file}.svg" width="128" height="176" style="width:256px;height:352px;image-rendering:pixelated"><figcaption><b>${code}</b> ${nome}<br><span>${desc}</span></figcaption></figure>`).join('\n');
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>VELHACO - cartas pixel</title>
<style>body{background:#1c1c20;color:#ddd;font:14px system-ui;margin:20px}h1{font-size:18px}.g{display:grid;grid-template-columns:repeat(4,280px);gap:24px;justify-content:center}figure{margin:0}figcaption{margin-top:8px;line-height:1.35}figcaption span{color:#999;font-size:12px}b{color:#ff7b7b}</style>
<h1>VELHACO - 12 estilos de carta (Vermelho / ● / 7 / CAPIVARA)</h1><div class="g">\n${cards}\n</div></html>\n`);
