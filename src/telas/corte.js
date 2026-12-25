// O giz que corta a forma depois da conta: um risco por trecho e a poeira que sobe. Só enfeite (aria-hidden), por cima do tabuleiro. Estilo em corte.css.

// trechos [de, até] que o giz percorre: a linha inteira de uma vez; o Quadrado fecha a volta; o T risca também a carta encostada
export function trechos({ k, idx, top }) {
  if (k === 'Quadrado' || k === 'Z') return idx.map((a, i) => [a, idx[i + 1] ?? (k === 'Z' ? null : idx[0])]).filter(x => x[1] !== null);
  return [[idx[0], idx.at(-1)], ...(top == null ? [] : [[idx[1], top]])];
}

// n = casas por lado. Tudo em % do tabuleiro; a CSP não deixa style no HTML, por isso as medidas entram por setProperty
export function cortar(tabuleiro, sh, n) {
  const p = i => [(i % n + 0.5) * 100 / n, (Math.floor(i / n) + 0.5) * 100 / n];
  const peca = (cls, medidas) => {
    const i = document.createElement('i');
    i.className = cls;
    i.setAttribute('aria-hidden', 'true');
    for (const [k, v] of Object.entries(medidas)) i.style.setProperty('--' + k, v);
    tabuleiro.append(i);
  };
  trechos(sh).forEach(([a, b], i, todos) => {
    const [x, y] = p(a), [x2, y2] = p(b), c = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / c, uy = (y2 - y) / c;
    const passa = (todos.length > 2 ? 0.08 : 0.36) * 100 / n; // a linha passa das cartas das pontas; nas voltas, só fecha a quina
    peca('corte', { x: `${x - ux * passa}%`, y: `${y - uy * passa}%`, c: `${c + 2 * passa}%`, g: `${Math.atan2(uy, ux)}rad`, i });
    for (const f of [0.1, 0.5, 0.9]) peca('po', { x: `${x + (x2 - x) * f}%`, y: `${y + (y2 - y) * f}%`, i: i + f });
  });
}
