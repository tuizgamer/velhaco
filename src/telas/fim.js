// Fim da partida: pontos e meta, dica, o que entrou no Banco, conquistas e Trapaças liberadas.
import { defeatTip } from '../engine/index.js';
import { EXCL } from '../content/conquistas.js';
import { modById } from '../content/mods.js';
import { coinsOf, achById } from '../meta/conquistas.js';
import { colecao, comecar, encerrar, optsDe } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { placa, botaoPerg } from '../pecas/ui.js';
import { ligar, dizer } from './base.js';
import { falar, snd } from '../som/efeitos.js';

export function montar(el, { run }, ir) {
  const venceu = run.phase === 'victory', p = encerrar(run), d = defeatTip(run), n = run.blind + 1;
  const linhas = venceu ? [t('end.won', { n }), t('end.total', { score: run.score, target: run.target })]
    : [run.endless ? t('end.inf', { n }) : t('end.lost.s', { score: run.score, target: run.target, n }), t('end.miss', { n: d.miss }), d.tip];
  const premios = [
    ...(p.guardou ? [t('fm.guardou', { n: p.guardou })] : []),
    ...p.ach.map(id => { const v = achById(id).verso; return '★ ' + (v && EXCL[v] ? t('end.ach.v', { name: t(`ach.${id}.n`), n: coinsOf(id), v: t('arm.t.' + v) }) : t('end.ach.row', { name: t(`ach.${id}.n`), n: coinsOf(id) })); }),
    ...p.unl.map(id => '▲ ' + t('end.unl', { name: modById(id).name })), ...(p.caos ? [t('rw.caos')] : []),
  ];
  // título, o # de giz, o Pitaco com a fala, a folha com as linhas, a placa de couro e os botões de pergaminho (fim.css)
  const html = () => `<section class="fim ${venceu ? 'venceu' : 'perdeu'}"><h1>${esc(t(venceu ? 'end.vic' : 'end.lost'))}</h1><span class="fim-v" aria-hidden="true"></span>`
    + `<div class="fim-c"><p class="fala">${esc(t(venceu ? 'fm.vence' : 'fm.perde'))}</p><span class="fim-g" aria-hidden="true"></span></div>`
    + `<div class="fim-folha">${linhas.map(l => `<p>${esc(l)}</p>`).join('')}${premios.length ? `<ul>${premios.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`
    + `<div class="fim-pe">${placa(t(venceu && run.boss === 'risca' ? 'fin.ver' : venceu ? 'end.new' : 'end.retry'), '', { a: 'de-novo' })}<div class="fim-tab">`
    + (colecao().pend && !run.dev ? botaoPerg(t('rw.go'), 'ic-pergaminho', { a: 'recompensa' }) : '') + botaoPerg(t('end.menu'), 'ic-porta', { a: 'menu' }) + '</div></div></section>';
  const { soltar } = ligar(el, html, x => {
    if (x.a !== 'de-novo') return ir(x.a, {});
    if (venceu && run.boss === 'risca') ir('final'); // Dona Risca vencida: o final do jogo
    else if (run.dev) ir('partida', { velha: run.boss, baralho: run.deckId }); // partida de teste, pelo endereço
    else if (venceu) ir('baralhos', {});
    else ir('partida', { run: comecar(optsDe(run)) });
  });
  snd(venceu ? 'win' : 'lose');
  falar(t(venceu ? 'fm.vence' : 'fm.perde'), 0.8); // depois da vinheta
  el.querySelector('[data-a="de-novo"]').focus();
  dizer(venceu ? t('live.win') : t('live.lost', { score: run.score, target: run.target }));
  return soltar;
}
