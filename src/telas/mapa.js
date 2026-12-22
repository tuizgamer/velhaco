// Caminho da Feira: o mapa é uma pintura com 8 pratos, 1º a parada, depois a próxima fase. params.ver = só olhar, durante a partida.
import { apply, phaseTarget } from '../engine/index.js';
import { bossById } from '../content/bosses.js';
import { DIFICIL } from '../content/events.js';
import { guardarPartida } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { ligar, ondeVai } from './base.js';

const ganhou = x => (x.k === 'coins' ? t('mp.r.coins', { n: x.n }) : x.k === 'lv' ? t('mp.r.lv', { shape: t('molde.' + x.m), n: x.n }) : x.k === 'card' ? t('mp.r.card', { card: t('card.' + x.e) }) : t('mp.r.disc', { n: x.n > 0 ? '+' + x.n : x.n }));
// centro de cada um dos 8 pratos da pintura, em % da folha recortada: deitada (mapa-pc.webp, 2292x781) e em pé (mapa-celular.webp, 1304x1625)
const PC = [[12.86, 34.52], [23.41, 41.81], [34.05, 45.55], [44.75, 56.82], [55.16, 45.52], [65.71, 51.5], [76.05, 63.36], [86.75, 70.38]];
const CEL = [[26.38, 18.78], [67.55, 25.65], [36.23, 40.12], [33.64, 52.55], [59.28, 54.57], [68.55, 64.5], [39.3, 77.37], [70.47, 86.03]];
// a marca pintada é decorativa: o nome do tipo (normal, dificil, velha, mascate...) escolhe a imagem
const marca = (k, cls = '') => `<span class="mk ${cls}" data-m="${esc(k)}" aria-hidden="true"></span>`;

export function montar(el, { run, ver }, ir) {
  const M = run.map, n = M.phases.length;
  function no(x, b) { // texto de uma fase: meta, regra da Velha e prêmio
    const v = x.boss && bossById(x.boss);
    return t('mp.n.' + x.k, { n: b + 1, goal: phaseTarget(run, b, x.k === 'dificil'), reward: DIFICIL.reward, boss: v?.name, rule: v?.rule });
  }
  let sel = 0; // a opção marcada (a 1ª): tocar só marca, a placa CONFIRMAR é que vale
  const opcao = (i, tipo, nome, texto) => `<button class="parada pp" type="button" data-no="${i}" data-k="no${i}" aria-pressed="${i === sel}">${marca(tipo, 'p-i')}<span class="p-t"><b>${esc(nome)}</b><span>${esc(texto)}</span></span></button>`;
  function html() {
    const prox = run.blind + 1, parada = M.step === 'stop', fala = !ver && M.res.length > 0;
    const escolha = ver ? `<p class="mp-fala">${esc(t('mp.ro', { n: run.blind + 1 }))}</p>`
      : (fala ? `<p class="mp-fala"><b>${esc(t('mp.got'))}</b> ${esc(M.res.map(ganhou).join(' · '))}</p>` : '')
        + `<h2>${esc(t(parada ? 'mp.pick.stop' : 'mp.pick.phase'))}</h2><div class="duas">${parada
          ? M.stops[run.blind].map((s, i) => opcao(i, s, t('mp.s.' + s), t(`mp.s.${s}.d`))).join('')
          : M.phases[prox].map((x, i) => opcao(i, x.k, t('m.go', { n: t('in.phase.inf', { n: prox + 1 }) }) + (x.k === 'normal' ? '' : ' · ' + t(x.k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard')), no(x, prox))).join('')}</div>`;
    // a pintura tem 8 pratos: a Feira sem fim mostra uma página de 8 fases por vez, a que tem o foco (a fase atual, ou a próxima na escolha da fase)
    const foco = ver || parada ? run.blind : Math.min(run.blind + 1, n - 1), de = Math.floor(foco / 8) * 8;
    const trilha = M.phases.slice(de, de + 8).map((f, p) => {
      const b = de + p, g = f[M.pick[b]] ? M.pick[b] : 0; // a marca grande é a opção escolhida (ou a 1ª, enquanto não escolheu)
      return `<li data-i="${b}" data-p="${p}"${b === run.blind ? ' aria-current="step"' : ''} class="${b < run.blind ? 'feita' : b === run.blind ? 'atual' : ''}">${f.map((x, i) => `<span class="op ${i === g ? 'g' : 'p'}${b <= run.blind && i !== g ? ' fora' : ''}" title="${esc(no(x, b))}" aria-label="${esc(no(x, b) + (M.pick[b] === i ? t(b === run.blind ? 'mp.cur' : 'mp.done') : ''))}">${marca(x.k)}</span>`).join('')}${b < run.blind ? marca('feita', 'ok') : ''}<b>${b + 1}</b></li>`;
    }).join('');
    const rua = `<div class="rua" role="group" aria-label="${esc(t('mp.rua'))}"><ol class="trilha">${trilha}</ol></div>`
      + `<p class="legenda">${['normal', 'dificil', 'velha'].map(k => `<span class="lg">${marca(k)}${esc(t(k === 'normal' ? 'mp.leg.normal' : k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard'))}</span>`).join('')}</p>`;
    return quadro({ cls: 'balcao feira mapa' + (ver ? ' so-ver' : (fala ? ' leva' : '') + (!parada && M.phases[prox].length === 1 ? ' um' : '')), titulo: t('mp.title'), saldo: run.coins, bq: true, corpo: `<div class="mp-escolha">${escolha}</div>${rua}`, pe: ver ? '' : botao(t('aria.menu'), { cls: 'tabuleta', a: 'menu' }) + placa(t(parada ? 'mp.ok.stop' : 'mp.ok.phase'), '', { a: 'ok' }, false, 'seg') });
  }
  // o HTML não leva medidas (a CSP proíbe style): o centro de cada prato vai por variável, e o CSS escolhe a tabela da pintura que está em uso
  const medir = raiz => raiz.querySelectorAll('.trilha li').forEach(li => {
    const [x, y] = PC[+li.dataset.p], [mx, my] = CEL[+li.dataset.p];
    Object.entries({ x, y, mx, my }).forEach(([k, v]) => li.style.setProperty('--' + k, v));
  });
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ver ? ir('partida', { run }) : ir('menu');
    if (d.a === 'menu') return ir('menu');
    if (d.no != null) { sel = +d.no; return; }
    if (d.a !== 'ok' || !apply(run, { t: 'go', no: sel })) return false;
    sel = 0;
    guardarPartida(run);
    if (run.phase !== 'map') ir(ondeVai(run), { run });
  }, medir).soltar;
}
