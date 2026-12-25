// Caminho da Feira: o mapa é uma pintura com 8 pratos, 1º a parada, depois a próxima fase. params.ver = só olhar, durante a partida.
// Os dois desenhos (em pé e computador) são a cena pintada; o que muda entre eles está em mapa-rua.css.
import { apply, phaseTarget } from '../engine/index.js';
import { bossById } from '../content/bosses.js';
import { DIFICIL } from '../content/events.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { botaoQ, placa } from '../pecas/ui.js';
import { comMov, ganhou, ligar, seguirCaminho } from './base.js';
import { snd } from '../som/efeitos.js';

// centro dos 8 pratos, em % da pintura, na ordem do caminho; no computador o 3º número é o diâmetro (o 8º prato é o grande). ferramentas/recortar-mapa-rua.py
const PC = [[17.81, 33.46, 6.24], [33.55, 32.02, 6.17], [48.62, 35.17, 6.21], [35.34, 46.84, 6.15], [34.22, 62.78, 6.18], [52.82, 50.88, 6.17], [69.03, 40.12, 6.15], [81.18, 59.7, 11.66]];
const CEL = [[29.52, 21.46], [65.22, 25.64], [38.06, 34.45], [35.79, 42], [58.06, 43.23], [66.1, 49.27], [40.73, 57.08], [67.76, 62.34]];

// por onde a rua pintada passa entre um prato e o próximo (em %), para o giz seguir as curvas. Mudou a pintura, mudam estes pontos
const RUA = {
  pc: { w: 1920, h: 1080, r: [66, 66, 66, 66, 66, 66, 66, 118], nos: PC, por: [[[25.5, 36.3]], [[41, 33]], [[45.6, 42.8], [41, 44.7]], [[27, 50], [24.7, 56], [27.5, 61.5]], [[42, 62], [48, 57.5]], [[60, 45]], [[75, 38], [79.7, 42.5], [76.5, 48], [70.5, 52.5], [69, 59], [72, 63.5]]] },
  cel: { w: 1080, h: 1920, r: Array(8).fill(66), nos: CEL, por: [[[47, 23.6]], [[63, 30.9], [52, 32.4]], [], [[47, 42.6]], [], [[57, 51.9], [47, 54]], [[47, 60.4], [56, 62]]] },
};
// o trecho i, da beira de um prato à do outro, como curva lisa que passa por todos os pontos (Catmull-Rom)
export function trecho({ w, h, r, nos, por }, i) {
  const p = [nos[i], ...por[i], nos[i + 1]].map(([x, y]) => [x * w / 100, y * h / 100]), fim = p.length - 1;
  const encosta = (a, b, raio) => { const d = raio / Math.hypot(b[0] - a[0], b[1] - a[1]); return a.map((v, k) => v + (b[k] - v) * d); };
  [p[0], p[fim]] = [encosta(p[0], p[1], r[i]), encosta(p[fim], p[fim - 1], r[i + 1])];
  const c = (a, k, s) => p[k].map((v, e) => Math.round(v + s * ((p[Math.min(a + 1, fim)][e] - p[Math.max(a - 1, 0)][e]) / 6)));
  return `M${p[0].map(Math.round)}` + p.slice(1).map((q, k) => `C${c(k, k, 1)} ${c(k + 1, k + 1, -1)} ${q.map(Math.round)}`).join('');
}

