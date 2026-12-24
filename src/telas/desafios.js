// Desafios da Velha (desenho vd-c, decisão 27): uma Velha por página, como a Abertura. Cada uma guarda uma letra (PRD §4.2); o O é de Dona Risca,
// que fica tapada até o jogador ter as 6.
import { BOSSES, VELHAS } from '../content/bosses.js';
import { velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botaoTinta, tampa } from '../pecas/ui.js';
import { dizer, ligar } from './base.js';
import { deslizar, pontos } from './deslizar.js';

const LETRA = { gelo: 'V', reta: 'E', eclipse: 'L', pressa: 'H', ladra: 'A', desbotada: 'C', risca: 'O' };
export function montar(el, _, ir) {
  const ganhas = velhas(), max = VELHAS.length;
  const seis = BOSSES.every(b => ganhas.includes(b.id));
  let ix = seis ? max - 1 : BOSSES.findIndex(b => !ganhas.includes(b.id));
  const vizinha = n => VELHAS[(ix + n + max) % max];
  const tapada = b => b.id === 'risca' && !seis;
  const gravura = b => `<i class="ab-g ${tapada(b) ? 'ds-preto' : 'gv-' + b.id}" aria-hidden="true"></i>`;
  const html = () => {
    const b = VELHAS[ix], risca = b.id === 'risca', fora = tapada(b), letras = ganhas.map(id => LETRA[id]);
    const selo = ganhas.includes(b.id) ? `<span class="ds-selo selo-${esc(b.id)}" role="img" aria-label="${esc(t('boss.done'))}"></span>` : '';
    const nome = VELHAS.map(v => {
      const tem = ganhas.includes(v.id), cls = [tem && 'on', v === b && 'aqui', v.id === 'risca' && 'sete'].filter(Boolean).join(' ');
      return `<i${cls ? ` class="${cls}"` : ''} aria-hidden="true">${tem ? LETRA[v.id] : v.id === 'risca' ? '?' : ''}</i>`;
    }).join('');
    const rot = t(ganhas.includes(b.id) ? 'ds.revanche' : 'ds.enfrentar'), enfrentar = botaoTinta(rot, { a: 'jogar' })
      .replace('<button', `<button aria-label="${esc(`${rot}: ${b.name}`)}"${fora ? ' aria-disabled="true"' : ''}`);
    const seta = (a, aria) => `<button class="seta ${a}" type="button" data-a="${a}" data-k="${a}" aria-label="${esc(aria)}"></button>`;
    // .abertura: a mesma parede, barbante, folheto e livreto aberto (abertura.css)
    return `<section class="tela parede abertura desafios"><div class="topo">${tampa('voltar', { a: 'voltar' }, t('back'))}<h1 data-cabe>${esc(t('m.boss'))}</h1></div><i class="chama" aria-hidden="true"></i><div class="corda"></div>`
      + `<div class="ab-folha"><div class="ds-quadro"><div class="ds-fig${risca ? ' v-grande' : ''}">${gravura(b)}${selo}</div></div>`
      + `<div class="ds-tx"><h2>${esc(b.name)}</h2><p>${esc(fora ? t('ds.risca.lock') : b.rule)}</p><i class="risco" aria-hidden="true"></i><p>${esc(t(risca ? 'ds.tag.risca' : 'ds.tag'))}</p>`
      + `<div class="ds-nome" role="img" aria-label="${esc(t('ds.prog.aria', { n: letras.length, l: letras.join(', ') || t('ds.nenhuma') }))}">${nome}</div><i class="risco" aria-hidden="true"></i>${enfrentar}</div>`
      + '<i class="prende"></i><i class="prende"></i></div>'
      + `<div class="ab-viz ant" aria-hidden="true">${gravura(vizinha(-1))}</div><div class="ab-viz" aria-hidden="true">${gravura(vizinha(1))}</div>`
      + `<div class="nav">${seta('ant', t('ds.ant'))}${pontos('', max, ix, t('ds.nde', { n: ix + 1, max }))}${seta('prox', t('ds.prox'))}</div></section>`;
  };
  const passo = n => { ix = (ix + n + max) % max; dizer(VELHAS[ix].name); };
  const L = ligar(el, html, d => {
    if (d.a === 'ant' || d.a === 'prox') passo(d.a === 'ant' ? -1 : 1);
    else if (d.a === 'jogar') ir('baralhos', { modo: VELHAS[ix].id });
    else ir('menu');
  }, el => deslizar(el.querySelector('.ab-folha'), n => { passo(n); L.desenhar(); }));
  const tecla = e => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n && !e.altKey && !e.ctrlKey && !e.metaKey) { passo(n); L.desenhar(); }
  };
  document.addEventListener('keydown', tecla);
  return () => { document.removeEventListener('keydown', tecla); L.soltar(); };
}
