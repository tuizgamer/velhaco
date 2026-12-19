// Desafios da Velha: a partida inteira com a regra de uma delas. A letra é a que ela guarda (PRD §4.2).
import { BOSSES } from '../content/bosses.js';
import { velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar } from './base.js';

const LETRA = { gelo: 'V', reta: 'E', eclipse: 'L', pressa: 'H', ladra: 'A', desbotada: 'C' };
export function montar(el, _, ir) {
  const ganhas = velhas();
  const html = () => quadro({
    cls: 'desafios', titulo: t('m.boss'),
    corpo: `<div class="duas">${BOSSES.map(b => `<article class="bloco velha-c"><span class="velha-i" aria-hidden="true">${esc(b.icon)}</span><div><b>${esc(b.name)}</b><p>${esc(b.rule)}</p><small>${ganhas.includes(b.id) ? `✓ ${esc(t('boss.done'))} · ${LETRA[b.id]}` : esc(t('ds.letra'))}</small></div>${botao(t('boss.play'), { id: b.id, aria: `${t('boss.play')}: ${b.name}` })}</article>`).join('')}</div>`,
  });
  return ligar(el, html, d => (d.id ? ir('baralhos', { modo: d.id }) : ir('menu'))).soltar;
}
