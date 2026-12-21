// Espaço de Trapaça: vazio ou com o ícone. m = { id } de run.mods, ou null.
import { modById } from '../content/mods.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

// Só a tampa pintada (sem botão), para vistas: Compêndio e oferta. id = id da Trapaça ou 'molde'. A ordem na folha está em mesa.css.
export const tampaArte = id => `<span class="tamp" data-t="${esc(id)}" aria-hidden="true"></span>`;

// exp (só na partida): o balão de efeito está aberto (true) ou fechado (false); sem ele, o botão não leva aria-expanded
export function tampinha(m, i, sel, exp) {
  if (!m) return `<span class="tamp vazia" role="img" aria-label="${esc(t('pt.aviso.vazio'))}"></span>`;
  const d = modById(m.id);
  return `<button class="tamp${sel ? ' sel' : ''}" data-t="${esc(d.id)}" data-m="${i}" data-k="m${i}"${exp === undefined ? '' : ` aria-expanded="${exp}"${exp ? ' aria-controls="balao-tamp"' : ''}`} aria-label="${esc(t('pt.tamp.aria', { icon: d.icon, name: d.name, desc: d.desc }))}"><span aria-hidden="true">${esc(d.icon)}</span></button>`;
}
