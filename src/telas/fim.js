// Fim da partida: pontos e meta, dica, o que entrou no Banco, conquistas e Trapaças liberadas. Cena e posições em fim.css.
import { defeatTip } from '../engine/index.js';
import { EXCL } from '../content/conquistas.js';
import { modById } from '../content/mods.js';
import { coinsOf, achById } from '../meta/conquistas.js';
import { colecao, comecar, encerrar, optsDe } from '../meta/perfil.js';
import { num, t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { ligar, dizer } from './base.js';
import { falar, snd } from '../som/efeitos.js';

export function montar(el, { run }, ir) {
  const venceu = run.phase === 'victory', p = encerrar(run), d = defeatTip(run), n = run.blind + 1;
  const premios = [
    ...(p.guardou ? [t('fm.guardou', { n: p.guardou })] : []),
    ...p.ach.map(id => { const v = achById(id).verso; return '★ ' + (v && EXCL[v] ? t('end.ach.v', { name: t(`ach.${id}.n`), n: coinsOf(id), v: t('arm.t.' + v) }) : t('end.ach.row', { name: t(`ach.${id}.n`), n: coinsOf(id) })); }),
    ...(p.ach.includes('risca') ? [t('end.field')] : []),
    ...p.unl.map(id => t('end.unl', { name: modById(id).name })), ...(p.caos ? [t('rw.caos')] : []),
  ];
  const pontos = venceu ? num(run.score) : `${num(run.score)} / ${num(run.target)}`;
  const sub = venceu ? t('end.won', { n }) : `${t('s.ph', { n })} · ${t('end.miss', { n: d.miss })}`;
  const titulo = t(venceu ? 'end.vic' : 'end.lost'), deNovo = t(venceu && run.boss === 'risca' ? 'fin.ver' : venceu ? 'end.new' : 'end.retry');
  const pend = colecao().pend && !run.dev, tabua = pend ? t('rw.go') : deNovo;
  const bt = (cls, a, texto) => `<button class="${cls}" type="button" data-a="${a}" data-k="${a}"><span data-cabe>${esc(texto)}</span></button>`;
  // letra menor quando o texto é mais comprido que o da imagem
  const aperta = (s, um, dois) => (s.length > dois ? ' maior' : s.length > um ? ' longo' : '');
  // a cena pintada é o fundo (fim.css): os textos escritos nela e os botões como áreas de toque; a fala do Pitaco só para o leitor de tela
  const html = () => `<section class="fim ${venceu ? 'venceu' : 'perdeu'}"><h1 class="fim-t${aperta(titulo, 11, 15)}">${esc(titulo)}</h1>`
    + `<p class="sr">${esc(t(venceu ? 'fm.vence' : 'fm.perde'))}</p><p class="fim-pts${aperta(pontos, 11, 17)}">${esc(pontos)}</p><p class="fim-sub">${esc(sub)}</p>`
    + `<div class="fim-mais">${venceu ? '' : `<p>${esc(d.tip)}</p>`}${premios.length ? `<ul>${premios.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`
    + bt(`fim-tabua${aperta(tabua, 15, 18)}`, pend ? 'recompensa' : 'de-novo', tabua)
    + `<div class="fim-sob">${pend ? bt('fim-txt', 'de-novo', deNovo) : ''}${bt('fim-txt', 'menu', t('end.menu'))}</div></section>`;
  // prêmios demais: a área rola por dentro, com esmaecido embaixo enquanto houver mais, e entra no Tab só quando rola
  let olho;
  const rolagem = () => {
    const c = el.querySelector('.fim-mais');
    const ver = () => {
      const rola = c.scrollHeight - c.clientHeight > parseFloat(getComputedStyle(c).fontSize) / 2; // meia letra de folga: a descida do g passa da entrelinha sem ter nada escondido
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
    if (x.a !== 'de-novo') return ir(x.a, {});
    if (venceu && run.boss === 'risca') ir('final'); // Dona Risca vencida: o final do jogo
    else if (run.dev) ir('partida', { velha: run.boss, baralho: run.deckId }); // partida de teste, pelo endereço
    else if (venceu) ir('baralhos', {});
    else ir('partida', { run: comecar(optsDe(run)) });
  }, rolagem);
  snd(venceu ? 'win' : 'lose');
  falar(t(venceu ? 'fm.vence' : 'fm.perde'), 0.8); // depois da vinheta
  el.querySelector('.fim-tabua').focus();
  dizer(venceu ? t('live.win') : t('live.lost', { score: run.score, target: run.target }));
  return () => { olho.disconnect(); soltar(); };
}
