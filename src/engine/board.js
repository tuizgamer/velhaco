// Tabuleiro: ligações entre cartas, gravidade e detecção de formas. Funções puras sobre (board, n).
import { t } from '../i18n.js';

// nome exibido da forma; sh.k continua sendo a chave interna em português
// lv > 0 acrescenta o nível do Molde ("Linha de 3 · Nv 2")
export const shapeName = (k, lv) => (k.startsWith('Linha de ') ? t('shape.line', { n: k.slice(9) }) : t('shape.' + k)) + (lv ? t('shape.lv', { lv }) : '');
export const moldeOf = k => (k.startsWith('Linha') || k === 'Alinhamento' ? 'Linha' : k); // chave do Molde (run.lv)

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
// Órbita (baralho Espaço): estrela (a), planeta (b) e lua (c) em fila, com o planeta no meio, de qualquer Família e Valor
export const alinhadas = cs => cs.length === 3 && cs.every(isNum) && /^(abc|cba)$/.test(cs.map(c => c.s).join(''));
// Cadeia alimentar (baralho Fauna): casas dos herbívoros (a) encostados num carnívoro (b) de Valor maior, entre as casas dadas. Na Velha Reta a diagonal não conta
export const presas = (B, n, casas, noDiag) => casas.filter(i => isNum(B[i]) && B[i].s === 'a' && casas.some(j => {
  const dy = Math.abs(((i / n) | 0) - ((j / n) | 0)), dx = Math.abs((i % n) - (j % n));
  return isNum(B[j]) && B[j].s === 'b' && B[j].n > B[i].n && dy < 2 && dx < 2 && !(noDiag && dy && dx);
}));
// Vela acesa (baralho Fé): a carta de luz (b) que ainda não pontuou
export const velaAcesa = (c, rules) => !!rules.vela && isNum(c) && c.s === 'b' && !c.u;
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

// Queda: cada carta desce 1 linha para cada casa que sumiu embaixo dela, na coluna dela. As outras ficam paradas, mesmo soltas.
// Bloco fixo não cai e segura quem está acima. Muda o tabuleiro e devolve { casa de chegada: linhas que desceu }.
export function descer(board, n, sumiu) {
  const caiu = {};
  for (let i = board.length - n - 1; i >= 0; i--) { // de baixo para cima
    if (!board[i] || isFixed(board[i])) continue;
    let k = 0;
    for (let j = i + n; j < board.length && !isFixed(board[j]); j += n) if (sumiu.includes(j)) k++;
    if (!k) continue;
    board[i + k * n] = board[i];
    board[i] = null;
    caiu[i + k * n] = k;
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

// rules = { noDiag, dull, orbita, vale } (ver rulesOf em run.js): diagonais não contam / cor sem Família / Alinhamento vale / pontos de uma forma, para o T só tomar o lugar do Alinhamento se não valer menos
export function findShapes(B, n, rules = {}) {
  const { noDiag, dull, orbita, vale } = rules;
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
    for (const { L } of cand) {
      if (L.some(i => used.has(i))) continue;
      L.forEach(i => used.add(i));
      let sh = { k: 'Linha de ' + L.length, idx: L };
      if (L.length === 3 && !(dr && dc)) {
        // T: a carta encostada no meio, dos dois lados da linha; com as duas valendo, fica a de maior Valor (empate: a de cima ou da esquerda)
        const r = (L[1] / n) | 0, c = L[1] % n;
        const lados = [[r - dc, c - dr], [r + dc, c + dr]].filter(([y, x]) => y >= 0 && x >= 0 && y < n && x < n).map(([y, x]) => y * n + x)
          .filter(i => B[i] && S([...L, i].map(j => B[j])).length).sort((p, q) => (B[q].n || 0) - (B[p].n || 0));
        if (lados.length) sh = { k: 'T', idx: L, top: lados[0] };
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
  // Alinhamento: toma o lugar da Linha de 3 nas mesmas casas (vale mais) e cede ao resto; no Contraste rende o bônus em T$ (score.js)
  for (const [dr, dc] of orbita ? DIRS : []) {
    if (noDiag && dr && dc) continue;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (r2 >= n || c2 < 0 || c2 >= n) continue;
        const idx = [r * n + c, (r + dr) * n + c + dc, r2 * n + c2];
        if (!idx.every(i => B[i]) || !alinhadas(idx.map(i => B[i]))) continue;
        const ja = out.findIndex(s => idx.every(i => s.idx.includes(i))); // Linha maior e Contraste ficam como estão; o T, só se não valer menos
        if (ja < 0) out.push({ k: 'Alinhamento', idx });
        else {
          const al = { k: 'Alinhamento', idx };
          if (out[ja].k === 'Linha de 3' || (out[ja].k === 'T' && vale && vale(B, n, al, rules) > vale(B, n, out[ja], rules))) out[ja] = al;
        }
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
