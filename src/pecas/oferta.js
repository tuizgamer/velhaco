// Oferta do Mascate: a tampinha pendurada na asa (Trapaça ou Molde) com a etiqueta do preço. Tocar só seleciona; quem compra é a etiqueta grande do rodapé. o = item de run.offer.
import { modById, RARITY, FINISHES } from '../content/mods.js';
import { MAX_MODS, MOLDE_BONUS } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from './esc.js';
import { tampaArte } from './tampinha.js';

export const nomeOferta = o => (o.id ? modById(o.id).name : t('molde.name', { shape: t('molde.' + o.molde) }));
export const acabamento = fin => (fin && fin !== 'base' ? `✦ ${FINISHES[fin].name}: ${FINISHES[fin].desc}` : '');
// o que o cavalete escreve; trava = por que não dá para comprar ('' = dá)
export function dadosOferta(o, { coins, mods, bought, lv }) {
  const m = o.id && modById(o.id), [chips, xis] = MOLDE_BONUS[o.molde] || [];
  const curto = !o.ok && !bought && !(m && mods.length >= MAX_MODS) && coins < o.price; // só falta dinheiro: o aviso sai em vermelho
  return {
    sem: curto,
    nome: nomeOferta(o),
    tipo: m ? RARITY[m.rarity].name : t('molde.kind', { lv: lv[o.molde] - (o.ok ? 1 : 0), next: lv[o.molde] + (o.ok ? 0 : 1) }),
    desc: m ? m.desc : t('molde.desc', { chips, xis }),
    fin: m ? acabamento(o.fin) : '',
    trava: o.ok ? t('shop.have') : bought ? t('shop.lock') : m && mods.length >= MAX_MODS ? t('shop.full') : coins < o.price ? t('falta.tostoes', { n: o.price - coins }) : '',
  };
}
// a vaga na asa é a classe l1 a l4: as Trapaças em ordem, o Molde sempre na 4ª (a da etiqueta azul)
export function oferta(o, i, run, sel = false) {
  const d = dadosOferta(o, run), apagada = run.bought || (!o.molde && run.mods.length >= MAX_MODS);
  const aria = [d.nome, d.tipo, d.desc, d.fin, `T$${o.price}`, d.trava].filter(Boolean).join('. ');
  return `<button class="oferta l${o.molde ? 4 : i + 1}${o.molde ? ' molde' : ''}${sel ? ' sel' : ''}${apagada ? ' fora' : ''}" type="button" data-o="${i}" data-k="o${i}" aria-pressed="${!!sel}" aria-label="${esc(aria)}">`
    + `${tampaArte(o.id || 'molde', o.fin)}<span class="of-arte" aria-hidden="true"></span><span class="of-p" data-cabe>${o.molde ? `<small>${esc(t('shop.molde'))}</small>` : ''}<b${o.price > 9 ? ' class="longo"' : ''}>T$${esc(o.price)}</b></span></button>`;
}
