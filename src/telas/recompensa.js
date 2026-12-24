// Recompensa da 1ª vitória sobre uma Velha: 1 de 3 cartas, ou de 3 versos se foi Dona Risca, penduradas no barbante. Tocar escolhe e a folha diz o que faz; LEVAR confirma. Pode haver uma fila.
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { botaoTinta } from '../pecas/ui.js';
import { especial, verso } from '../pecas/amostra.js';
import { premio } from '../pecas/opcao.js';
import { bossById } from '../content/bosses.js';
import { colecao, guardarColecao } from '../meta/perfil.js';
import { rewardChoices, claim } from '../meta/armazem.js';
import { comMov, dizer, ligarParede, semNome } from './base.js';
import { tempo } from './tempos.js';
import { snd } from '../som/efeitos.js';

// volta: 'final' quando vem da vitória sobre Dona Risca; senão, menu
export function montar(el, { volta } = {}, ir) {
  if (!colecao().pend) { queueMicrotask(() => ir('menu')); return; }
  let sel = null; // carta marcada, ainda sem levar
  let entra = comMov(); // o lacre bate uma vez por Velha; escolher a carta redesenha sem repetir
  let baque = 0, indo = 0; // indo: a carta levada está saindo; tocar num botão pula
  const lacrar = () => { if (entra) baque = setTimeout(() => snd('lacre'), tempo('lacre') * 0.7); entra = false; };
  const html = () => {
    const col = colecao(), p = col.pend, v = p.boss === 'risca', nome = id => t((v ? 'arm.t.' : 'card.') + id);
    const cartas = rewardChoices(p.boss, p.seed, col.backs.own).map(id => premio({ id, arte: v ? verso(id) : especial(id), nome: nome(id), sel: sel === id })).join('');
    const meio = sel === null ? `<p>${esc(t(v ? 'rw.toque.v' : 'rw.toque'))}</p>` : `<h2>${esc(nome(sel))}</h2>${v ? '' : `<p>${rico(semNome(t('hint.' + sel)))}</p>`}`;
    return `<section class="tela parede opx recompensa${entra ? ' entra' : ''}"><div class="topo"><h1 data-cabe>${esc(t('rw.title'))}</h1></div><i class="chama" aria-hidden="true"></i><i class="corda"></i><i class="corda c2"></i>`
      + `<div class="rw-l" role="radiogroup" aria-label="${esc(t('rw.title'))}">${cartas}</div>`
      + `<div class="fopx folha-pend"><i class="prende"></i><i class="prende"></i><div class="rola" data-rola>`
      + `<div class="rw-q"><span class="ds-fig" aria-hidden="true"><i class="ab-g gv-${esc(p.boss)}"></i><i class="ds-selo selo-${esc(p.boss)}"></i></span><p>${esc(t(v ? 'rw.msg.v' : 'rw.msg', { name: bossById(p.boss)?.name ?? p.boss }))}</p></div>`
      + `<i class="risco" aria-hidden="true"></i><div class="rw-tx" aria-live="polite">${meio}</div><i class="risco" aria-hidden="true"></i>`
      + `${botaoTinta(t(v ? 'rw.take.v' : 'rw.take'), { a: 'levar' }).replace('<button', `<button${sel === null ? ' aria-disabled="true"' : ''}`)}</div></div></section>`;
  };
  const seguir = () => { // a próxima da fila, ou sai
    clearTimeout(indo);
    indo = 0;
    if (!colecao().pend) return ir(volta === 'final' ? 'final' : 'menu');
    sel = null;
    entra = comMov();
    desenhar();
  };
  const { soltar, desenhar } = ligarParede(el, html, d => {
    if (indo) { seguir(); return false; }
    if (d.a === 'sel') { sel = d.id; return; }
    if (d.a !== 'levar' || sel === null) return false;
    snd('buy');
    const id = sel, v = colecao().pend.boss === 'risca';
    guardarColecao(claim(colecao(), id));
    dizer(t('rw.got', { name: t((v ? 'arm.t.' : 'card.') + id) }));
    if (!comMov()) { seguir(); return false; }
    const c = el.querySelector('.rw-c[aria-checked="true"]');
    c.insertAdjacentHTML('beforeend', verso(v ? id : colecao().backs.eq || 'inicial')); // o outro lado da carta
    c.classList.add('leva');
    indo = setTimeout(seguir, tempo('solta'));
    return false;
  }, lacrar);
  return () => { clearTimeout(baque); clearTimeout(indo); soltar(); };
}
