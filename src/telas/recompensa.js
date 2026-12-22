// Recompensa da 1ª vitória sobre uma Velha: escolhe 1 de 3 cartas (toque seleciona, LEVAR CARTA confirma). Pode haver uma fila de recompensas.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { placa } from '../pecas/ui.js';
import { especial } from '../pecas/amostra.js';
import { opcaoRw } from '../pecas/opcao.js';
import { bossById } from '../content/bosses.js';
import { banco, colecao, guardarColecao } from '../meta/perfil.js';
import { rewardChoices, claim } from '../meta/armazem.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, _params, ir) {
  if (!colecao().pend) { queueMicrotask(() => ir('menu')); return; }
  let sel = null; // carta marcada, ainda sem levar
  const html = () => {
    const p = colecao().pend;
    return quadro({
      cls: 'balcao so-folha recompensa', titulo: t('rw.title'), saldo: banco(), voltar: false,
      corpo: `<div class="bloco pagina"><span class="ret ret-${esc(p.boss)}" aria-hidden="true"></span><p>${esc(t('rw.msg', { name: bossById(p.boss)?.name ?? p.boss }))}</p></div>`
        + `<div class="ev-lista" role="radiogroup" aria-label="${esc(t('rw.title'))}">${rewardChoices(p.boss, p.seed).map(id => opcaoRw({ id, arte: especial(id), sel: sel === id })).join('')}</div>`,
      pe: placa(t('rw.take'), '', { a: 'levar' }, sel === null),
    });
  };
  return ligar(el, html, d => {
    if (d.a === 'sel') { sel = d.id; return; }
    if (d.a !== 'levar' || sel === null) return false;
    snd('buy');
    const id = sel;
    sel = null;
    guardarColecao(claim(colecao(), id));
    dizer(t('rw.got', { name: t('card.' + id) }));
    if (!colecao().pend) { ir('menu'); return false; }
  }).soltar;
}
