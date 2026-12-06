// Pontuação de uma forma: Bolas (soma/multiplica pelas ligações) × Xis (cor + forma + cascata + mods).
import { links, cellsOf } from './board.js';

const val = c => c.n || 0;

export function colorMult(cards) {
  const set = [...new Set(cards.map(c => c.c))].sort().join(''), k = set.length;
  if (k === 1) return [3, 'Mono'];
  if (k === 2) return set === 'GR' || set === 'BY' ? [2, 'Complementar'] : [1.5, 'Análogo'];
  if (k === 3) return [2, 'Trio'];
  return [4, 'Arco-íris'];
}

// steps = cada passo da conta, para a UI animar.
// As Trapaças valem na ordem em que o jogador as comprou (ms), por isso o laço sobre ms.
export function scoreShape(board, n, sh, lvl, mods) {
  const ms = mods.map(m => (typeof m === 'string' ? { id: m } : m)); // aceita ids soltos ou { id, ... }
  const has = id => ms.some(m => m.id === id);
  const cs = sh.idx.map(i => board[i]), sq = sh.k === 'Quadrado';
  let acc = val(cs[0]), firstX = true;
  const steps = [String(acc)];
  for (let k = 1; k < cs.length; k++) {
    const t = links(cs[k - 1], cs[k]), v = val(cs[k]);
    if (t.c) { const w = has('plus') ? 2 * v : v; acc += w; steps.push('+' + w); }
    if (t.s) {
      const w = (v === 0 && has('zero') ? 2 : Math.max(1, v)) + (has('sym') ? 1 : 0);
      acc *= w; steps.push('×' + w);
      if (firstX && has('eco')) { acc *= w; steps.push('Bis ×' + w); }
      firstX = false;
    }
    if (t.n) { const w = has('igual') ? 15 : 10; acc += w; steps.push('+' + w); }
  }
  const all = cs.slice(), df = sh.idx[1] - sh.idx[0];
  if (sh.top != null) all.push(board[sh.top]);
  const touch = new Set(cellsOf(sh)), mid = n % 2 ? [(n * n - 1) / 2] : [n * n / 2 - n / 2 - 1, n * n / 2 - n / 2, n * n / 2 + n / 2 - 1, n * n / 2 + n / 2];
  for (const { id } of ms) {
    if (id === 'vert' && df === n) { acc *= 2; steps.push('Prumo ×2'); }
    else if (id === 'diag' && (df === n + 1 || df === n - 1)) { acc += 30; steps.push('+30'); }
    else if (id === 'centro' && mid.some(i => touch.has(i))) { acc *= 2; steps.push('Centro ×2'); }
    else if (id === 'trio' && all.every(c => val(c) === val(all[0]))) { acc *= 3; steps.push('Gêmeos ×3'); }
  }
  if (sh.top != null) {
    const w = Math.max(1, val(board[sh.top])) + (has('tee') ? 2 : 0);
    acc *= w; steps.push('T×' + w);
  }
  if (sq || cs.length === 4) { const bz = sh.k === 'Z' ? 25 : 20; acc += bz; steps.push('+' + bz); }
  else if (cs.length === 5) { acc += 50; steps.push('+50'); }
  for (const { fin } of ms) if (fin === 'brilho') { acc += 30; steps.push('Brilho +30'); }
  const [m, name] = colorMult(all), kinds = new Set(all.map(c => c.c)).size;
  let mult = m + lvl + (sq || sh.k === 'Z' ? 1 : 0);
  for (const { id, fin } of ms) {
    if (id === 'mult') mult += 1;
    else if (id === 'casc') mult += lvl;
    else if (id === 'arco') mult += 2 * kinds;
    else if (id === 'mono' && kinds === 1) mult *= 2;
    if (fin === 'holo') { mult += 5; steps.push('Holo X+5'); }
    else if (fin === 'prisma') { mult *= 1.5; steps.push('Prisma X×1,5'); }
  }
  let pts = Math.round(acc * mult);
  if (has('repete') && lvl >= 2) { pts *= 2; steps.push('Reprise ×2'); }
  return {
    pts, chips: acc, mult, steps,
    text: `${sh.k}: ${steps.join(' ')} = O ${acc} × X ${mult} (${name}${lvl ? ', cascata +' + lvl : ''}) → ${pts}`,
  };
}
