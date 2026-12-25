// Pontuação de uma forma: Bolas (soma/multiplica pelas ligações) × Xis (cor + forma + cascata + mods).
import { links, cellsOf, shapeName, moldeOf, alinhadas, presas, isNum } from './board.js';
import { MOLDE_BONUS, ALINHA, CADEIA } from '../content/rules.js';
import { t } from '../i18n.js';

const val = c => c.n || 0;

// Trapaças que agiram: uma entrada por Trapaça (i = índice em mods). '+' e 'T$' somam, '×' fica com o maior; f = só o Acabamento, o efeito do id vale mais
export function junta(ag, { i, op, n, f }) {
  const k = ag.findIndex(a => a.i === i), a = ag[k];
  if (!a || (a.f && !f)) ag[a ? k : ag.length] = f ? { i, op, n, f } : { i, op, n };
  else if (!f || a.f) a.n = a.op === '×' ? Math.max(a.n, n) : a.n + n;
  return ag;
}

export function colorMult(cards, monoX = 3) {
  const set = [...new Set(cards.map(c => c.c))].sort().join(''), k = set.length;
  if (k === 1) return [monoX, 'Mono'];
  if (k === 2) return set === 'GR' || set === 'BY' ? [2, 'Complementar'] : [1.5, 'Análogo'];
  if (k === 3) return [2, 'Trio'];
  return [4, 'Arco-íris'];
}

