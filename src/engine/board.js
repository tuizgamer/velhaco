// Tabuleiro: ligações entre cartas, gravidade e detecção de formas. Funções puras sobre (board, n).
import { t } from '../i18n.js';

// nome exibido da forma; sh.k continua sendo a chave interna em português
// lv > 0 acrescenta o nível do Molde ("Linha de 3 · Nv 2")
export const shapeName = (k, lv) => (k.startsWith('Linha de ') ? t('shape.line', { n: k.slice(9) }) : t('shape.' + k)) + (lv ? t('shape.lv', { lv }) : '');
export const moldeOf = k => (k.startsWith('Linha') ? 'Linha' : k); // chave do Molde (run.lv)

// bloco fixo = { x: 1 } (gelo) ou { x: 1, a: 'pedra' } (sem c/s/n): não liga, não forma e não cai. dull = cor que não liga por Família (Velha Desbotada)
export const isFixed = c => !!(c && c.x);
export function links(a, b, dull) {
  return { c: a.c !== undefined && a.c === b.c && a.c !== dull, s: !!a.s && a.s === b.s, n: a.n !== undefined && a.n === b.n };
}
export function linked(a, b, dull) {
  const t = links(a, b, dull);
  return t.c || t.s || t.n;
}
// Contraste: carta numerada (sem `a`: Coringa, ações, gelo e Pedra ficam de fora) e "tudo diferente" em Família, Tipo e Valor
export const isNum = c => !!(c && !c.a && !c.x && c.s && c.c !== undefined && c.n !== undefined);
export const allDiff = cs => ['c', 's', 'n'].every(a => new Set(cs.map(c => c[a])).size === cs.length);
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
// pares vizinhos numerados "tudo diferente" e a casa vazia que continua a linha, em cada ponta: [{ pair: [p, q], cell }]
export function contrasteGaps(B, n, noDiag) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    if (noDiag && dr && dc) continue;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= n || c2 < 0 || c2 >= n) continue;
        const p = r * n + c, q = r2 * n + c2;
        if (!isNum(B[p]) || !isNum(B[q]) || !allDiff([B[p], B[q]])) continue;
        for (const [y, x] of [[r - dr, c - dc], [r2 + dr, c2 + dc]])
          if (y >= 0 && y < n && x >= 0 && x < n && !B[y * n + x]) out.push({ pair: [p, q], cell: y * n + x });
      }
  }
  return out;
}
export const cellsOf = sh => (sh.top != null ? [...sh.idx, sh.top] : sh.idx);
export const isFull = board => board.every(Boolean);

// Queda: para cada grupo de casas que sumiu (uma forma, um Limpar), as cartas acima dele na coluna descem 1 linha, e só 1.
// Bloco fixo não cai e segura quem está acima. Muda o tabuleiro e devolve { casa de chegada: linhas que desceu }.
export function descer(board, n, grupos) {
  const caiu = {};
  for (let c = 0; c < n; c++)
    for (let r = n - 2; r >= 0; r--) {
      const x = board[r * n + c];
      if (!x || isFixed(x)) continue;
      let y = r;
      for (let k = grupos.filter(g => g.some(i => i % n === c && i > r * n + c)).length; k > 0 && y + 1 < n && !board[(y + 1) * n + c]; k--) y++;
      if (y === r) continue;
      board[r * n + c] = null;
      board[y * n + c] = x;
      caiu[y * n + c] = y - r;
    }
  return caiu;
}

// copia o tabuleiro n×n para o canto de baixo-esquerda de um m×m
export function growBoard(old, n, m) {
  const nb = Array(m * m).fill(null);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) nb[(r + m - n) * m + c] = old[r * n + c];
  return nb;
}

const Z_PATTERNS = [
  [[0, 0], [0, 1], [1, 1], [1, 2]],
  [[1, 0], [1, 1], [0, 1], [0, 2]],
  [[0, 1], [1, 1], [1, 0], [2, 0]],
  [[0, 0], [1, 0], [1, 1], [2, 1]],
];

