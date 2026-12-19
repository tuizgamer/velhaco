// Casa do tabuleiro. ligs = sinais das ligações que saem desta casa: [{ d: 'd'|'b'|'db'|'be', s: '+×' }].
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { carta, nomeCarta } from './carta.js';

export function casa({ i, n, c, foco, alvo, fant, tira, pronta, ctr, clr, pop, ligs = [] }) {
  const cls = ['casa', c ? '' : 'vazia', (i % n) + 1 === n ? 'fc' : '', ((i / n) | 0) + 1 === n ? 'fl' : '', alvo ? 'alvo' : '', tira ? 'tira' : '', pronta ? 'pronta' : '', clr ? 'clr' : '', c && c.x ? (c.a === 'pedra' ? 'pedra' : 'gelo') : ''];
  const dentro = !c ? '' : c.x ? `<span class="bloco">${c.a === 'pedra' ? '▣' : '❄'}</span>` : carta(c);
  const sinais = fant ? fant.s + (fant.ctr ? '≠' : '') : '';
  const prev = fant ? `<span class="fantbox">${sinais ? `<span class="fant" data-cabe>${esc(sinais)}</span>` : ''}${fant.pts ? `<span class="fpts" data-cabe>+${esc(fant.pts)}</span>` : ''}</span>` : '';
  const selo = pronta ? `<span class="selo" aria-hidden="true">${ctr ? '≠' : '✓'}</span>` : '';
  const volta = tira ? '<span class="volta" aria-hidden="true">↩</span>' : '';
  const o = c ? nomeCarta(c) + (tira ? ', ' + t('pt.tirar') : '') : t('cell.empty');
  const nome = t('cell.aria', { r: ((i / n) | 0) + 1, c: (i % n) + 1, what: fant ? `${o}, ${sinais}${fant.pts ? ' +' + fant.pts : ''}` : o });
  return `<button class="${cls.filter(Boolean).join(' ')}" data-i="${i}" data-k="i${i}" tabindex="${foco ? 0 : -1}" aria-label="${esc(nome)}">${dentro}${prev}${selo}${volta}${pop ? `<span class="pop" data-cabe>${esc(pop)}</span>` : ''}${ligs.map(l => `<span class="lig ${l.d}" data-cabe>${esc(l.s)}</span>`).join('')}</button>`;
}
