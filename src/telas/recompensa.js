// Recompensa da 1ª vitória sobre uma Velha: escolhe 1 de 3 cartas. Pode haver uma fila de recompensas.
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { especial } from '../pecas/amostra.js';
import { bossById } from '../content/bosses.js';
import { colecao, guardarColecao } from '../meta/perfil.js';
import { rewardChoices, claim } from '../meta/armazem.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, _params, ir) {
  if (!colecao().pend) { queueMicrotask(() => ir('menu')); return; }
  const html = () => {
    const p = colecao().pend;
    return quadro({
      cls: 'balcao so-folha recompensa', titulo: t('rw.title'), voltar: false,
      corpo: `<div class="bloco pagina"><span class="ret ret-${esc(p.boss)}" aria-hidden="true"></span><p>${esc(t('rw.msg', { name: bossById(p.boss)?.name ?? p.boss }))}</p></div>`
        + rewardChoices(p.boss, p.seed).map(id => `<button class="bt opcao" type="button" data-cabe data-a="levar" data-id="${esc(id)}" data-k="r${esc(id)}">${especial(id)}<b>${esc(t('card.' + id))}</b><span>${esc(t('hint.' + id).replace(/<[^>]+>/g, ''))}</span></button>`).join(''),
    });
  };
  return ligar(el, html, d => {
    if (d.a !== 'levar') return false;
    snd('buy');
    guardarColecao(claim(colecao(), d.id));
    dizer(t('rw.got', { name: t('card.' + d.id) }));
    if (!colecao().pend) { ir('menu'); return false; }
  }).soltar;
}
