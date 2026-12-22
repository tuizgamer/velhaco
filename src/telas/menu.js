// Menu inicial: o Caderno aberto na mesa, com as peças de madeira, pergaminho e latão por cima (menu.css, ui.css).
import { colecao, banco, partidaSalva, ler } from '../meta/perfil.js';
import { TARGETS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao, saldoT } from '../pecas/quadro.js';
import { gralha } from '../pecas/mesa.js';
import { placa, cartao, tampa, selo } from '../pecas/ui.js';
import { snd, sound, toggleMute } from '../som/efeitos.js';
import { ligar, ondeVai, botaoTela, agirTela } from './base.js';

export function montar(el, _, ir) {
  const salva = partidaSalva();
  const html = () => {
    const fase = salva ? t(salva.endless ? 'in.phase.inf' : 'in.phase', { n: salva.blind + 1, max: TARGETS.length }) : t('in.phase', { n: 1, max: TARGETS.length }); // sem partida, a jornada começa na fase 1
    const primeira = ler('velhaco.tutdone') !== '1';
    return `<section class="menu"><div class="cena"><h1 class="logo">VELHACO</h1>`
      + `<div class="topo">${botaoTela()}${saldoT(banco(), t('m.bank', { n: banco() }))}</div>`
      + `<nav class="pag esq" aria-label="${esc(t('aria.menu'))}">`
      + selo(t(salva ? 'm.camp' : 'm.nova'), fase)
      + (colecao().pend ? botao(`★ ${t('rw.pend')}`, { cls: 'pend', a: 'recompensa' }) : '')
      + `<div class="pag dir">${cartao(t('m.boss'), 'ic-velha', { a: 'desafios' })}${cartao(t('m.arm'), 'ic-saco', { a: 'armazem' })}${cartao(t('m.nb'), 'ic-livro', { a: 'caderno' })}${cartao(t('aria.rules'), 'ic-pergaminho', { a: 'ajuda' })}</div>`
      + (salva ? placa(t('m.cont'), fase, { a: 'cont' }) + botao(t('m.new'), { cls: 'texto', a: 'baralhos' }) : placa(t('m.play'), fase, { a: 'baralhos' }) + (primeira ? botao(t('m.tut'), { cls: 'texto', a: 'tut' }) : ''))
      + `</nav><div class="util">${tampa('opcoes', { a: 'opcoes' }, t('m.opt'))}${tampa(sound.muted ? 'mudo' : 'som', { a: 'som' }, t(sound.muted ? 'op.som.off' : 'op.som.on'))}</div></div>${gralha(t('m.sub'))}</section>`;
  };
  return ligar(el, html, d => {
    if (d.a === 'cont') ir(ondeVai(salva), { run: salva });
    else if (d.a === 'tut') ir('partida', { tutorial: true });
    else if (d.a === 'som') { toggleMute(); snd('sel'); }
    else if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    else ir(d.a, {});
  }).soltar;
}
