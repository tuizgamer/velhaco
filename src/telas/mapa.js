// Caminho da Feira: 1º a parada, depois a próxima fase. params.ver = só olhar, durante a partida.
import { apply, phaseTarget } from '../engine/index.js';
import { bossById } from '../content/bosses.js';
import { DIFICIL } from '../content/events.js';
import { guardarPartida } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { ligar, ondeVai } from './base.js';

const ICONE = { mascate: '◎', evento: '?', banco: '▤', tesouro: '✦', normal: '●', dificil: '▲', velha: '♛' };
const ganhou = x => (x.k === 'coins' ? t('mp.r.coins', { n: x.n }) : x.k === 'lv' ? t('mp.r.lv', { shape: t('molde.' + x.m), n: x.n }) : x.k === 'card' ? t('mp.r.card', { card: t('card.' + x.e) }) : t('mp.r.disc', { n: x.n > 0 ? '+' + x.n : x.n }));

export function montar(el, { run, ver }, ir) {
  const M = run.map;
  function no(x, b) { // texto de uma fase: meta, regra da Velha e prêmio
    const v = x.boss && bossById(x.boss);
    return t('mp.n.' + x.k, { n: b + 1, goal: phaseTarget(run, b, x.k === 'dificil'), reward: DIFICIL.reward, boss: v?.name, rule: v?.rule });
  }
  const opcao = (i, icone, nome, texto) => `<button class="bloco parada" type="button" data-no="${i}" data-k="no${i}"><span aria-hidden="true">${icone}</span><span><b>${esc(nome)}</b><br>${esc(texto)}</span></button>`;
  function html() {
    const prox = run.blind + 1, parada = M.step === 'stop';
    const escolha = ver ? `<p class="bloco">${esc(t('mp.ro', { n: run.blind + 1 }))}</p>`
      : (M.res.length ? `<p class="bloco"><b>${esc(t('mp.got'))}</b> ${esc(M.res.map(ganhou).join(' · '))}</p>` : '')
        + `<h2>${esc(t(parada ? 'mp.pick.stop' : 'mp.pick.phase'))}</h2><div class="duas">${parada
          ? M.stops[run.blind].map((s, i) => opcao(i, ICONE[s], t('mp.s.' + s), t(`mp.s.${s}.d`))).join('')
          : M.phases[prox].map((x, i) => opcao(i, ICONE[x.k], t('m.go', { n: t('in.phase.inf', { n: prox + 1 }) }) + (x.k === 'normal' ? '' : ' · ' + t(x.k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard')), no(x, prox))).join('')}</div>`;
    const trilha = M.phases.map((f, b) => `<li${b === run.blind ? ' aria-current="step"' : ''} class="${b < run.blind ? 'feita' : b === run.blind ? 'atual' : ''}"><b>${b + 1}</b> ${f.map((x, i) => `<span title="${esc(no(x, b))}" aria-label="${esc(no(x, b) + (M.pick[b] === i ? t(b === run.blind ? 'mp.cur' : 'mp.done') : ''))}">${ICONE[x.k]}${M.pick[b] === i && b <= run.blind ? '✓' : ''}</span>`).join(' ')}</li>`).join('');
    return quadro({ cls: 'mapa', titulo: t('mp.title'), saldo: run.coins, voltar: !!ver, corpo: escolha + `<ol class="trilha">${trilha}</ol><p class="bloco legenda">● ${esc(t('mp.leg.normal'))} · ▲ ${esc(t('mp.tag.hard'))} · ♛ ${esc(t('mp.tag.velha'))}</p>`, pe: ver ? '' : botao(t('aria.menu'), { a: 'menu' }) });
  }
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ir('partida', { run });
    if (d.a === 'menu') return ir('menu');
    if (d.no == null || !apply(run, { t: 'go', no: +d.no })) return false;
    guardarPartida(run);
    if (run.phase !== 'map') ir(ondeVai(run), { run });
  }).soltar;
}
