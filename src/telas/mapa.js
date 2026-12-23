// Caminho da Feira: o mapa é uma pintura com 8 pratos, 1º a parada, depois a próxima fase. params.ver = só olhar, durante a partida.
// Um HTML para os dois desenhos: em pé é a cena pintada (mapa-rua.css), no computador os cartões e a folha (mapa.css); o que só um usa o CSS do outro esconde.
import { apply, phaseTarget } from '../engine/index.js';
import { bossById } from '../content/bosses.js';
import { DIFICIL } from '../content/events.js';
import { guardarPartida } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao } from '../pecas/quadro.js';
import { botaoQ, placa } from '../pecas/ui.js';
import { ligar, ondeVai } from './base.js';

const ganhou = x => (x.k === 'coins' ? t('mp.r.coins', { n: x.n }) : x.k === 'lv' ? t('mp.r.lv', { shape: t('molde.' + x.m), n: x.n }) : x.k === 'card' ? t('mp.r.card', { card: t('card.' + x.e) }) : t('mp.r.disc', { n: x.n > 0 ? '+' + x.n : x.n }));
// centro de cada um dos 8 pratos, em % da pintura: deitada (mapa-pc.webp, 2292x781) e a cena em pé (mapa-rua-cel.webp; ferramentas/recortar-mapa-rua.py)
const PC = [[12.86, 34.52], [23.41, 41.81], [34.05, 45.55], [44.75, 56.82], [55.16, 45.52], [65.71, 51.5], [76.05, 63.36], [86.75, 70.38]];
const CEL = [[29.52, 21.46], [65.22, 25.64], [38.06, 34.45], [35.79, 42], [58.06, 43.23], [66.1, 49.27], [40.73, 57.08], [67.76, 62.34]];
// a marca pintada é decorativa: o nome do tipo (normal, dificil, velha, mascate...) escolhe a imagem
const marca = (k, cls = '') => `<span class="mk ${cls}" data-m="${esc(k)}" aria-hidden="true"></span>`;

