// Sobre o jogo: rever a Abertura, instalar, créditos e a versão das regras.
import { ENGINE_VERSION } from '../engine/index.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { agirTela, folhaParede, instalar, ligarParede, modoTela, podeInstalar } from './base.js';

export function montar(el, _, ir) {
  let creditos = false;
  const secao = (s, titulo, corpo) => `<section class="s ${s}"><h2>${esc(titulo)}</h2>${corpo}</section>`;
  const vai = (nome, a, extra = '') => `<button class="l" type="button" data-a="${a}" data-k="${a}"${extra}><span data-cabe>${esc(t(nome))}</span><i class="vai" aria-hidden="true"></i></button>`;
  const html = () => folhaParede(t('op.sobre'), ' longo opcoes3',
    secao('s1', 'Velhaco', vai('op.historia', 'abertura') + (podeInstalar() || modoTela() === 'ios' ? vai('op.instalar', 'instalar') : ''))
    + secao('s2', t('sb.info'), vai('sb.cred', 'creditos', ` aria-expanded="${creditos}"`)
      + (creditos ? `<p>${esc(t('sb.cred.letras'))}</p><p>${esc(t('sb.cred.som'))}</p>` : '')
      + `<div class="l"><span data-cabe>${esc(t('sb.versao'))}</span><span>${esc(ENGINE_VERSION)}</span></div>`));
  return ligarParede(el, html, d => {
    if (d.a === 'abertura') ir('abertura');
    else if (d.a === 'creditos') creditos = !creditos;
    else if (d.a === 'instalar') {
      if (podeInstalar()) instalar();
      else return agirTela(el.querySelector('[data-a="instalar"]')); // iPhone: só a dica
    } else ir('opcoes');
  }).soltar;
}
