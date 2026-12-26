// Menu inicial: folhetos de cordel presos a um barbante (menu.css, ui.css). Entrar no jogo aproxima a câmera da gravura da feira.
import { colecao, banco, partidaSalva, temPresente } from '../meta/perfil.js';
import { TARGETS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { saldoT } from '../pecas/quadro.js';
import { botaoTinta, folheto, tampa } from '../pecas/ui.js';
import { verso } from '../pecas/amostra.js';
import { mexer, pitaco } from '../pecas/mesa.js';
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
    // com recompensa à espera, o Pitaco traz no bico uma carta virada com o lacre da Velha vencida; o presente da 1ª vitória vem antes, sem lacre
    const dom = temPresente(), pend = colecao().pend, ave = dom || pend ? `<button class="pitaco" type="button" data-a="recompensa" data-k="recompensa" aria-label="${esc(t(dom ? 'pr.aria' : 'rw.pend'))}">${pitaco(`<span class="pr-c" aria-hidden="true">${dom ? verso('fe') : `${verso('inicial')}<i class="ds-selo selo-${esc(pend.boss)}"></i>`}</span>`)}</button>` : `<span class="pitaco" aria-hidden="true">${pitaco()}</span>`;
    return `<section class="menu"><div class="cena"><i class="chama" aria-hidden="true"></i><h1 class="logo">VELHACO</h1>`
      + `<nav aria-label="${esc(t('aria.menu'))}"><div class="feira-f"><i class="prende"></i><i class="prende"></i>${salva ? `<p class="fase">${esc(t(salva.endless ? 'in.phase.inf' : 'in.phase', { n: salva.blind + 1, max: TARGETS.length }))}</p>` : ''}<i class="gravura"></i>`
      + (salva ? botaoTinta(t('m.cont'), { a: 'cont' }) + botaoTinta(t('m.new'), { a: 'baralhos' }, true) : botaoTinta(t('m.play'), { a: 'baralhos' }))
      + `</div>${folheto(t('m.des'), 'desafios', { a: 'desafios' })}${folheto(t('m.arm'), 'armazem', { a: 'armazem' })}${folheto(t('m.nb'), 'caderno', { a: 'caderno' })}${folheto(t('aria.rules'), 'regras', { a: 'ajuda' })}</nav>`
      + `<div class="util">${tampa('opcoes', { a: 'opcoes' }, t('m.opt'))}${tampa(sound.muted ? 'mudo' : 'som', { a: 'som' }, t(sound.muted ? 'op.som.off' : 'op.som.on'))}${botaoTela()}</div>`
      + `${saldoT(banco(), t('m.bank', { n: banco() }))}${ave}</div></section>`;
  };
  const entrar = (nome, params) => {
    const rapido = leVeloz() < 1, anda = !rapido && !semMovimento(); // com movimento reduzido a câmera fica parada e a tela só escurece
    if (anda) aproximar(el);
    esmaecer(() => ir(nome, params), { espera: anda ? tempo('espera') : 0, dura: tempo('entrar') * (rapido ? 0.15 : 1) });
    return false;
  };
  // passar o mouse (ou encostar o dedo) num folheto soa como folha: no clique o som já cairia na tela seguinte
  const passou = e => { const f = e.target.closest('.ui-folheto'); if (f && !f.contains(e.relatedTarget)) snd('folha'); };
  // sem recompensa, tocar no Pitaco faz ele piscar e abrir o rabo
  const tocou = e => { const p = e.target.closest('span.pitaco'); if (p) mexer(p); };
  el.addEventListener('pointerover', passou);
  el.addEventListener('click', tocou);
  const { soltar } = ligar(el, html, d => {
    if (d.a === 'cont') return entrar(ondeVai(salva), { run: salva });
    if (d.a === 'baralhos') return entrar('baralhos');
    if (d.a === 'som') { toggleMute(); snd('sel'); }
    else if (d.a === 'tela') return agirTela(el.querySelector('[data-a="tela"]'));
    else ir(d.a, {});
  });
  return () => { el.removeEventListener('pointerover', passou); el.removeEventListener('click', tocou); soltar(); };
}
