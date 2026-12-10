const C = ['R', 'Y', 'G', 'B'];
const S = ['circulo', 'triangulo', 'quadrado', 'losango'];

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

// canto: numero + simbolo pequeno
const corner = (cls, s, n) => {
  const cn = el('div', cls);
  cn.append(el('span', 'num', n), el('span', `sp tint p-${s}`));
  return cn;
};

const card = (c, s, n, fmt) => {
  const d = el('div', `card ${fmt} k${c}`);
  const mid = el('div', s === 'triangulo' ? 'mid tri' : 'mid');
  mid.append(el('span', `sg tint g-${s}`), el('span', 'num big', n));
  d.append(el('div', `bg tint f-${fmt}`), corner('cn', s, n), mid, corner('cn br', s, n));
  return d;
};

const root = document.getElementById('t');
for (const [titulo, fmt] of [['Retrato', 'ret'], ['Quadrado', 'qua']]) {
  root.append(el('h2', '', titulo));
  C.forEach((c, ci) => {
    const row = el('div', '');
    S.forEach((s, si) => row.append(card(c, s, (ci * 4 + si * 3) % 10, fmt)));
    root.append(row);
  });
}

document.fonts.ready.then(() => document.body.classList.add('ok'));
