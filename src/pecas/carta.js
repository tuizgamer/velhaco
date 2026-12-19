// Carta da mão (botão, com h) e do tabuleiro (sem h). Arte aprovada em src/arte/cartas (recortada por ferramentas/recortar-cartas.py).
import { SYMBOL_GLYPH } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

const ESP = { ouro: '✦', 'ouro+': '✦✦', vidro: '◇', 'vidro+': '◇◇' };

// baralho em uso: muda a arte (classe d-<id> no <html>) e o nome das Famílias no Monocromo
let roupa = 'inicial';
export function vestir(id) {
  document.documentElement.classList.remove('d-' + roupa);
  roupa = id;
  document.documentElement.classList.add('d-' + roupa);
}
export const nomeCor = c => t((roupa === 'mono' ? 'color.mono.' : 'color.') + c);

export const nomeCarta = c => {
  if (c.x) return t(c.a === 'pedra' ? 'card.pedra' : 'card.ice');
  const base = c.a ? t('act.' + c.a) + (c.c && c.c !== 'W' ? ', ' + nomeCor(c.c) : '') : `${nomeCor(c.c)}, ${t('sym.' + c.s)}, ${c.n}`;
  return c.e ? `${base}, ${t('card.' + c.e)}` : base;
};

export function carta(c, { h, sel, sem, dica } = {}) {
  // desenho e moldura vêm do CSS, por classe: Família (fR), Tipo (sa) e ação (a-skip)
  const cls = ['carta', 'f' + (c.c && c.c !== 'W' ? c.c : 'W'), c.a ? 'acao a-' + c.a : `num s${c.s} v${c.n}`, c.e ? 'esp ' + c.e.replace('+', '') : ''];
  const miolo = '<span class="desenho"></span>' + (c.a
    ? `${c.a === 'p2' ? '<span class="canto"><b>+2</b></span>' : ''}<span class="rot" data-cabe>${esc(c.a === 'pedra' ? t('lbl.pedra') : t('act.' + c.a))}</span>`
    : `<span class="canto"><b>${esc(c.n)}</b><i>${SYMBOL_GLYPH[c.s]}</i></span>`);
  const inner = `<span class="miolo">${miolo}${c.e ? `<span class="selo-esp">${ESP[c.e]}</span>` : ''}</span>`;
  if (h === undefined) return `<span class="${cls.join(' ')}">${inner}</span>`;
  if (sel) cls.push('sel');
  if (sem) cls.push('sem');
  if (dica) cls.push('dica');
  return `<button class="${cls.join(' ')}" data-h="${h}" data-k="h${h}" aria-pressed="${!!sel}" aria-disabled="${!!sem}" aria-label="${esc(nomeCarta(c))}">${inner}</button>`;
}
