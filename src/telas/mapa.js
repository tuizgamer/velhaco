// Caminho da Feira: a rua descendo, 1º a parada, depois a próxima fase. params.ver = só olhar, durante a partida.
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
// trechos da rua: fases 1 a 3, 4 a 6, 7 e 8; da 9ª em diante (Feira sem fim) é "Depois do fim"
const trecho = i => (i < 3 ? 0 : i < 6 ? 1 : i < 8 ? 2 : 3);
// posição de cada paragem em % da rua. x,y: no computador desce da esquerda-alto para a direita-baixo; mx,my: em pé, desce em zigue-zague
const pos = (i, n) => ({ x: (i + .5) / n * 100, y: 26 + 40 * (n > 1 ? i / (n - 1) : 0) + (i % 2 ? 7 : 0), mx: i % 2 ? 70 : 34, my: 5 + (i + .5) / n * 92 });

export function montar(el, { run, ver }, ir) {
  const M = run.map, n = M.phases.length;
  function no(x, b) { // texto de uma fase: meta, regra da Velha e prêmio
    const v = x.boss && bossById(x.boss);
    return t('mp.n.' + x.k, { n: b + 1, goal: phaseTarget(run, b, x.k === 'dificil'), reward: DIFICIL.reward, boss: v?.name, rule: v?.rule });
  }
  const opcao = (i, icone, nome, texto) => `<button class="parada tabuleta" type="button" data-no="${i}" data-k="no${i}"><span class="p-i" aria-hidden="true">${icone}</span><span class="p-t"><b>${esc(nome)}</b><span>${esc(texto)}</span></span></button>`;
  const caminho = (cls, kx, ky) => { // a rua tracejada: a parte já andada (apagada) e a que falta
    const pts = (a, b) => M.phases.slice(a, b).map((_, i) => `${pos(a + i, n)[kx].toFixed(1)},${pos(a + i, n)[ky].toFixed(1)}`).join(' ');
    return `<svg class="cam ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="cam-feito" points="${pts(0, run.blind + 1)}"/><polyline points="${pts(run.blind, n)}"/></svg>`;
  };
  function html() {
    const prox = run.blind + 1, parada = M.step === 'stop';
    const escolha = ver ? `<p class="mp-fala">${esc(t('mp.ro', { n: run.blind + 1 }))}</p>`
      : (M.res.length ? `<p class="mp-fala"><b>${esc(t('mp.got'))}</b> ${esc(M.res.map(ganhou).join(' · '))}</p>` : '')
        + `<h2>${esc(t(parada ? 'mp.pick.stop' : 'mp.pick.phase'))}</h2><div class="duas">${parada
          ? M.stops[run.blind].map((s, i) => opcao(i, ICONE[s], t('mp.s.' + s), t(`mp.s.${s}.d`))).join('')
          : M.phases[prox].map((x, i) => opcao(i, ICONE[x.k], t('m.go', { n: t('in.phase.inf', { n: prox + 1 }) }) + (x.k === 'normal' ? '' : ' · ' + t(x.k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard')), no(x, prox))).join('')}</div>`;
    const trilha = M.phases.map((f, b) => `<li data-i="${b}"${b === run.blind ? ' aria-current="step"' : ''} class="${b < run.blind ? 'feita' : b === run.blind ? 'atual' : ''}"><b>${b + 1}</b><span class="ops">${f.map((x, i) => `<span title="${esc(no(x, b))}" aria-label="${esc(no(x, b) + (M.pick[b] === i ? t(b === run.blind ? 'mp.cur' : 'mp.done') : ''))}">${ICONE[x.k]}${M.pick[b] === i && b <= run.blind ? '✓' : ''}</span>`).join(' ')}</span></li>`).join('');
    const trechos = [...new Set(M.phases.map((_, i) => trecho(i)))].map(k => { const de = M.phases.findIndex((_, i) => trecho(i) === k); return `<i class="noite n${k}" data-de="${de}" data-len="${M.phases.filter((_, i) => trecho(i) === k).length}"></i><span class="trecho" data-de="${de}">${esc(t('mp.t.' + k))}</span>`; }).join('');
    const rua = `<div class="rua-f"><div class="rua"${n > 8 ? ' data-longa' : ''} role="group" aria-label="${esc(t('mp.rua'))}"><div class="rua-in">${trechos}${caminho('cam-h', 'x', 'y')}${caminho('cam-v', 'mx', 'my')}<ol class="trilha">${trilha}</ol></div></div>`
      + `<p class="legenda">● ${esc(t('mp.leg.normal'))} · ▲ ${esc(t('mp.tag.hard'))} · ♛ ${esc(t('mp.tag.velha'))}</p></div>`;
    return quadro({ cls: 'balcao feira mapa', titulo: t('mp.title'), saldo: run.coins, voltar: !!ver, corpo: `<div class="mp-escolha">${escolha}</div>${rua}`, pe: ver ? '' : botao(t('aria.menu'), { cls: 'tabuleta', a: 'menu' }) });
  }
  // o HTML não leva medidas (a CSP proíbe style): a posição de cada paragem e de cada trecho vai por variável
  const medir = raiz => {
    const set = (e, v) => Object.entries(v).forEach(([k, x]) => e.style.setProperty('--' + k, x));
    raiz.querySelector('.rua-in').style.setProperty('--n', n);
    raiz.querySelectorAll('.trilha li').forEach(li => set(li, pos(+li.dataset.i, n)));
    raiz.querySelectorAll('[data-de]').forEach(e => set(e, { a: e.dataset.de / n * 100, w: (e.dataset.len ?? 0) / n * 100 }));
    const rua = raiz.querySelector('.rua'), at = raiz.querySelector('.trilha .atual');
    if (at && n > 8) { const de = getComputedStyle(rua).overflowY === 'auto'; rua.scroll(de ? 0 : at.offsetLeft - rua.clientWidth / 2, de ? at.offsetTop - rua.clientHeight / 2 : 0); } // Feira sem fim: rola até a paragem atual (de lado no computador, para baixo em pé)
  };
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ir('partida', { run });
    if (d.a === 'menu') return ir('menu');
    if (d.no == null || !apply(run, { t: 'go', no: +d.no })) return false;
    guardarPartida(run);
    if (run.phase !== 'map') ir(ondeVai(run), { run });
  }, medir).soltar;
}
