// Sobre o jogo: rever a Abertura, instalar, créditos, privacidade e a versão das regras.
import { ENGINE_VERSION } from '../engine/index.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { agirTela, folhaParede, instalar, ligarParede, modoTela, podeInstalar } from './base.js';

export function montar(el, _, ir) {
  let aberto = ''; // 'creditos' | 'privacidade': um de cada vez
  const secao = (s, titulo, corpo) => `<section class="s ${s}"><h2>${esc(titulo)}</h2>${corpo}</section>`;
  const vai = (nome, a, extra = '') => `<button class="l" type="button" data-a="${a}" data-k="${a}"${extra}><span data-cabe>${esc(t(nome))}</span><i class="vai" aria-hidden="true"></i></button>`;
  const abre = (nome, a, textos) => vai(nome, a, ` aria-expanded="${aberto === a}"`) + (aberto === a ? `<div class="sub">${textos.map(k => `<p>${esc(t(k))}</p>`).join('')}</div>` : '');
  const html = () => folhaParede(t('op.sobre'), ' longo opcoes3',
    secao('s1', 'Velhaco', vai('op.historia', 'abertura') + (podeInstalar() || modoTela() === 'ios' ? vai('op.instalar', 'instalar') : ''))
    + secao('s2', t('sb.info'), abre('sb.cred', 'creditos', ['sb.cred.letras', 'sb.cred.som'])
      + abre('sb.priv', 'privacidade', ['sb.priv.1', 'sb.priv.2', 'sb.priv.3', 'sb.priv.4', 'sb.priv.5'])
      + `<div class="l"><span data-cabe>${esc(t('sb.versao'))}</span><span>${esc(ENGINE_VERSION)}</span></div>`));
  return ligarParede(el, html, d => {
    if (d.a === 'abertura') ir('abertura');
    else if (d.a === 'creditos' || d.a === 'privacidade') aberto = aberto === d.a ? '' : d.a;
    else if (d.a === 'instalar') {
      if (podeInstalar()) instalar();
      else return agirTela(el.querySelector('[data-a="instalar"]')); // iPhone: só a dica
    } else ir('opcoes');
  }).soltar;
}
