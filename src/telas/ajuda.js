// Regras escritas na folha, em três abas de papel (Como jogar, Formas, Feira & Loja); as formas levam um mini tabuleiro 3×3.
import { banco, ler } from '../meta/perfil.js';
import { CAPITULOS } from '../content/tutorial.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { comSimbolos } from '../pecas/simbolos.js';
import { quadro } from '../pecas/quadro.js';
import { abaPapel, placa } from '../pecas/ui.js';
import { FORMAS, cartaForma } from '../pecas/formas.js';
import { ligar } from './base.js';

const ABAS = ['aprender', 'jogar', 'formas', 'feira'];

export function montar(el, params, ir) {
  const volta = params?.volta === 'opcoes' ? 'opcoes' : 'menu';
  let aba = params?.aba === 'aprender' ? 'aprender' : 'jogar';
  const vistos = String(ler('velhaco.tutcaps') ?? '');
  const item = (_, i) => { const ja = vistos.includes(i); return `<button class="ap-item${ja ? ' visto' : ''}" type="button" data-cap="${i}" data-k="cap${i}"><span><b>${i + 1}. ${esc(t('tut.cap.' + i))}</b><small>${esc(t('tut.sub.' + i))}</small></span><i>${ja ? esc('✓ ' + t('tut.visto')) : '›'}</i></button>`; };
  const regra = n => `<div class="bloco"><p>${comSimbolos(rico(t('rl.' + n)))}</p></div>`;
  const painel = {
    aprender: () => `<h2>${esc(t('aj.aba.aprender'))}</h2><div class="ap-lista">${CAPITULOS.map(item).join('')}</div>`,
    jogar: () => `<h2>${esc(t('aj.aba.jogar'))}</h2>` + [1, 2, 7].map(regra).join(''),
    formas: () => `<h2>${esc(t('aj.formas'))}</h2><div class="formas">${FORMAS.map(cartaForma).join('')}</div>` + [3, 4].map(regra).join('') + `<p class="nota-r">${esc(t('rl.5'))}</p>`,
    feira: () => `<h2>${esc(t('aj.aba.feira'))}</h2>` + [6, 8].map(regra).join(''),
  };
  const abas = () => `<nav class="abas" role="tablist" aria-label="${esc(t('aj.abas'))}">${ABAS.map(a => abaPapel(a, t('aj.aba.' + a), a === aba)).join('')}</nav>`;
  const html = () => quadro({
    cls: 'balcao so-folha regras', titulo: t('aria.rules'), saldo: banco(), bq: true, topo: abas(),
    corpo: `<div class="painel" role="tabpanel" id="rg-painel" aria-labelledby="rg-${aba}">${painel[aba]()}</div>`,
    pe: placa(t('aj.tut'), '', { a: 'tutorial' }),
  });
  const { soltar, desenhar } = ligar(el, html, d => {
    if (d.aba) { aba = d.aba; return; }
    if (d.cap) return ir('partida', { tutorial: true, cap: +d.cap, volta });
    ir(...(d.a === 'tutorial' ? ['partida', { tutorial: true }] : [volta]));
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
