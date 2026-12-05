// Tabuleiro: ligações entre cartas, gravidade e detecção de formas. Funções puras sobre (board, n).

export function links(a, b) {
  return { c: a.c === b.c, s: !!a.s && a.s === b.s, n: a.n !== undefined && a.n === b.n };
}
export function linked(a, b) {
  const t = links(a, b);
  return t.c || t.s || t.n;
}
export const cellsOf = sh => (sh.top != null ? [...sh.idx, sh.top] : sh.idx);
export const isFull = board => board.every(Boolean);

export function gravity(board, n) {
  for (let c = 0; c < n; c++) {
    const col = [];
    for (let r = n - 1; r >= 0; r--) if (board[r * n + c]) col.push(board[r * n + c]);
    for (let r = n - 1, k = 0; r >= 0; r--, k++) board[r * n + c] = col[k] || null;
  }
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

export function findShapes(B, n) {
  const out = [];
  // linhas (e T) nas 4 direções
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]])
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        if (!B[r * n + c]) continue;
        const pr = r - dr, pc = c - dc;
        if (pr >= 0 && pr < n && pc >= 0 && pc < n && B[pr * n + pc] && linked(B[pr * n + pc], B[r * n + c])) continue;
        const run = [r * n + c];
        let y = r + dr, x = c + dc;
        while (y >= 0 && y < n && x >= 0 && x < n && B[y * n + x] && linked(B[run[run.length - 1]], B[y * n + x])) {
          run.push(y * n + x);
          y += dr;
          x += dc;
        }
        if (run.length < 3) continue;
        const L = run.slice(0, 5);
        let sh = { k: 'Linha de ' + L.length, idx: L };
        if (dr === 0 && L.length === 3 && r > 0) {
          const top = (r - 1) * n + c + 1;
          if (B[top] && linked(B[L[1]], B[top])) sh = { k: 'T', idx: L, top };
        }
        out.push(sh);
      }
  // quadrado 2×2
  for (let r = 0; r < n - 1; r++)
    for (let c = 0; c < n - 1; c++) {
      const a = r * n + c, q = [a, a + 1, a + n + 1, a + n];
      if (q.every(i => B[i]) && linked(B[q[0]], B[q[1]]) && linked(B[q[1]], B[q[2]]) && linked(B[q[2]], B[q[3]]) && linked(B[q[3]], B[q[0]]))
        out.push({ k: 'Quadrado', idx: q });
    }
  // Z
  for (const P of Z_PATTERNS)
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const q = P.map(([a, b]) => [r + a, c + b]);
        if (q.some(([y, x]) => y >= n || x >= n)) continue;
        const id = q.map(([y, x]) => y * n + x);
        if (id.every(i => B[i]) && linked(B[id[0]], B[id[1]]) && linked(B[id[1]], B[id[2]]) && linked(B[id[2]], B[id[3]]))
          out.push({ k: 'Z', idx: id });
      }
  return out;
}
