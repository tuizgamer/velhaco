// Menu inicial em blocos cinza, sobre o campo aprovado.
import { colecao, banco, partidaSalva, ler } from '../meta/perfil.js';
import { TARGETS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao } from '../pecas/quadro.js';
import { ligar, ondeVai } from './base.js';

export function montar(el, _, ir) {
  const salva = partidaSalva();
  const html = () => `<section class="tela menu"><div class="corpo"><h1 class="logo">VELHACO</h1><p class="bloco">${esc(t('m.sub'))}</p>`
    + (salva ? botao(`${t('m.cont')} · ${t(salva.endless ? 'in.phase.inf' : 'in.phase', { n: salva.blind + 1, max: TARGETS.length })}`, { cls: 'forte', a: 'cont' }) : '')
    + botao(t('m.play'), { cls: salva ? '' : 'forte', a: 'baralhos' })
    + (colecao().pend ? botao(`★ ${t('rw.pend')}`, { cls: 'forte', a: 'recompensa' }) : '')
    + `<div class="menu-g">${botao(t('m.boss'), { a: 'desafios' })}${botao(t('m.arm'), { a: 'armazem' })}${botao(t('m.nb'), { a: 'caderno' })}${botao(t(ler('velhaco.tutdone') === '1' ? 'm.tutdone' : 'm.tut'), { a: 'tut' })}${botao(t('aria.rules'), { a: 'ajuda' })}${botao(t('m.opt'), { a: 'opcoes' })}</div>`
    + `<p class="bloco saldo-m">${esc(t('m.bank', { n: banco() }))}</p></div></section>`;
  return ligar(el, html, d => {
    if (d.a === 'cont') ir(ondeVai(salva), { run: salva });
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else ir(d.a, {});
  }).soltar;
}
