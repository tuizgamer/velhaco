// Espaço de Trapaça: vazio ou com o ícone. m = { id, fin } de run.mods, ou null.
import { FINISHES, modById } from '../content/mods.js';
import { MOLDES } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';

// o acabamento muda a tampa inteira (mesa.css): ouro polido, prata ou cristal
const doFin = fin => (fin && fin !== 'base' ? ` data-f="${esc(fin)}"` : '');
// Só a tampa pintada (sem botão), para vistas: Compêndio e oferta. id = id da Trapaça ou 'molde'. A ordem na folha está em mesa.css.
export const tampaArte = (id, fin) => `<span class="tamp" data-t="${esc(id)}"${doFin(fin)} aria-hidden="true"></span>`;

// exp (só na partida): o balão de efeito está aberto (true) ou fechado (false); sem ele, o botão não leva aria-expanded
// est (só na partida): classes agiu (val = "×2"), vai (prévia), apagada (outra está agindo) e fixa (efeito sempre ligado)
export function tampinha(m, i, sel, exp, est = [], val = '') {
  if (!m) return `<span class="tamp vazia" role="img" aria-label="${esc(t('pt.aviso.vazio'))}"></span>`;
  const d = modById(m.id), desc = m.fin && m.fin !== 'base' ? `${d.desc}. ${FINISHES[m.fin].name}: ${FINISHES[m.fin].desc}` : d.desc;
  const agiu = est.includes('agiu'), vai = est.includes('vai'), fixa = est.includes('fixa');
  const ouve = [agiu ? t('pt.tamp.valeu', { v: val }) : vai ? t('pt.tamp.vai') : '', fixa ? t('pt.tamp.fixa') : ''].filter(Boolean).join(', ');
  return `<button class="tamp${sel ? ' sel' : ''}${est.map(c => ' ' + esc(c)).join('')}" data-t="${esc(d.id)}"${doFin(m.fin)} data-m="${i}" data-k="m${i}"${exp === undefined ? '' : ` aria-expanded="${exp}"${exp ? ' aria-controls="balao-tamp"' : ''}`} aria-label="${esc(t('pt.tamp.aria', { icon: d.icon, name: d.name, desc }) + (ouve ? ` (${ouve})` : ''))}"><span aria-hidden="true">${esc(d.icon)}</span>${agiu ? `<i class="raios" aria-hidden="true"><i></i><i></i><i></i></i><b class="val" aria-hidden="true">${esc(val)}</b>` : ''}</button>`;
}

// Os Moldes da partida numa tampinha azul só, fora das 5 vagas: o número é a soma dos níveis, e o balão (balaoMoldes) diz quais. lv = run.lv; sem nenhum nível, nada
export function tampaMoldes(lv, aberto, est = []) {
  const n = MOLDES.reduce((a, k) => a + lv[k], 0);
  if (!n) return '';
  const ouve = est.includes('agiu') ? ` (${t('pt.molde.valeu')})` : est.includes('vai') ? ` (${t('pt.tamp.vai')})` : '';
  return `<button class="tamp moldes${aberto ? ' sel' : ''}${est.map(c => ' ' + esc(c)).join('')}" type="button" data-t="molde" data-m="molde" data-k="mmolde" aria-expanded="${!!aberto}"${aberto ? ' aria-controls="balao-tamp"' : ''} aria-label="${esc(`${t('s.moldes')}: ${n}${ouve}`)}">`
    + `<b class="nv" aria-hidden="true">${esc(n)}</b>${est.includes('agiu') ? '<i class="raios" aria-hidden="true"><i></i><i></i><i></i></i>' : ''}</button>`;
}
