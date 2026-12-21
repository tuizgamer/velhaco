// Evento do caminho ou Banco da praça: custo e ganho de cada opção, e sempre dá para seguir sem escolher.
import { apply, evOk } from '../engine/index.js';
import { EV } from '../content/events.js';
import { MOLDES } from '../content/rules.js';
import { guardarPartida } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar, ondeVai } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, { run }, ir) {
  const opcoes = () => (run.ev === 'banco'
    ? [t('ev.banco.o0'), ...MOLDES.map(m => t('ev.banco.m', { shape: t('molde.' + m), lv: run.lv[m], next: run.lv[m] + 1 }))]
    : [0, 1].map(i => t(`ev.${run.ev}.o${i}`, { n: run.ev === 'afiador' ? EV.afiador[i] : EV[run.ev] })));
  const html = () => quadro({
    cls: 'balcao feira evento', titulo: t(`ev.${run.ev}.name`), saldo: run.coins, voltar: false,
    topo: `<span class="pessoa" data-p="${esc(run.ev)}" aria-hidden="true"></span>`,
    corpo: `<p class="ev-texto">${esc(t(`ev.${run.ev}.text`))}</p>${opcoes().map((o, i) => `<button class="bt parada" type="button" data-cabe data-o="${i}" data-k="o${i}" aria-disabled="${!evOk(run, i)}">${esc(o)}</button>`).join('')}`,
    pe: botao(t('ev.skip'), { cls: 'tabuleta', o: -1 }),
  });
  return ligar(el, html, d => {
    if (d.o == null || !apply(run, { t: 'ev', o: +d.o })) return false;
    if (+d.o >= 0) snd('buy');
    guardarPartida(run);
    ir(ondeVai(run), { run });
  }).soltar;
}
