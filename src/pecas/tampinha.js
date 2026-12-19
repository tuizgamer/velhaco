// Espaço de Trapaça: vazio ou com o ícone. m = { id } de run.mods, ou null.
import { modById } from '../content/mods.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

export function tampinha(m, i, sel) {
  if (!m) return `<span class="tamp vazia" role="img" aria-label="${esc(t('pt.aviso.vazio'))}"></span>`;
  const d = modById(m.id);
  return `<button class="tamp${sel ? ' sel' : ''}" data-m="${i}" data-k="m${i}" aria-label="${esc(t('pt.tamp.aria', { icon: d.icon, name: d.name, desc: d.desc }))}"><span aria-hidden="true">${esc(d.icon)}</span></button>`;
}
