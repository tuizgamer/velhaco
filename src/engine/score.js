// Pontuação de uma forma: Bolas (soma/multiplica pelas ligações) × Xis (cor + forma + cascata + mods).
import { links } from './board.js';

const val = c => c.n || 0;

export function colorMult(cards) {
  const set = [...new Set(cards.map(c => c.c))].sort().join(''), k = set.length;
  if (k === 1) return [3, 'Mono'];
  if (k === 2) return set === 'GR' || set === 'BY' ? [2, 'Complementar'] : [1.5, 'Análogo'];
  if (k === 3) return [2, 'Trio'];
  return [4, 'Arco-íris'];
}

// steps = cada passo da conta, para a UI animar
export function scoreShape(board, n, sh, lvl, mods) {
  const ms = mods.map(m => (typeof m === 'string' ? { id: m } : m)); // aceita ids soltos ou { id, ... }
  const has = id => ms.some(m => m.id === id);
  const cs = sh.idx.map(i => board[i]), sq = sh.k === 'Quadrado';
  let acc = val(cs[0]);
  const steps = [String(acc)];
  for (let k = 1; k < cs.length; k++) {
    const t = links(cs[k - 1], cs[k]), v = val(cs[k]);
    if (t.c) { const w = has('plus') ? 2 * v : v; acc += w; steps.push('+' + w); }
    if (t.s) { const w = Math.max(1, v) + (has('sym') ? 1 : 0); acc *= w; steps.push('×' + w); }
    if (t.n) { acc += 10; steps.push('+10'); }
  }
  const all = cs.slice(), df = sh.idx[1] - sh.idx[0];
  if (has('vert') && df === n) { acc *= 2; steps.push('Prumo ×2'); }
  if (has('diag') && (df === n + 1 || df === n - 1)) { acc += 30; steps.push('+30'); }
  if (sh.top != null) {
    const tp = board[sh.top], w = Math.max(1, val(tp)) + (has('tee') ? 2 : 0);
    acc *= w; steps.push('T×' + w); all.push(tp);
  }
  if (sq || cs.length === 4) { const bz = sh.k === 'Z' ? 25 : 20; acc += bz; steps.push('+' + bz); }
  else if (cs.length === 5) { acc += 50; steps.push('+50'); }
  const [m, name] = colorMult(all);
  const mult = m + lvl + (sq || sh.k === 'Z' ? 1 : 0) + (has('mult') ? 1 : 0);
  const pts = Math.round(acc * mult);
  return {
    pts, chips: acc, mult, steps,
    text: `${sh.k}: ${steps.join(' ')} = O ${acc} × X ${mult} (${name}${lvl ? ', cascata +' + lvl : ''}) → ${pts}`,
  };
}