// steps = cada passo da conta, para a UI animar.
// As Trapaças valem na ordem da bandeja (ms), que o jogador troca no Mascate, por isso o laço sobre ms.
// rules = { eclipse, dull, lv, broken } (rulesOf em run.js): eclipse = ligação de Tipo não multiplica; dull = cor sem Família;
// lv = níveis dos Moldes; broken = casas de Vidro que quebraram neste turno (sem o ×2). Devolve também coins (Dourada, Canto): quem aplica é o resolve;
// ag = as Trapaças que de fato agiram (junta), e cadeia = Bolas da Cadeia alimentar, para a tela.
export function scoreShape(board, n, sh, lvl, mods, { eclipse, dull, lv, broken, monoX, eq, orbita, cadeia, noDiag } = {}) {
  const ms = mods.map(m => (typeof m === 'string' ? { id: m } : m)); // aceita ids soltos ou { id, ... }
  const has = id => ms.some(m => m.id === id);
  const ag = [], fins = [], age = (id, op, n) => junta(ag, { i: ms.findIndex(m => m.id === id), op, n });
  const acab = (i, op, n) => junta(fins, { i, op, n, f: 1 });
  const cs = sh.idx.map(i => board[i]), sq = sh.k === 'Quadrado', ctr = sh.k === 'Contraste';
  let acc = val(cs[0]), firstX = true;
  const steps = [String(acc)];
  if (ctr) { acc = cs.reduce((a, c) => a + val(c), 0) + 30; steps[0] = t('step.contraste', { n: acc }); } // sem ligações: só soma + 30
  for (let k = 1; !ctr && k < cs.length; k++) {
    const lk = links(cs[k - 1], cs[k], dull), v = val(cs[k]);
    if (lk.c) { const w = has('plus') ? 2 * v : v; acc += w; steps.push('+' + w); if (w > v) age('plus', '+', w - v); }
    if (lk.s && !eclipse) {
      const w = (v === 0 && has('zero') ? 2 : Math.max(1, v)) + (has('sym') ? 1 : 0);
      acc *= w; steps.push('×' + w);
      if (has('sym')) age('sym', '+', 1);
      if (v === 0 && has('zero')) age('zero', '×', 2);
      if (firstX && has('eco')) { acc *= w; steps.push(t('step.bis', { w })); age('eco', '×', w); }
      firstX = false;
    }
    if (lk.n) { const w = (eq ?? 10) + (has('igual') ? 5 : 0); acc += w; steps.push('+' + w); if (has('igual')) age('igual', '+', 5); }
  }
  if (sh.k === 'Alinhamento') { acc = Math.max(acc, cs.reduce((a, c) => a + val(c), 0)) + ALINHA.bolas; steps.push('+' + ALINHA.bolas); } // sem ligação, conta a soma dos Valores
  const comidas = cadeia ? presas(board, n, cellsOf(sh), noDiag) : [];
  const come = comidas.length && comidas.reduce((a, i) => a + val(board[i]), CADEIA.bolas); // o bônus é um só por forma
  if (come) { acc += come; steps.push(t('step.cadeia', { n: come })); }
  const all = cs.slice(), df = sh.idx[1] - sh.idx[0];
  if (sh.top != null) all.push(board[sh.top]);
  const cells = cellsOf(sh), touch = new Set(cells), corners = [0, n - 1, n * (n - 1), n * n - 1], mid = n % 2 ? [(n * n - 1) / 2] : [n * n / 2 - n / 2 - 1, n * n / 2 - n / 2, n * n / 2 + n / 2 - 1, n * n / 2 + n / 2];
  let coins = cells.reduce((a, i) => a + (board[i].e === 'ouro' ? 1 : board[i].e === 'ouro+' ? 2 : 0), 0); // Ouro+ rende T$2
  if (coins) steps.push(t('step.ouro', { n: coins }));
  if (ctr && orbita && alinhadas(cs)) { coins += ALINHA.moedas; steps.push(t('step.alinha', { n: ALINHA.moedas })); }
  for (const { id } of ctr ? [] : ms) { // mods de posição/ligação não valem no Contraste
    if (id === 'vert' && df === n) { acc *= 2; steps.push(t('step.vert')); age(id, '×', 2); }
    else if (id === 'diag' && (df === n + 1 || df === n - 1)) { acc += 30; steps.push('+30'); age(id, '+', 30); }
    else if (id === 'centro' && mid.some(i => touch.has(i))) { acc *= 2; steps.push(t('step.centro')); age(id, '×', 2); }
    else if (id === 'trio' && all.every(c => isNum(c) && c.n === all[0].n)) { acc *= 3; steps.push(t('step.trio')); age(id, '×', 3); }
    else if (id === 'chao' && cells.some(i => i >= n * (n - 1))) { acc *= 2; steps.push(t('step.chao')); age(id, '×', 2); }
    else if (id === 'canto') {
      const k = cells.filter(i => corners.includes(i)).length;
      if (k) { coins += k; steps.push(t('step.canto', { n: k })); age(id, 'T$', k); }
    }
  }
  if (sh.top != null) {
    const w = Math.max(1, val(board[sh.top])) + (has('tee') ? 2 : 0);
    acc *= w; steps.push(t('step.tee', { w }));
    if (has('tee')) age('tee', '+', 2);
  }
  if (sq || cs.length === 4) { const bz = sh.k === 'Z' ? 25 : 20; acc += bz; steps.push('+' + bz); }
  else if (cs.length === 5) { acc += 50; steps.push('+50'); }
  const mk = moldeOf(sh.k), L = (lv && lv[mk]) || 0, [mc, mx] = MOLDE_BONUS[mk] || [0, 0]; // Contraste não tem Molde
  if (L) { acc += mc * L; steps.push(t('step.molde', { lv: L, chips: mc * L, xis: mx * L })); }
  ms.forEach(({ fin }, i) => { if (fin === 'brilho') { acc += 30; steps.push(t('step.brilho')); acab(i, '+', 30); } });
  const [m, name] = ctr ? [4, 'Contraste'] : colorMult(all, monoX), kinds = new Set(all.map(c => c.c)).size;
  let mult = m + lvl + (sq || sh.k === 'Z' ? 1 : 0) + mx * L;
  ms.forEach(({ id, fin }, i) => {
    if (id === 'mult') { mult += 1; age(id, '+', 1); }
    else if (id === 'casc') { mult += lvl; if (lvl > 0) age(id, '+', lvl); }
    else if (id === 'arco') { mult += kinds; age(id, '+', kinds); }
    else if (id === 'mono' && kinds === 1) { mult *= 2; age(id, '×', 2); }
    else if (id === 'torre' && cells.some(i => i < n)) { mult += 3; steps.push(t('step.torre')); age(id, '+', 3); }
    if (fin === 'holo') { mult += 3; steps.push(t('step.holo')); acab(i, '+', 3); }
    else if (fin === 'prisma') { mult *= 3; steps.push(t('step.prisma')); acab(i, '×', 3); }
  });
  for (const i of cells) {
    if (!/^vidro/.test(board[i].e || '')) continue;
    if (broken && broken.has(i)) steps.push(t('step.vidro.q'));
    else { mult *= 2; steps.push(t('step.vidro')); }
  }
  let pts = Math.round(acc * mult);
  if (has('repete') && lvl >= 2) { pts *= 2; steps.push(t('step.repete')); age('repete', '×', 2); }
  for (const a of fins) if (!ag.some(x => x.i === a.i)) ag.push(a);
  return {
    pts, chips: acc, mult, steps, coins, ag, cadeia: come,
    text: t('sc.text', { k: shapeName(sh.k, L), steps: steps.join(' '), chips: acc, mult, name: t('cm.' + name), casc: lvl ? t('sc.casc', { n: lvl }) : '', pts }),
  };
}
