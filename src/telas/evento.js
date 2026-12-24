// Evento do caminho ou Banco da praça: custo e ganho de cada opção. Tocar numa opção a seleciona; CONFIRMAR ESCOLHA age. Sempre dá para seguir sem escolher.
import { apply, evOk } from '../engine/index.js';
import { EV } from '../content/events.js';
import { MOLDES } from '../content/rules.js';
import { guardarPartida } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { opcaoEv } from '../pecas/opcao.js';
import { mini, FORMAS } from '../pecas/formas.js';
import { especial } from '../pecas/amostra.js';
import { ligar, seguirCaminho } from './base.js';
import { snd } from '../som/efeitos.js';

const ic = nome => `<i class="ui-ic ${nome}" aria-hidden="true"></i>`;
const cap = s => `<i class="ev-cap" aria-hidden="true">${esc(s)}</i>`; // tampinha simples com o valor
const forma = m => mini(m, FORMAS.find(f => f[0].startsWith(m))[1]);

export function montar(el, { run }, ir) {
  let sel = null; // índice da opção marcada, ainda sem confirmar
  // [ícone, texto, custo em T$ (0 = grátis)] de cada opção do evento atual
  const opcoes = () => {
    const ev = run.ev, n = i => (ev === 'afiador' ? EV.afiador[i] : EV[ev]), o = i => t(`ev.${ev}.o${i}`, { n: n(i) });
    if (ev === 'banco') return [[ic('ic-pular'), t('ev.banco.o0'), 0], ...MOLDES.map(m => [forma(m), t('ev.banco.m', { shape: t('molde.' + m), lv: run.lv[m], next: run.lv[m] + 1 }), 0])];
    if (ev === 'troca') return [[cap('+T$' + EV.troca), o(0), 0], [ic('ic-trocar'), o(1), 0]];
    if (ev === 'ourives') return [[especial('ouro'), o(0), 0], [cap('T$' + EV.ourives), o(1), EV.ourives]];
    return [0, 1].map(i => [cap('T$' + EV.afiador[i]), o(i), EV.afiador[i]]);
  };
  const html = () => quadro({
    cls: `balcao feira evento${t(`ev.${run.ev}.name`).length > 17 ? ' longo' : ''}`, titulo: t(`ev.${run.ev}.name`), saldo: run.coins, bq: true,
    topo: `<div class="ev-ret"><span class="pessoa" data-p="${esc(run.ev)}" aria-hidden="true"></span><p class="ev-fita">${esc(t(`ev.${run.ev}.text`))}</p></div>`,
    corpo: `<p class="ev-texto">${esc(t(`ev.${run.ev}.text`))}</p><div class="ev-lista" role="radiogroup" aria-label="${esc(t('ev.opcoes'))}">${opcoes().map(([icone, texto, custo], i) => {
      const off = !evOk(run, i), curto = run.coins < custo;
      return opcaoEv({ icone, texto, i, sel: sel === i, off, sem: curto, motivo: curto ? t('falta.tostoes', { n: custo - run.coins }) : t('ev.indisp') });
    }).join('')}</div>`,
    pe: botao(t('ev.skip'), { cls: 'tabuleta', o: -1 }) + placa(t('ev.ok'), '', { a: 'ok' }, sel === null),
  });
  return ligar(el, html, d => {
    if (d.a === 'voltar') return guardarPartida(run), ir('menu'); // a partida já está salva: o evento volta ao abrir "Continuar"
    if (d.o != null && +d.o >= 0) { sel = +d.o; return; }
    const o = d.a === 'ok' ? sel : d.o != null ? -1 : null;
    if (o == null || !apply(run, { t: 'ev', o })) return false;
    if (o >= 0) snd('buy');
    seguirCaminho(run, ir);
  }).soltar;
}