export function montar(el, { run, ver }, ir) {
  const M = run.map, n = M.phases.length;
  function no(x, b) { // texto de uma fase: meta, regra da Velha e prêmio
    const v = x.boss && bossById(x.boss);
    return t('mp.n.' + x.k, { n: b + 1, goal: phaseTarget(run, b, x.k === 'dificil'), reward: DIFICIL.reward, boss: v?.name, rule: v?.rule });
  }
  // a opção marcada: nenhuma até o jogador tocar, e a placa CONFIRMAR fica apagada. Com uma opção só não há o que escolher: já vem marcada
  const inicial = () => (M.step === 'stop' ? M.stops[run.blind] : M.phases[run.blind + 1] ?? []).length === 1 ? 0 : null;
  let sel = inicial();
  let risca = !ver && M.step === 'stop' && comMov(); // só na chegada da fase vencida o giz anda; depois o caminho já está riscado
  if (risca) snd('caminho');
  const opcao = (i, tipo, nome, texto, pe = '') => `<button class="parada pp" type="button" data-no="${i}" data-k="no${i}" aria-pressed="${i === sel}"><span class="p-i" data-m="${esc(tipo)}" aria-hidden="true"></span><span class="p-t"><b>${esc(nome)}</b><span>${esc(texto)}</span></span>${pe}</button>`;
  // o texto da pedra: "FASE n", a meta, o prêmio e a Velha
  function pedra(x, b, comRegra) {
    const hard = x.k === 'dificil', meta = t('mp.meta', { goal: phaseTarget(run, b, hard) }), v = comRegra && x.boss ? bossById(x.boss) : null;
    const extra = [hard && `+T$${DIFICIL.reward}`, v?.name].filter(Boolean).join(' · ');
    return `<span class="p-c${v ? ' com-velha' : ''}"><b class="c-fase" data-cabe>${esc(t('in.phase.inf', { n: b + 1 }))}</b><span class="c-meta">${esc(x.k === 'normal' ? meta : `${t(hard ? 'mp.tag.hard' : 'mp.tag.velha')} · ${meta}`)}</span>`
      + `${extra ? `<b class="c-premio">${esc(extra)}</b>` : ''}${v ? `<span class="c-velha">${esc(v.rule)}</span>` : ''}</span>`;
  }
  function html() {
    const prox = run.blind + 1, parada = M.step === 'stop', fala = !ver && M.res.length > 0;
    const escolha = ver ? `<div class="pd-nota e">${pedra(M.phases[run.blind][M.pick[run.blind] ?? 0], run.blind)}</div><p class="mp-fala mp-ro">${esc(t('mp.ro', { n: run.blind + 1 }))}</p>`
      : (fala ? `<p class="mp-fala" role="status"><b>${esc(t('mp.got'))}</b> ${esc(M.res.map(ganhou).join(' · '))}</p>` : '')
        + `<h2>${esc(t(parada ? 'mp.pick.stop' : 'mp.pick.phase'))}</h2><div class="duas">${parada
          ? M.stops[run.blind].map((s, i) => opcao(i, s, t('mp.s.' + s), t(`mp.s.${s}.d`))).join('')
          : M.phases[prox].map((x, i) => opcao(i, x.k, t('m.go', { n: t('in.phase.inf', { n: prox + 1 }) }) + (x.k === 'normal' ? '' : ' · ' + t(x.k === 'velha' ? 'mp.tag.velha' : 'mp.tag.hard')), no(x, prox), pedra(x, prox, true))).join('')}</div>`;
    // a pintura tem 8 pratos: a Feira sem fim mostra uma página de 8 fases por vez, a que tem o foco (a fase atual, ou a próxima na escolha da fase)
    const foco = ver || parada ? run.blind : Math.min(run.blind + 1, n - 1), de = Math.floor(foco / 8) * 8;
    const trilha = M.phases.slice(de, de + 8).map((f, p) => {
      const b = de + p, g = f[M.pick[b]] ? M.pick[b] : 0; // vale a opção escolhida (ou a 1ª, enquanto não escolheu)
      const velha = f[g].k === 'velha', dif = f.some(x => x.k === 'dificil') && (b > run.blind || f[g].k === 'dificil'); // a arte da Velha no prato e a marca de difícil
      const cls = [b < run.blind ? 'feita' : b === run.blind ? 'atual' : !ver && b === prox ? 'prox' : '', velha ? 'velha' : '', dif ? 'dif' : '', `d${String(b + 1).length}`].filter(Boolean).join(' ');
      return `<li data-i="${b}" data-p="${p}"${b === run.blind ? ' aria-current="step"' : ''} class="${cls}">${f.map((x, i) => `<span class="op" title="${esc(no(x, b))}" aria-label="${esc(no(x, b) + (M.pick[b] === i ? t(b === run.blind ? 'mp.cur' : 'mp.done') : ''))}"></span>`).join('')}<b>${b + 1}</b><i class="pl-c" aria-hidden="true"></i><i class="pl-d" aria-hidden="true"></i></li>`;
    }).join('');
    // o giz: os trechos já andados e o que leva à próxima fase
    const giz = Object.entries(RUA).map(([k, R]) => `<svg class="giz-${k}" viewBox="0 0 ${R.w} ${R.h}" preserveAspectRatio="none" aria-hidden="true">${R.por.map((_, p) => p + de).filter(b => b < run.blind + (ver ? 0 : 1) && b + 1 < n)
      .map(b => {
        const d = trecho(R, b - de), anda = b === run.blind && risca; // anda: a máscara abre ao longo da curva e o giz aparece por baixo dela
        return `${anda ? `<mask id="giz-m-${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${R.w}" height="${R.h}"><path d="${d}" pathLength="1"/></mask>` : ''}<g${anda ? ` class="risca" mask="url(#giz-m-${k})"` : ''}>${`<path d="${d}" pathLength="1"/>`.repeat(5)}</g>`;
      }).join('')}</svg>`).join('');
    const rua = `<div class="rua" role="group" aria-label="${esc(t('mp.rua'))}">${giz}<ol class="trilha">${trilha}</ol></div>`;
    const topo = `<span class="mp-fundo" aria-hidden="true"></span>${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn mp-menu', a: 'menu' })}`;
    const pe = ver ? placa(t('back'), '', { a: 'voltar' }, false, 'so-pe') : placa(t(parada ? 'mp.ok.stop' : 'mp.ok.phase'), '', { a: 'ok' }, sel === null, 'seg');
    return quadro({ cls: `balcao feira mapa ${parada ? 'na-parada' : 'na-fase'}` + (ver ? ' so-ver' : (fala ? ' leva' : '')), titulo: t('mp.title'), saldo: run.coins, voltar: false, topo, corpo: `<div class="mp-escolha">${escolha}</div>${rua}`, pe });
  }
  // o HTML não leva medidas (a CSP proíbe style): o centro de cada prato vai por variável, e o CSS usa os do desenho em uso
  const medir = raiz => (risca = false, raiz.querySelectorAll('.trilha li').forEach(li => {
    const [x, y, d] = PC[+li.dataset.p], [mx, my] = CEL[+li.dataset.p];
    Object.entries({ x, y, d, mx, my }).forEach(([k, v]) => li.style.setProperty('--' + k, v));
  }));
  return ligar(el, html, d => {
    if (d.a === 'voltar') return ver ? ir('partida', { run }) : ir('menu');
    if (d.a === 'menu') return ir('menu');
    if (d.no != null) { sel = +d.no; return; }
    if (d.a !== 'ok' || sel === null || !apply(run, { t: 'go', no: sel })) return false;
    sel = inicial();
    seguirCaminho(run, (tela, p) => tela !== 'mapa' && ir(tela, p)); // se ainda há fase a escolher, só redesenha (o foco fica)
  }, medir).soltar;
}
