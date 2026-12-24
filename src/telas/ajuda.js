// Regras na parede de folhetos: quatro abas a tinta (Aprender, Como jogar, Formas, Feira), o painel que rola e o tutorial no pé.
import { ler } from '../meta/perfil.js';
import { CAPITULOS } from '../content/tutorial.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { comSimbolos } from '../pecas/simbolos.js';
import { abaPapel, botaoTinta, etiquetaLig } from '../pecas/ui.js';
import { FORMAS, cartaForma } from '../pecas/formas.js';
import { folhaParede, ligarParede } from './base.js';

const ABAS = ['aprender', 'jogar', 'formas', 'feira'];

export function montar(el, params, ir) {
  let aba = params?.aba === 'aprender' ? 'aprender' : 'jogar';
  const vistos = String(ler('velhaco.tutcaps') ?? '');
  const item = (_, i) => { const ja = vistos.includes(i); return `<button class="l ap-item${ja ? ' visto' : ''}" type="button" data-cap="${i}" data-k="cap${i}"><span><b>${i + 1}. ${esc(t('tut.cap.' + i))}</b><small>${esc(t('tut.sub.' + i))}</small></span>${ja ? `<i>${esc('✓ ' + t('tut.visto'))}</i>` : '<i class="vai" aria-hidden="true"></i>'}</button>`; };
  const frase = s => comSimbolos(rico(s));
  const regra = n => `<p>${frase(t('rl.' + n))}</p>`;
  const sec = (titulo, html) => `<section><h2>${esc(t(titulo))}</h2>${html}</section>`;
  const col = html => `<div class="col">${html}</div>`;
  // "Mono ×3 · …": uma linha por item, o multiplicador à direita
  const xis = () => `<ul class="xis">${t('rl.4').split(' · ').map(x => { const i = x.lastIndexOf(' '); return `<li><span>${frase(x.slice(0, i))}</span> <b>${esc(x.slice(i + 1))}</b></li>`; }).join('')}</ul>`;
  const painel = {
    aprender: () => `<div class="ap-lista">${CAPITULOS.map(item).join('')}</div>`,
    jogar: () => col(sec('aj.t.cartas', regra(1)) + sec('aj.t.lig', regra(2) + etiquetaLig('+', t('rg.fam'), t('rg.fam.d')) + etiquetaLig('×', t('rg.tipo'), t('aj.vezes')) + etiquetaLig('=', t('rg.val'), t('rg.val.d', { n: 10 }))))
      + col(sec('aj.t.metas', regra(7))),
    formas: () => col(`<div class="formas">${FORMAS.map(cartaForma).join('')}</div>`) + col(sec('aj.t.valem', regra(3) + regra(5)) + sec('aj.t.xis', xis())),
    feira: () => col(sec('aj.t.mascate', regra(6)) + sec('aj.t.trapacas', regra(9))) + col(sec('aj.t.especiais', regra(8))),
  };
  const html = () => folhaParede(t('aria.rules'), ' regras',
    `<nav class="abas4" role="tablist" aria-label="${esc(t('aj.abas'))}">${ABAS.map(a => abaPapel(a, t('aj.aba.' + a), a === aba)).join('')}</nav>`
    + `<div class="painel" role="tabpanel" id="rg-painel" aria-labelledby="rg-${aba}" tabindex="0" data-rola>${painel[aba]()}</div>`
    + botaoTinta(t('aj.tut'), { a: 'tutorial' }));
  let vista = aba; // aba do desenho anterior: ao trocar, o painel volta ao topo
  const { soltar, desenhar } = ligarParede(el, html, d => {
    if (d.aba) { aba = d.aba; return; }
    if (d.cap) return ir('partida', { tutorial: true, cap: +d.cap });
    ir(...(d.a === 'tutorial' ? ['partida', { tutorial: true }] : ['menu']));
  }, x => {
    if (vista !== aba) x.querySelector('.painel').scrollTop = x.querySelector('.rola').scrollTop = 0;
    vista = aba;
  });
  // setas, Home e End trocam de aba e levam o foco para ela
  const tecla = e => {
    const i = ABAS.indexOf(e.target.dataset?.aba), p = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ABAS.length - 1 }[e.key];
    if (i < 0 || p === undefined) return;
    e.preventDefault();
    aba = ABAS[(p + ABAS.length) % ABAS.length];
    desenhar();
    el.querySelector(`[data-k="aba-${aba}"]`).focus();
  };
  el.addEventListener('keydown', tecla);
  return () => { el.removeEventListener('keydown', tecla); soltar(); };
}