// valor da carta em cada atributo (undefined = não tem): uma forma exige o MESMO valor em todas as cartas
const ATTRS = ['c', 's', 'n'];
const val = (card, a, dull) => (a === 'c' ? (card.c === dull ? undefined : card.c) : a === 's' ? card.s || undefined : card.n);
const shared = (cards, dull) => ATTRS.filter(a => val(cards[0], a, dull) !== undefined && cards.every(c => val(c, a, dull) === val(cards[0], a, dull)));

// rules = { noDiag, dull } (ver rulesOf em run.js): diagonais não contam / cor sem Família
export function findShapes(B, n, { noDiag, dull } = {}) {
  const out = [];
  const V = (c, a) => val(c, a, dull), S = cards => shared(cards, dull);
  // linhas (e T) nas 4 direções: por atributo, trechos máximos onde todas as cartas têm o mesmo valor
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    if (noDiag && dr && dc) continue;
    const cand = [];
    for (const a of ATTRS)
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          const cur = B[r * n + c];
          if (!cur || V(cur, a) === undefined) continue;
          const pr = r - dr, pc = c - dc;
          if (pr >= 0 && pr < n && pc >= 0 && pc < n && B[pr * n + pc] && V(B[pr * n + pc], a) === V(cur, a)) continue;
          const run = [r * n + c];
          let y = r + dr, x = c + dc;
          while (y >= 0 && y < n && x >= 0 && x < n && B[y * n + x] && V(B[y * n + x], a) === V(cur, a)) {
            run.push(y * n + x);
            y += dr;
            x += dc;
          }
          if (run.length < 3) continue;
          const L = run.slice(0, 5);
          cand.push({ L, a, w: S(L.map(i => B[i])).length });
        }
    // sobreposição na mesma direção: fica a mais longa, depois a que compartilha mais atributos
    cand.sort((p, q) => q.L.length - p.L.length || q.w - p.w);
    const used = new Set();
    for (const { L, a } of cand) {
      if (L.some(i => used.has(i))) continue;
      L.forEach(i => used.add(i));
      const r = (L[0] / n) | 0, c = L[0] % n;
      let sh = { k: 'Linha de ' + L.length, idx: L };
      if (dr === 0 && L.length === 3 && r > 0) {
        const top = (r - 1) * n + c + 1;
        if (B[top] && V(B[top], a) === V(B[L[0]], a)) sh = { k: 'T', idx: L, top };
      }
      out.push(sh);
    }
  }
  // Contraste: janelas de 3 em linha; na mesma direção não repete casa (guloso). Convive com as outras formas
  for (const [dr, dc] of DIRS) {
    if (noDiag && dr && dc) continue;
    const used = new Set();
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (r2 >= n || c2 < 0 || c2 >= n) continue;
        const id = [r * n + c, (r + dr) * n + c + dc, r2 * n + c2];
        if (id.some(i => used.has(i) || !isNum(B[i])) || !allDiff(id.map(i => B[i]))) continue;
        id.forEach(i => used.add(i));
        out.push({ k: 'Contraste', idx: id });
      }
  }
  // quadrado 2×2
  for (let r = 0; r < n - 1; r++)
    for (let c = 0; c < n - 1; c++) {
      const a = r * n + c, q = [a, a + 1, a + n + 1, a + n];
      if (q.every(i => B[i]) && S(q.map(i => B[i])).length) out.push({ k: 'Quadrado', idx: q });
    }
  // Z
  for (const P of Z_PATTERNS)
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const q = P.map(([a, b]) => [r + a, c + b]);
        if (q.some(([y, x]) => y >= n || x >= n)) continue;
        const id = q.map(([y, x]) => y * n + x);
        if (id.every(i => B[i]) && S(id.map(i => B[i])).length) out.push({ k: 'Z', idx: id });
      }
  return out;
}
