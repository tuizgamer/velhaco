// Fim da partida numa folha de papel: pontos e meta, dica, o que entrou no Banco, conquistas, total e Trapaças liberadas. Cena e posições em fim.css.
import { defeatTip } from '../engine/index.js';
import { EXCL } from '../content/conquistas.js';
import { PASSIVAS } from '../content/passivas.js';
import { modById } from '../content/mods.js';
import { coinsOf, achById } from '../meta/conquistas.js';
import { colecao, comecar, encerrar, optsDe, temPresente } from '../meta/perfil.js';
import { num, t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botaoTinta } from '../pecas/ui.js';
import { ligar, dizer } from './base.js';
import { falar, snd } from '../som/efeitos.js';

export function montar(el, { run }, ir) {
  const venceu = run.phase === 'victory', p = encerrar(run), d = defeatTip(run), n = run.blind + 1;
  // o dinheiro vira linha com valor e entra no total; o que foi liberado vem depois, sem valor
  const ganhos = [
    ...(p.guardou ? [[t('fm.guardou'), p.guardou]] : []),
    ...p.ach.map(id => { const v = achById(id).verso, name = t(`ach.${id}.n`); return [v && EXCL[v] ? t('end.ach.v', { name, v: t('arm.t.' + v) }) : name, coinsOf(id)]; }),
  ];
  const liberado = [...(p.ach.includes('risca') ? [t('end.field')] : []), ...Object.keys(PASSIVAS).filter(id => p.ach.includes(PASSIVAS[id].ach)).map(id => t('pas.nova', { name: t(`pas.${id}.n`) })), ...p.unl.map(id => t('end.unl', { name: modById(id).name })), ...(p.caos ? [t('rw.caos')] : []), ...(venceu && !run.dev && temPresente() ? [t('pr.fim')] : [])];
  const pontos = venceu ? num(run.score) : `${num(run.score)} / ${num(run.target)}`;
  const sub = venceu ? t('end.won', { n }) : `${t('s.ph', { n })} · ${t('end.miss', { n: d.miss })}`;
  const titulo = t(venceu ? 'end.vic' : 'end.lost'), deNovo = t(venceu && run.boss === 'risca' ? 'fin.ver' : venceu ? 'end.new' : 'end.retry');
  const pend = colecao().pend && !run.dev, tabua = pend ? t('rw.go') : deNovo;
  const link = (a, texto) => `<button class="bl-link" type="button" data-a="${a}" data-k="${a}">${esc(texto)}</button>`;
  // letra menor quando o texto é mais comprido que o da imagem
  const aperta = (s, um, dois) => (s.length > dois ? ' maior' : s.length > um ? ' longo' : '');
  // a cena pintada é o fundo (fim.css): o título escrito nela e o resto numa folha de papel; a fala do Pitaco só para o leitor de tela
  const html = () => `<section class="fim ${venceu ? 'venceu' : 'perdeu'}"><h1 class="fim-t${aperta(titulo, 11, 15)}">${esc(titulo)}</h1><p class="sr">${esc(t(venceu ? 'fm.vence' : 'fm.perde'))}</p>`
    + `<div class="folha-rua extrato fim-folha"><p class="fim-pts${aperta(pontos, 9, 15)}">${esc(pontos)}</p>`
    + `<div class="papel fim-mais"><p class="fim-sub">${esc(sub)}</p>${venceu ? '' : `<p class="fim-dica">${esc(d.tip)}</p>`}`
    + `${ganhos.length ? `<ul class="ex-par">${ganhos.map(([n, v]) => `<li><span>${esc(n)}</span><i></i><b>+T$${esc(v)}</b></li>`).join('')}</ul>` : ''}`
    + `${liberado.length ? `<ul class="fim-lib">${liberado.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`
    + (ganhos.length ? `<p class="ex-tot"><span>${esc(t('fm.total'))}</span><b><i class="ex-moeda" aria-hidden="true"></i>+<span class="ex-ts">T$</span>${esc(p.guardou + p.coins)}</b></p>` : '')
    + botaoTinta(tabua, { a: pend ? 'recompensa' : 'de-novo', k: pend ? 'recompensa' : 'de-novo' })
    + `<div class="fim-sob">${pend ? link('de-novo', deNovo) : ''}${link('menu', t('end.menu'))}</div></div></section>`;
  // prêmios demais: a área rola por dentro, com esmaecido embaixo enquanto houver mais, e entra no Tab só quando rola
  let olho;
  const rolagem = () => {
    const c = el.querySelector('.fim-mais');
    const ver = () => {
      const rola = c.scrollHeight - c.clientHeight > parseFloat(getComputedStyle(c).fontSize) / 2; // meia letra de folga: a descida do g passa da entrelinha sem ter nada escondido
      if (rola) c.parentElement.classList.add('sobe'); // no celular, a folha sobe uma vez; se ainda não couber, rola (o ResizeObserver confere de novo)
      c.classList.toggle('mais', rola && c.scrollTop + c.clientHeight < c.scrollHeight - 2);
      if (rola) { c.tabIndex = 0; c.setAttribute('role', 'region'); c.setAttribute('aria-label', t('end.det')); }
      else for (const a of ['tabindex', 'role', 'aria-label']) c.removeAttribute(a);
    };
    c.addEventListener('scroll', ver);
    olho = new ResizeObserver(ver); // também chama uma vez ao começar
    olho.observe(c);
    document.fonts.ready.then(ver);
  };
  const { soltar } = ligar(el, html, x => {
    if (x.a !== 'de-novo') return ir(x.a, venceu && run.boss === 'risca' ? { volta: 'final' } : {});
    if (venceu && run.boss === 'risca') ir('final'); // Dona Risca vencida: o final do jogo
    else if (run.dev) ir('partida', { velha: run.boss, baralho: run.deckId }); // partida de teste, pelo endereço
    else if (venceu) ir('baralhos', {});
    else ir('partida', { run: comecar(optsDe(run)) });
  }, rolagem);
  snd(venceu ? 'vitoria' : 'lose');
  falar(t(venceu ? 'fm.vence' : 'fm.perde'), venceu ? 1.3 : 0.8); // depois da vinheta
  el.querySelector('.fim .ui-tinta').focus();
  dizer(venceu ? t('live.win') : t('live.lost', { score: run.score, target: run.target }));
  return () => { olho.disconnect(); soltar(); };
}
