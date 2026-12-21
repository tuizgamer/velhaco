// Regras escritas na folha, com um mini tabuleiro 3×3 antes da regra das formas.
import { shapeName } from '../engine/index.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { botao, quadro } from '../pecas/quadro.js';
import { FORMAS, mini } from '../pecas/formas.js';
import { ligar } from './base.js';

export function montar(el, params, ir) {
  const volta = params?.volta === 'opcoes' ? 'opcoes' : 'menu';
  const regra = n => `<div class="bloco"><p>${rico(t('rl.' + n))}</p></div>`;
  const formas = FORMAS.map(([k, c]) => `<div class="bloco forma">${mini(k, c)}<div><b>${esc(shapeName(k))}</b><p>${esc(t(k.startsWith('Linha') ? 'cp.d.line' : 'cp.d.' + k, { n: 3 }))}</p></div></div>`).join('');
  const html = () => quadro({
    cls: 'balcao so-folha regras', titulo: t('aria.rules'),
    corpo: [1, 2].map(regra).join('') + `<div class="formas">${formas}</div>` + [3, 4, 5, 6, 7, 8].map(regra).join(''),
    pe: botao(t('aj.tut'), { a: 'tutorial', cls: 'tabuleta' }),
  });
  const { soltar } = ligar(el, html, d => ir(...(d.a === 'tutorial' ? ['partida', { tutorial: true }] : [volta])));
  return soltar;
}
