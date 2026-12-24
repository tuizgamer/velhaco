// Casa do tabuleiro. ligs = sinais das ligações que saem desta casa: [{ d: 'd'|'b'|'db'|'be', s: '+×', o }]; o = a vez dela na conta (corte.css).
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { giz } from './giz.js';
import { carta, nomeCarta } from './carta.js';

export function casa({ i, n, c, foco, alvo, fant, pronta, ctr, dica, clr, caiu, pop, ligs = [] }) {
  const cls = ['casa', c ? '' : 'vazia', (i % n) + 1 === n ? 'fc' : '', ((i / n) | 0) + 1 === n ? 'fl' : '', alvo ? 'alvo' : '', pronta ? 'pronta' : '', dica ? 'dica' : '', clr ? 'clr' : '', caiu ? 'caiu' + Math.min(caiu, 3) : '', c && c.x ? (c.a === 'pedra' ? 'pedra' : 'gelo') : '', c?.q ? 'rachado' : ''];
  const dentro = !c ? '' : c.x && !c.a ? '<span class="gelo-b" aria-hidden="true"></span>' : carta(c);
  const sinais = fant ? fant.s + (fant.ctr ? '≠' : '') : '';
  const prev = fant ? `<span class="fantbox">${sinais ? `<span class="fant" data-cabe>${giz(sinais)}</span>` : ''}${fant.pts ? `<span class="fpts" data-cabe>${giz('+' + fant.pts)}</span>` : ''}</span>` : '';
  const selo = pronta ? `<span class="selo" aria-hidden="true">${ctr ? '≠' : '✓'}</span>` : '';
  const o = c ? nomeCarta(c) : t('cell.empty');
  const nome = t('cell.aria', { r: ((i / n) | 0) + 1, c: (i % n) + 1, what: fant ? `${o}, ${sinais}${fant.pts ? ' +' + fant.pts : ''}` : o });
  return `<button class="${cls.filter(Boolean).join(' ')}" data-i="${i}" data-k="i${i}" tabindex="${foco ? 0 : -1}" aria-label="${esc(nome)}">${dentro}${prev}${selo}${pop ? `<span class="pop" data-cabe>${giz(pop)}</span>` : ''}${ligs.map((l, k) => `<span class="lig ${l.d}${l.o ? ' o' + l.o : ''}" data-cabe>${giz(l.s, i + k)}</span>`).join('')}</button>`;
}
