// Menu inicial: folhetos de cordel presos a um barbante (menu.css, ui.css). Entrar no jogo aproxima a câmera da gravura da feira.
import { colecao, banco, partidaSalva, ler } from '../meta/perfil.js';
import { TARGETS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { botao, saldoT } from '../pecas/quadro.js';
import { placa, folheto, tampa } from '../pecas/ui.js';
import { snd, sound, toggleMute } from '../som/efeitos.js';
import { ligar, ondeVai, botaoTela, agirTela, esmaecer, leVeloz, semMovimento } from './base.js';
import { tempo } from './tempos.js';

// a gravura cresce até cobrir a janela, com o centro dela no centro da tela
function aproximar(el) {
  const g = el.querySelector('.gravura').getBoundingClientRect(), cx = g.x + g.width / 2, cy = g.y + g.height / 2;
  const cena = el.querySelector('.cena'), c = cena.getBoundingClientRect(), k = Math.max(innerWidth / g.width, innerHeight / g.height);
  cena.style.transformOrigin = `${cx - c.x}px ${cy - c.y}px`;
  cena.animate({ transform: ['none', `translate(${innerWidth / 2 - cx}px, ${innerHeight / 2 - cy}px) scale(${k})`] }, { duration: tempo('camera'), easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' });
}

export function montar(el, _, ir) {
  const salva = partidaSalva();
  const html = () => {
    const fase = salva ? t(salva.endless ? 'in.phase.inf' : 'in.phase', { n: salva.blind + 1, max: TARGETS.length }) : t('in.phase', { n: 1, max: TARGETS.length }); // sem partida, a jornada começa na fase 1
    const primeira = ler('velhaco.tutdone') !== '1';
    return `<section class="menu"><div class="cena"><h1 class="logo">VELHACO</h1>`
      + `<nav aria-label="${esc(t('aria.menu'))}"><div class="feira-f"><i class="gravura"></i><i class="prende"></i><i class="prende"></i>`
      + (colecao().pend ? botao(`★ ${t('rw.pend')}`, { cls: 'pend', a: 'recompensa' }) : '')
      + (salva ? placa(t('m.cont'), fase, { a: 'cont' }) + botao(t('m.new'), { cls: 'texto', a: 'baralhos' }) : placa(t('m.play'), fase, { a: 'baralhos' }) + (primeira ? botao(t('m.tut'), { cls: 'texto', a: 'tut' }) : ''))
      + `</div>${folheto(t('m.des'), 'desafios', { a: 'desafios' })}${folheto(t('m.arm'), 'armazem', { a: 'armazem' })}${folheto(t('m.nb'), 'caderno', { a: 'caderno' })}${folheto(t('aria.rules'), 'regras', { a: 'ajuda' })}</nav>`
      + `<div class="util">${tampa('opcoes', { a: 'opcoes' }, t('m.opt'))}${tampa(sound.muted ? 'mudo' : 'som', { a: 'som' }, t(sound.muted ? 'op.som.off' : 'op.som.on'))}${botaoTela()}</div>`
      + `${saldoT(banco(), t('m.bank', { n: banco() }))}<i class="pitaco"></i></div></section>`;
  };
  const entrar = (nome, params) => {
    const rapido = leVeloz() < 1, anda = !rapido && !semMovimento(); // com movimento reduzido a câmera fica parada e a tela só escurece
    if (anda) aproximar(el);
    esmaecer(() => ir(nome, params), { espera: anda ? tempo('espera') : 0, dura: tempo('entrar') * (rapido ? 0.15 : 1) });
    return false;
  };
  // passar o mouse (ou encostar o dedo) num folheto soa como folha: no clique o som já cairia na tela seguinte
  const passou = e => { const f = e.target.closest('.ui-folheto'); if (f && !f.contains(e.relatedTarget)) snd('folha'); };
  el.addEventListener('pointerover', passou);
  const { soltar } = ligar(el, html, d => {
    if (d.a === 'cont') return entrar(ondeVai(salva), { run: salva });
    if (d.a === 'baralhos') return entrar('baralhos');
    if (d.a === 'tut') return entrar('partida', { tutorial: true });
    if (d.a === 'som') { toggleMute(); snd('sel'); }
    else if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    else ir(d.a, {});
  });
  return () => { el.removeEventListener('pointerover', passou); soltar(); };
}
