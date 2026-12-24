// Mesa de montagem: suas cartas livres, o folheto da escolhida (pôr ou tirar) e os espaços do baralho. Cada troca custa a taxa.
import { ECO } from '../content/economy.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { especial } from '../pecas/amostra.js';
import { saldoT } from '../pecas/quadro.js';
import { botaoTinta } from '../pecas/ui.js';
import { moeda, faltam, motivo, produto, painel } from '../pecas/loja.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import { ownsDeck, freeCount, canSlot, canUnslot, addToSlot, removeFromSlot } from '../meta/colecao.js';
import { dizer, folhaParede, ligarParede } from './base.js';
import { snd } from '../som/efeitos.js';

export function montar(el, { deck, volta, modo, lad } = {}, ir) {
  if (!ownsDeck(colecao(), deck)) deck = colecao().sel;
  if (volta !== 'armazem') volta = 'baralhos';
  const porque = why => (why === 'max' ? t('mt.why.max', { n: ECO.MAX_COPIES }) : t('mt.why.' + why));
  let sel = null, lado = 0; // sel: data-k da escolhida ('l-ouro' = livre, 's-2' = no baralho); lado: rolagem da fileira de cima
  const livresDe = col => Object.keys(col.cards).filter(id => freeCount(col, id) > 0);
  // depois de redesenhar: o controle pedido; se sumiu, a carta agora escolhida ou o último espaço preenchido
  const focar = k => queueMicrotask(() => [k, sel, 's-' + (colecao().decks[deck].slots.length - 1)].map(x => x && el.querySelector(`[data-k="${CSS.escape(x)}"]`)).find(Boolean)?.focus({ preventScroll: true }));

  const html = () => {
    const col = colecao(), slots = col.decks[deck].slots, ids = livresDe(col);
    const noBaralho = () => sel?.startsWith('s-') && +sel.slice(2) < slots.length;
    if (!noBaralho() && !ids.includes(sel?.slice(2))) sel = ids.length ? 'l-' + (ids.find(i => !canSlot(col, deck, i, ECO.SWAP_FEE)) ?? ids[0]) : null; // já vem escolhida a 1ª livre que cabe
    const tirar = noBaralho(), id = tirar ? slots[+sel.slice(2)] : sel?.slice(2);

    let folheto, alvo = false; // alvo: o próximo espaço mostra a carta apagada (só quando dá para pôr)
    if (!id) folheto = painel({ nome: t('mt.sem'), acao: botaoTinta(t('mt.sem.ir'), { a: 'armazem' }) });
    else {
      const why = tirar ? canUnslot(col, deck, +sel.slice(2), banco()) : canSlot(col, deck, id, banco());
      alvo = !tirar && (!why || why === 'coins');
      folheto = painel({
        arte: especial(id), nome: t('card.' + id), txt: rico(t('hint.' + id).replace(/^<b>[^<]*<\/b>:?\s*(.)/, (_, c) => c.toUpperCase())),
        acao: why === 'coins' ? faltam(ECO.SWAP_FEE - banco(), ECO.SWAP_FEE)
          : why ? motivo(porque(why))
            : botaoTinta(t(tirar ? 'mt.rm' : 'mt.add', { fee: ECO.SWAP_FEE }), { a: tirar ? 'tirar' : 'por', id }),
      });
    }
    const carta = (k, id, extra = {}) => produto({ k, id, arte: especial(id), nome: t('card.' + id), sel: sel === k, ...extra });
    const espacos = Array.from({ length: ECO.SLOTS }, (_, k) => (slots[k] ? carta('s-' + k, slots[k])
      : k === slots.length && alvo ? `<span class="sl alvo"><span class="arte">${especial(id)}</span><span class="nm">${esc(t('card.' + id))}</span></span>`
        : `<span class="sl oco"><span class="arte" aria-hidden="true">+</span><span class="nm">${esc(t('mt.vazio'))}</span></span>`)).join('');
    return folhaParede(t('mt.title'), ' longo mz mesa3 mesa-montagem',
      `<section class="c1"><h2>${esc(t('mt.free'))}<small>${moeda(banco())}</small></h2><div class="gr">${ids.map(i => carta('l-' + i, i, { estado: esc(t('mt.left', { n: freeCount(col, i) })) })).join('')}</div></section>`
      + folheto
      + `<section class="c3"><h2>${esc(t('mt.slots', { name: t('dk.name.' + deck) }))}<small>${esc(t('mt.count', { n: slots.length, max: ECO.SLOTS }))}</small></h2><div class="gr">${espacos}</div></section>`
      + `<p class="pe">${esc(t('mt.pe'))}</p>`, saldoT(banco(), t('arm.bank', { n: banco() })));
  };

  const troca = r => {
    if (r.why) { snd('bad'); dizer(r.why === 'coins' ? t('falta.tostoes', { n: ECO.SWAP_FEE - banco() }) : porque(r.why)); return false; }
    snd('coin');
    guardarColecao(r.st);
    guardarBanco(banco() - r.fee);
    guardarNumeros(NUM.coin(numeros(), 'armOut', r.fee));
    dizer(t('arm.done', { n: banco() }));
    return true;
  };
  return ligarParede(el, html, d => {
    lado = el.querySelector('.c1 .gr').scrollLeft;
    if (d.a === 'voltar') return ir(volta, { modo, lad });
    if (d.a === 'armazem') return ir('armazem', { modo, lad });
    if (d.a === 'ver') { sel = d.k; return; }
    if (d.a === 'tirar') {
      if (troca(removeFromSlot(colecao(), deck, +sel.slice(2), banco()))) focar(sel = 'l-' + d.id); // foco na carta, não no botão que a poria de volta
    } else if (d.a === 'por') {
      if (!troca(addToSlot(colecao(), deck, d.id, banco()))) return;
      focar('por-' + d.id); // sobrou cópia e ainda cabe: o foco fica no botão
    } else return false;
  }, x => { x.querySelector('.c1 .gr').scrollLeft = lado; }).soltar;
}