export function montar(el, { run, ver }, ir) {
  const M = run.map, n = M.phases.length;
  function no(x, b) { // texto de uma fase: meta, regra da Velha e prêmio
    const v = x.boss && bossById(x.boss);
    return t('mp.n.' + x.k, { n: b + 1, goal: phaseTarget(run, b, x.k === 'dificil'), reward: DIFICIL.reward, boss: v?.name, rule: v?.rule });
  }
  let sel = 0; // a opção marcada (a 1ª): tocar só marca, a placa CONFIRMAR é que vale
  const opcao = (i, tipo, nome, texto, pe = '', desc = '') => `<button class="parada pp" type="button" data-no="${i}" data-k="no${i}" aria-pressed="${i === sel}"${desc ? ` aria-describedby="${esc(desc)}"` : ''}>${marca(tipo, 'p-i')}<span class="p-t"><b>${esc(nome)}</b><span>${esc(texto)}</span></span>${pe}</button>`;
  const regra = x => { const v = bossById(x.boss); return `<b>${esc(v.name)}</b> ${esc(v.rule)}`; };
  // o texto da pedra em pé: "FASE n", a meta, o prêmio e, se couber dizer aqui, a Velha
  function pedra(x, b, comRegra) {
    const hard = x.k === 'dificil', meta = t('mp.meta', { goal: phaseTarget(run, b, hard) }), v = comRegra && x.boss ? bossById(x.boss) : null;
    const extra = [hard && `+T$${DIFICIL.reward}`, v?.name].filter(Boolean).join(' · ');
    return `<span class="p-c${v ? ' com-velha' : ''}"><b class="c-fase" data-cabe>${esc(t('in.phase.inf', { n: b + 1 }))}</b><span class="c-meta">${esc(x.k === 'normal' ? meta : `${t(hard ? 'mp.tag.hard' : 'mp.tag.velha')} · ${meta}`)}</span>`
      + `${extra ? `<b class="c-premio">${esc(extra)}</b>` : ''}${v ? `<span class="c-velha">${esc(v.rule)}</span>` : ''}</span>`;
  }
  function html() {
    const prox = run.blind + 1, parada = M.step === 'stop', fala = !ver && M.res.length > 0;
    const unica = !ver && !parada && M.phases[prox].length === 1 ? M.phases[prox][0] : null; // uma opção só: a regra dela vai na pedra da direita
    const escolha = ver ? `<div class="pd-nota e">${pedra(M.phases[run.blind][M.pick[run.blind] ?? 0], run.blind)}</div><p class="mp-fala mp-ro">${esc(t('mp.ro', { n: run.blind + 1 }))}</p>`
      : (fala ? `<p class="mp-fala" role="status"><b>${esc(t('mp.got'))}</b> ${esc(M.res.map(ganhou).join(' · '))}</p>` : '')
        + `<h2>${esc(t(parada ? 'mp.pick.stop' : 'mp.pick.phase'))}</h2><div class="duas">${parada
          ? M.stops[run.blind].map((s, i) => opcao(i, s, t('mp.s.' + s), t(`mp.s.${s}.d`))).join('')
          : M.phases[prox].map((x, i) => opcao(i, x.k, t('m.go', { n: t('in.phase.inf', { n: prox + 1 }) }) + (x.k === 'normal' ? '' : ' · ' + t(x.k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard')), no(x, prox), pedra(x, prox, !unica), unica?.boss ? 'mp-velha' : '')).join('')}</div>`
        + (unica?.boss ? `<p class="pd-nota d" id="mp-velha">${regra(unica)}</p>` : '');
    // a pintura tem 8 pratos: a Feira sem fim mostra uma página de 8 fases por vez, a que tem o foco (a fase atual, ou a próxima na escolha da fase)
    const foco = ver || parada ? run.blind : Math.min(run.blind + 1, n - 1), de = Math.floor(foco / 8) * 8;
    const trilha = M.phases.slice(de, de + 8).map((f, p) => {
      const b = de + p, g = f[M.pick[b]] ? M.pick[b] : 0; // a marca grande é a opção escolhida (ou a 1ª, enquanto não escolheu)
      const velha = f[g].k === 'velha', dif = f.some(x => x.k === 'dificil') && (b > run.blind || f[g].k === 'dificil'); // em pé: a arte da Velha no prato e a lamparina
      const cls = [b < run.blind ? 'feita' : b === run.blind ? 'atual' : !ver && b === prox ? 'prox' : '', velha ? 'velha' : '', dif ? 'dif' : '', `d${String(b + 1).length}`].filter(Boolean).join(' ');
      return `<li data-i="${b}" data-p="${p}"${b === run.blind ? ' aria-current="step"' : ''} class="${cls}">${f.map((x, i) => `<span class="op ${i === g ? 'g' : 'p'}${b <= run.blind && i !== g ? ' fora' : ''}" title="${esc(no(x, b))}" aria-label="${esc(no(x, b) + (M.pick[b] === i ? t(b === run.blind ? 'mp.cur' : 'mp.done') : ''))}">${marca(x.k)}</span>`).join('')}${b < run.blind ? marca('feita', 'ok') : ''}<b>${b + 1}</b><i class="pl-c" aria-hidden="true"></i><i class="pl-d" aria-hidden="true"></i></li>`;
    }).join('');
    const rua = `<div class="rua" role="group" aria-label="${esc(t('mp.rua'))}"><ol class="trilha">${trilha}</ol></div>`
      + `<p class="legenda">${['normal', 'dificil', 'velha'].map(k => `<span class="lg">${marca(k)}${esc(t(k === 'normal' ? 'mp.leg.normal' : k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard'))}</span>`).join('')}</p>`;
    const topo = `<span class="mp-fundo" aria-hidden="true"></span>${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn mp-menu', a: 'menu' })}`; // só em pé
    const pe = ver ? placa(t('back'), '', { a: 'voltar' }, false, 'so-pe') : botao(t('aria.menu'), { cls: 'tabuleta', a: 'menu' }) + placa(t(parada ? 'mp.ok.stop' : 'mp.ok.phase'), '', { a: 'ok' }, false, 'seg');
    return quadro({ cls: `balcao feira mapa ${parada ? 'na-parada' : 'na-fase'}` + (ver ? ' so-ver' : (fala ? ' leva' : '') + (!parada && M.phases[prox].length === 1 ? ' um' : '')), titulo: t('mp.title'), saldo: run.coins, bq: true, topo, corpo: `<div class="mp-escolha">${escolha}</div>${rua}`, pe });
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
