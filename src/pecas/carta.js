// Carta da mão (botão, com h) e do tabuleiro (sem h). O desenho é o mesmo; a Família vem da moldura com hachura.
import { SYMBOL_GLYPH } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

const ACAO = { skip: '⏭', p2: '+2', wild: '★', clear: '✕', pedra: '▣' };
const ESP = { ouro: '✦', 'ouro+': '✦✦', vidro: '◇', 'vidro+': '◇◇' };

export const nomeCarta = c => {
  if (c.x) return t(c.a === 'pedra' ? 'card.pedra' : 'card.ice');
  const base = c.a ? t('act.' + c.a) + (c.c && c.c !== 'W' ? ', ' + t('color.' + c.c) : '') : `${t('color.' + c.c)}, ${t('sym.' + c.s)}, ${c.n}`;
  return c.e ? `${base}, ${t('card.' + c.e)}` : base;
};

export function carta(c, { h, sel, sem } = {}) {
  const cls = ['carta', 'f' + (c.c && c.c !== 'W' ? c.c : 'W'), c.a ? 'acao' : 'num', c.e ? 'esp ' + c.e.replace('+', '') : ''];
  const miolo = c.a
    ? `<span class="grande">${ACAO[c.a]}</span><span class="rot" data-cabe>${esc(c.a === 'pedra' ? t('lbl.pedra') : t('act.' + c.a))}</span>`
    : `<span class="canto"><b>${esc(c.n)}</b><i>${SYMBOL_GLYPH[c.s]}</i></span><span class="grande">${SYMBOL_GLYPH[c.s]}</span>`;
  const inner = `<span class="miolo">${miolo}${c.e ? `<span class="selo-esp">${ESP[c.e]}</span>` : ''}</span>`;
  if (h === undefined) return `<span class="${cls.join(' ')}">${inner}</span>`;
  if (sel) cls.push('sel');
  if (sem) cls.push('sem');
  return `<button class="${cls.join(' ')}" data-h="${h}" data-k="h${h}" aria-pressed="${!!sel}" aria-disabled="${!!sem}" aria-label="${esc(nomeCarta(c))}">${inner}</button>`;
}
