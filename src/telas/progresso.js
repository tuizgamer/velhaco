// Meu progresso: copiar o código, trazer de volta e apagar tudo. O progresso vive só no aparelho.
import { apagar, exportar, ler, trazer } from '../meta/copia.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botaoTinta } from '../pecas/ui.js';
import { quadroConfirma } from '../pecas/quadros.js';
import { dizer, folhaParede, ligarParede } from './base.js';

export function montar(el, _, ir) {
  // confirma: 'troca' | 'apaga'; aMao: o código, quando não deu para copiar sozinho
  let texto = '', copiado = false, aMao = '', erro = '', confirma = null, pronto = null, foco = null, vivo = true;
  const secao = (s, titulo, corpo) => `<section class="s ${s}"><h2>${esc(t(titulo))}</h2>${corpo}</section>`;
  const aviso = k => `<p role="alert">${esc(t(k))}</p>`;
  const html = () => folhaParede(t('op.prog'), ' longo opcoes3',
    secao('s1', 'pr.guardar.t', `<p>${esc(t('pr.guardar.x'))}</p>${botaoTinta(t(copiado ? 'pr.copiado' : 'pr.copiar'), { a: 'copiar' })}`
      + (aMao ? `${aviso('pr.mao')}<label><span>${esc(t('pr.codigo'))}</span><textarea class="mao-c" rows="3" readonly data-k="codigo">${esc(aMao)}</textarea></label>` : ''))
    + secao('s2', 'pr.trazer.t', `<p>${esc(t('pr.trazer.x'))}</p><textarea rows="2" data-cole data-k="cole" spellcheck="false" autocomplete="off" aria-label="${esc(t('pr.cole'))}" placeholder="${esc(t('pr.cole'))}">${esc(texto)}</textarea>${botaoTinta(t('pr.trazer'), { a: 'trazer' }, true)}${erro ? aviso(erro) : ''}`)
    + secao('s3', 'pr.apagar.t', `<p>${esc(t('pr.apagar.x'))}</p>${botaoTinta(t('pr.apagar'), { a: 'apagar' }, true)}`))
    + (confirma ? quadroConfirma({ titulo: t(`pr.${confirma}.t`), texto: t(`pr.${confirma}.x`), nao: t('dk.conf.nao'), sim: t('dk.conf.sim') }) : '');

  async function copiar() {
    let codigo = '';
    try { codigo = exportar(localStorage); await navigator.clipboard.writeText(codigo); copiado = true; aMao = ''; }
    catch { copiado = false; aMao = codigo; if (!codigo) erro = 'pr.falhou'; }
    if (!vivo) return;
    if (aMao) foco = '.mao-c';
    L.desenhar();
    if (copiado) dizer(t('pr.copiado'));
  }
  function fazer() {
    try {
      if (confirma === 'troca') { if (trazer(localStorage, pronto)) return location.reload(); }
      else {
        apagar(localStorage);
        sessionStorage.removeItem('velhaco.titulo');
        return location.reload();
      }
    } catch { /* armazenamento bloqueado */ }
    erro = 'pr.falhou';
    confirma = null;
  }
  const desistir = () => { foco = confirma === 'troca' ? '[data-a="trazer"]' : '[data-a="apagar"]'; confirma = null; };
  const anotar = e => { if (e.target.matches('[data-cole]')) texto = e.target.value; };
  const tecla = e => { if (e.key === 'Escape' && confirma) { desistir(); L.desenhar(); } };
  el.addEventListener('input', anotar);
  el.addEventListener('keydown', tecla);
  const L = ligarParede(el, html, d => {
    if (d.a === 'copiar') { copiar(); return false; }
    if (d.a === 'trazer') {
      pronto = ler(texto);
      erro = pronto ? '' : 'pr.ruim';
      if (pronto) confirma = 'troca';
    } else if (d.a === 'apagar') confirma = 'apaga';
    else if (d.a === 'nao') desistir();
    else if (d.a === 'sim') fazer();
    else ir('opcoes');
  }, () => {
    el.querySelector('.tela').inert = !!confirma; // a pergunta prende o foco: o resto da tela espera
    if (confirma) el.querySelector('[data-a="nao"]')?.focus();
    else if (foco) { const x = el.querySelector(foco); foco = null; x?.focus(); if (x?.readOnly) x.select(); }
  });
  return () => { vivo = false; L.soltar(); el.removeEventListener('input', anotar); el.removeEventListener('keydown', tecla); };
}
