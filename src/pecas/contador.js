// Jogadas ou descartes: marcas cheias (sobram) e vazias (gastas) e o número escrito.
import { t } from '../i18n.js';
import { esc } from './esc.js';

export function contador({ tipo, label, left, max }) {
  const total = Math.max(max, left);
  const marcas = Array.from({ length: total }, (_, k) => `<i class="m${k < left ? ' cheia' : ''}"></i>`).join('');
  return `<div class="cont ${tipo}" data-cabe role="img" aria-label="${esc(t('pt.cont.aria', { label, left, max: total }))}"><span class="tit">${esc(label)}</span><span class="marcas">${marcas}</span><b>${esc(left)}</b></div>`;
}
