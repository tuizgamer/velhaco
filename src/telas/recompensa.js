// Recompensa da 1ª vitória sobre uma Velha: escolhe 1 de 3 cartas, ou de 3 versos se foi Dona Risca (toque seleciona, LEVAR confirma). Pode haver uma fila de recompensas.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { especial, verso } from '../pecas/amostra.js';
import { opcaoRw } from '../pecas/opcao.js';
import { bossById } from '../content/bosses.js';
import { banco, colecao, guardarColecao } from '../meta/perfil.js';
import { rewardChoices, claim } from '../meta/armazem.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

// volta: 'final' quando vem da vitória sobre Dona Risca; senão, menu
export function montar(el, { volta } = {}, ir) {
  if (!colecao().pend) { queueMicrotask(() => ir('menu')); return; }
  let sel = null; // carta marcada, ainda sem levar
  const html = () => {
    const col = colecao(), p = col.pend, v = p.boss === 'risca';
    return quadro({
      cls: 'balcao so-folha recompensa', titulo: t('rw.title'), saldo: banco(), voltar: false,
      corpo: `<div class="bloco pagina"><span class="ret ret-${esc(p.boss)}" aria-hidden="true"></span><p>${esc(t(v ? 'rw.msg.v' : 'rw.msg', { name: bossById(p.boss)?.name ?? p.boss }))}</p></div>`
        + `<div class="ev-lista" role="radiogroup" aria-label="${esc(t('rw.title'))}">${rewardChoices(p.boss, p.seed, col.backs.own).map(id => opcaoRw({ id, ...(v ? { arte: verso(id), nome: t('arm.t.' + id), faz: '' } : { arte: especial(id) }), sel: sel === id })).join('')}</div>`,
      pe: placa(t(v ? 'rw.take.v' : 'rw.take'), '', { a: 'levar' }, sel === null),
    });
  };
  return ligar(el, html, d => {
    if (d.a === 'sel') { sel = d.id; return; }
    if (d.a !== 'levar' || sel === null) return false;
    snd('buy');
    const id = sel, v = colecao().pend.boss === 'risca';
    sel = null;
    guardarColecao(claim(colecao(), id));
    dizer(t('rw.got', { name: t((v ? 'arm.t.' : 'card.') + id) }));
    if (!colecao().pend) { ir(volta === 'final' ? 'final' : 'menu'); return false; }
  }).soltar;
}
