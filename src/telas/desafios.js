// Desafios da Velha: seis molduras com as Velhas, a folha com a regra e a história, e a placa de couro ENFRENTAR. A letra é a que ela guarda (PRD §4.2).
// Com as 6 letras, a folha leva à mesa de Dona Risca: o retrato dela toma o lugar das molduras e a letra é o O.
import { BOSSES, bossById } from '../content/bosses.js';
import { velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { placa, botaoPerg } from '../pecas/ui.js';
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
      return `<button class="moldura${v ? ' feita' : ''}" type="button" data-id="${x.id}" data-k="v-${x.id}" aria-pressed="${x.id === sel}" aria-label="${esc(`${x.name}. ${x.rule} ${v ? `${t('boss.done')} · ${LETRA[x.id]}` : t('ds.pend')}`)}"><span class="v-ret" aria-hidden="true"></span><span class="v-rot" aria-hidden="true">${esc(x.name)}</span><span class="v-plq" aria-hidden="true">${v ? LETRA[x.id] : '?'}</span>${v ? '<i class="v-cera" aria-hidden="true"></i>' : ''}<i class="v-pino" aria-hidden="true"></i></button>`;
    }).join('');
    // seis carimbos (V E L H A C) e o sétimo, do O, depois do traço
    const nome = [...NOME.slice(0, 6)].map(l => `<i${letras.includes(l) ? ' class="on"' : ''}>${letras.includes(l) ? l : ''}</i>`).join('') + `<s aria-hidden="true"></s><i class="sete${letras.includes('O') ? ' on' : ''}">${letras.includes('O') ? 'O' : '?'}</i>`;
    const mesa = sel === 'risca' ? botaoPerg(t('ds.seis'), 'ic-velha', { a: 'seis' })
      : `<button class="risca-box${seis ? ' livre' : ''}" type="button" data-id="risca" data-k="risca"${seis ? '' : ' aria-disabled="true"'}><span class="rb-ret" aria-hidden="true"></span><span>${esc(t(seis ? 'ds.risca' : 'ds.reuna'))}</span></button>`;
    return quadro({
      cls: 'balcao velhas', titulo: t('m.boss'), bq: true,
      topo: sel === 'risca' ? `<div class="molduras solo"><span class="v-grande" role="img" aria-label="${esc(b.name)}"></span></div>` : `<div class="molduras">${molduras}</div>`,
      corpo: `<div class="cab"><h2>${esc(b.name)}</h2><span class="etq">${esc(t(sel === 'risca' ? 'ds.tag.risca' : 'ds.tag'))}</span></div><p>${esc(b.rule)}</p>${vencida ? `<p class="estado">✓ ${esc(t('boss.done'))} · ${LETRA[sel]}</p>` : ''}<div class="nome" role="img" aria-label="${esc(t('ds.prog.aria', { n: letras.length, l: letras.join(', ') || t('ds.nenhuma') }))}">${nome}</div>${mesa}${vencida ? `<p class="hist">${esc(t('hist.' + sel))}</p>` : ''}`,
      pe: placa(t('ds.enfrentar', { name: b.name }), '', { a: 'jogar' }),
    });
  };
  return ligar(el, html, d => {
    if (d.id) sel = d.id;
    else if (d.a === 'seis') sel = BOSSES[0].id;
    else if (d.a === 'jogar') ir('baralhos', { modo: sel });
    else ir('menu');
  }).soltar;
}
