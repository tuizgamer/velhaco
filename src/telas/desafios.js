// Desafios da Velha: seis molduras com as Velhas, a folha com a regra e a história, e o letreiro JOGAR. A letra é a que ela guarda (PRD §4.2).
import { BOSSES, bossById } from '../content/bosses.js';
import { velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar } from './base.js';

const LETRA = { gelo: 'V', reta: 'E', eclipse: 'L', pressa: 'H', ladra: 'A', desbotada: 'C' };
const NOME = 'VELHACO'; // o O é o último, nunca vem de uma Velha
export function montar(el, _, ir) {
  const ganhas = velhas();
  let sel = (BOSSES.find(b => !ganhas.includes(b.id)) || BOSSES[0]).id;
  const html = () => {
    const b = bossById(sel), vencida = ganhas.includes(sel), letras = ganhas.map(id => LETRA[id]);
    const molduras = BOSSES.map(x => {
      const v = ganhas.includes(x.id);
      return `<button class="moldura" type="button" data-id="${x.id}" data-k="v-${x.id}" aria-pressed="${x.id === sel}" aria-label="${esc(`${x.name}. ${x.rule} ${v ? `${t('boss.done')} · ${LETRA[x.id]}` : t('ds.pend')}`)}"><span class="v-ret" aria-hidden="true"></span><span class="v-rot" aria-hidden="true">${esc(x.name)}</span>${v ? `<span class="v-selo" aria-hidden="true">${LETRA[x.id]}</span>` : ''}</button>`;
    }).join('');
    const nome = [...NOME].map(l => `<i>${letras.includes(l) ? l : '_'}</i>`).join('');
    return quadro({
      cls: 'balcao velhas', titulo: t('m.boss'),
      topo: `<div class="molduras">${molduras}</div>`,
      corpo: `<h2>${esc(b.name)}</h2><p>${esc(b.rule)}</p><p class="estado">${vencida ? `✓ ${esc(t('boss.done'))} · ${LETRA[sel]}` : esc(t('ds.letra'))}</p><div class="nome" role="img" aria-label="${esc(t('ds.prog.aria', { n: letras.length, l: letras.join(', ') || t('ds.nenhuma') }))}">${nome}</div>${vencida ? `<p class="hist">${esc(t('hist.' + sel))}</p>` : ''}`,
      pe: botao(t('boss.play'), { a: 'jogar', cls: 'letreiro' }),
    });
  };
  return ligar(el, html, d => {
    if (d.id) sel = d.id;
    else if (d.a === 'jogar') ir('baralhos', { modo: sel });
    else ir('menu');
  }).soltar;
}
