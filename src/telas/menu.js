// Menu inicial: os itens escritos nas páginas do Caderno (menu.css).
import { colecao, banco, partidaSalva, ler } from '../meta/perfil.js';
import { TARGETS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao } from '../pecas/quadro.js';
import { gralha } from '../pecas/mesa.js';
import { ligar, ondeVai } from './base.js';

export function montar(el, _, ir) {
  const salva = partidaSalva();
  const item = (chave, a, cls = '') => botao(t(chave), { a, cls });
  const html = () => `<section class="menu"><div class="cena"><h1 class="logo">VELHACO</h1><nav class="pag esq" aria-label="${esc(t('aria.menu'))}">`
    + (salva ? botao(`${t('m.cont')} ${t(salva.endless ? 'in.phase.inf' : 'in.phase', { n: salva.blind + 1, max: TARGETS.length })}`, { cls: 'forte', a: 'cont' }) : '')
    + item('m.play', 'baralhos', salva ? '' : 'forte')
    + (colecao().pend ? botao(`★ ${t('rw.pend')}`, { a: 'recompensa' }) : '')
    + item(ler('velhaco.tutdone') === '1' ? 'm.tutdone' : 'm.tut', 'tut')
    + `<p class="saldo-m">${esc(t('m.bank', { n: banco() }))}</p><div class="pag dir">`
    + item('m.boss', 'desafios') + item('m.arm', 'armazem') + item('m.nb', 'caderno') + item('aria.rules', 'ajuda') + item('m.opt', 'opcoes')
    + `</div></nav></div>${gralha(t('m.sub'))}</section>`;
  return ligar(el, html, d => {
    if (d.a === 'cont') ir(ondeVai(salva), { run: salva });
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else ir(d.a, {});
  }).soltar;
}
