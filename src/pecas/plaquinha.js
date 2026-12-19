// Pontos / meta. Normal, perto (faltam menos de 10% da meta) ou batida.
import { t, getLang } from '../i18n.js';
import { esc } from './esc.js';

export const estadoPlaca = (score, target) => (score >= target ? 'batida' : target - score < target * 0.1 ? 'perto' : 'normal');

export function plaquinha({ score, target }) {
  const e = estadoPlaca(score, target), f = n => n.toLocaleString(getLang());
  const tag = e === 'normal' ? '' : `<span class="tag">${esc(t(e === 'perto' ? 'pt.perto' : 'pt.batida'))}</span>`;
  const pontos = `${f(score)} / ${f(target)}`;
  return `<div class="placa ${e}" role="img" aria-label="${esc(t('pt.pontos.aria', { score, target }))}"><div class="linha" data-cabe><b class="num${pontos.length > 11 ? ' longo' : ''}">${esc(pontos)}</b>${tag}</div><progress class="prog" max="${esc(target)}" value="${esc(Math.min(score, target))}"></progress></div>`;
}
