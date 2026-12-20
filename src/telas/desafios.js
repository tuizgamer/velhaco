// Desafios da Velha: seis molduras com as Velhas, a folha com a regra e a história, e o letreiro JOGAR. A letra é a que ela guarda (PRD §4.2).
// Com as 6 letras, a folha leva à mesa de Dona Risca: o retrato dela toma o lugar das molduras e a letra é o O.
import { BOSSES, bossById } from '../content/bosses.js';
import { velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar } from './base.js';

const LETRA = { gelo: 'V', reta: 'E', eclipse: 'L', pressa: 'H', ladra: 'A', desbotada: 'C', risca: 'O' };
const NOME = 'VELHACO'; // o O é o último, nunca vem de uma Velha
export function montar(el, _, ir) {
  const ganhas = velhas();
  const seis = BOSSES.every(b => ganhas.includes(b.id));
  let sel = seis ? 'risca' : BOSSES.find(b => !ganhas.includes(b.id)).id;
  const html = () => {
    const b = bossById(sel), vencida = ganhas.includes(sel), letras = ganhas.map(id => LETRA[id]);
    const molduras = BOSSES.map(x => {
      const v = ganhas.includes(x.id);
      return `<button class="moldura" type="button" data-id="${x.id}" data-k="v-${x.id}" aria-pressed="${x.id === sel}" aria-label="${esc(`${x.name}. ${x.rule} ${v ? `${t('boss.done')} · ${LETRA[x.id]}` : t('ds.pend')}`)}"><span class="v-ret" aria-hidden="true"></span><span class="v-rot" aria-hidden="true">${esc(x.name)}</span>${v ? `<span class="v-selo" aria-hidden="true">${LETRA[x.id]}</span>` : ''}</button>`;
    }).join('');
    const nome = [...NOME].map(l => `<i>${letras.includes(l) ? l : '_'}</i>`).join('');
    const mesa = sel === 'risca' ? botao(t('ds.seis'), { a: 'seis', cls: 'mesa-seis' })
      : `<button class="bt mesa-risca" type="button" data-cabe data-id="risca" data-k="risca"${seis ? '' : ' aria-disabled="true"'}>${esc(t(seis ? 'ds.risca' : 'ds.risca.lock'))}</button>`;
    return quadro({
      cls: 'balcao velhas', titulo: t('m.boss'),
      topo: sel === 'risca' ? `<div class="molduras solo"><span class="v-grande" role="img" aria-label="${esc(b.name)}"></span></div>` : `<div class="molduras">${molduras}</div>`,
      corpo: `<h2>${esc(b.name)}</h2><p>${esc(b.rule)}</p><p class="estado">${vencida ? `✓ ${esc(t('boss.done'))} · ${LETRA[sel]}` : esc(t('ds.letra'))}</p><div class="nome" role="img" aria-label="${esc(t('ds.prog.aria', { n: letras.length, l: letras.join(', ') || t('ds.nenhuma') }))}">${nome}</div>${mesa}${vencida ? `<p class="hist">${esc(t('hist.' + sel))}</p>` : ''}`,
      pe: botao(t('boss.play'), { a: 'jogar', cls: 'letreiro' }),
    });
  };
  return ligar(el, html, d => {
    if (d.id) sel = d.id;
    else if (d.a === 'seis') sel = BOSSES[0].id;
    else if (d.a === 'jogar') ir('baralhos', { modo: sel });
    else ir('menu');
  }).soltar;
}
