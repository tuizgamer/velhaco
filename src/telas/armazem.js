// Armazém: o balcão com as tabuletas dos quatro vendedores e a folha de preços. As regras estão em meta/armazem.js; aqui só se chama e se desenha.
import { ECO } from '../content/economy.js';
import { DECK_IDS } from '../content/decks.js';
import { EXCL } from '../content/conquistas.js';
import { DECKS } from '../content/decks.js';
import { carta } from '../pecas/carta.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao, abas } from '../pecas/quadro.js';
import { leque, verso, especial } from '../pecas/amostra.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros, velhas } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import * as CON from '../meta/conquistas.js';
import { canBuyDeck, buyDeck, stock, utcDay, price, boughtToday, canBuyCard, buyCard, canFuse, fuse, sellPrice, sell, buyBack, equipBack } from '../meta/armazem.js';
import { ownsDeck, freeCount, inUse } from '../meta/colecao.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

const ABAS = ['deck', 'gold', 'type', 'thrift'];
const limpa = s => s.replace(/<[^>]+>/g, ''); // o dicionário traz <b> confiável; aqui vira texto
const falta = n => t('arm.why.coins', { n });

export function montar(el, { aba = 'deck' } = {}, ir) {
  if (!ABAS.includes(aba)) aba = 'deck';
  let cf = null; // ficha aberta sobre a lista: { de, id, a, texto, k }. `de` = deck, card ou back; com `a`, pede confirmação
  const gasta = n => { guardarBanco(banco() - n); guardarNumeros(NUM.coin(numeros(), 'armOut', n)); };
  const ganha = n => { guardarBanco(banco() + n); guardarNumeros(NUM.coin(numeros(), 'armIn', n)); };
  const feito = (som = 'buy') => { snd(som); dizer(t('arm.done', { n: banco() })); };
  // miniatura: toque abre a ficha, mesmo do que ainda não dá para comprar
  const MINI = { deck: id => `<span class="uma d-${id}" aria-hidden="true">${carta(DECKS[id].sample)}</span>`, card: especial, back: verso };
  const nomeDe = (de, id) => t((de === 'deck' ? 'dk.name.' : de === 'card' ? 'card.' : 'arm.t.') + id);
  const linha = (de, id, texto, acao, k = id) => `<div class="bloco linha"><button class="ver" type="button" data-a="ver" data-de="${de}" data-id="${esc(id)}" data-k="ver-${esc(k)}" aria-label="${esc(t('arm.ver', { name: nomeDe(de, id) }))}">${MINI[de](id)}</button><div>${texto}</div>${acao}</div>`;
  const preco = (n, dados, chave = 'arm.buy', sinal = '') => botao(`${sinal}T$${n}`, { ...dados, aria: t(chave, { n }) });
  const motivo = (why, n) => (why === 'coins' ? falta(n) : t('arm.why.' + why));

  function baralheiro() {
    const col = colecao(), mesa = botao(t('arm.mesa'), { a: 'mesa' });
    return DECK_IDS.map(id => {
      const why = canBuyDeck(col, id, banco(), velhas().length), n = ECO.DECK_PRICE[id];
      const nome = `<b>${esc(t('dk.name.' + id))}</b><br>${esc(limpa(t(`deck.${id}.rule`)))}`;
      if (ownsDeck(col, id)) return linha('deck', id, nome, `<b>${esc(t('arm.own'))}</b>`);
      if (why === 'nosale') return linha('deck', id, nome + `<small>${esc(t('dk.lock.' + id, { n: ECO.CAOS_UNLOCK_BOSSES, have: velhas().length }))}</small>`, '');
      return linha('deck', id, nome + (why ? `<small>${esc(falta(n - banco()))}</small>` : ''), preco(n, { a: 'deck', id, off: !!why }));
    }).join('') + `<div class="bloco">${mesa}</div>`;
  }
  function ourives() {
    const col = colecao(), dia = utcDay(), hoje = boughtToday(col, dia), fim = hoje >= ECO.OURIVES_DAILY;
    const ofertas = stock(dia).map((id, i) => {
      const why = canBuyCard(col, id, banco(), dia), p = price(col, id);
      return linha('card', id, `<b>${esc(t('card.' + id))}</b><br>${esc(limpa(t('hint.' + id)))}${why ? `<small>${esc(motivo(why, p - banco()))}</small>` : ''}`, preco(p, { a: 'carta', id, i, off: !!why }), id + i);
    }).join('');
    const fusoes = [...Object.keys(ECO.FUSE), 'pedra'].map(id => {
      const nome = `<b>${esc(t('card.' + id))}</b><br>${esc(id === 'pedra' ? t('arm.fuse.no') : t('arm.fuse.have', { have: freeCount(col, id), n: ECO.FUSE_N }))}`;
      return linha('card', ECO.FUSE[id] ?? id, nome, id === 'pedra' ? '' : botao(t('arm.fuse'), { a: 'fundir', id, off: !!canFuse(col, id) }), 'f' + id);
    }).join('');
    return `<div class="bloco">${esc(t('arm.g.intro'))}<small>${esc(t('arm.g.today', { n: hoje, max: ECO.OURIVES_DAILY }) + (fim ? '. ' + t('arm.g.sold') : ''))}</small></div>${ofertas}<h2>${esc(t('arm.fuse.h', { n: ECO.FUSE_N }))}</h2>${fusoes}`;
  }
  function tipografo() {
    const col = colecao(), own = col.backs.own, eq = col.backs.eq;
    const ids = [...Object.keys(ECO.BACK_PRICE), ...own.filter(b => Object.hasOwn(EXCL, b))];
    const linhas = ids.map(id => {
      const nome = `<b>${esc(t('arm.t.' + id))}</b>${EXCL[id] ? `<small>${esc(t('arm.t.excl'))}</small>` : ''}`;
      if (own.includes(id)) return linha('back', id, nome, botao(t(eq === id ? 'arm.equipped' : 'arm.equip'), { a: 'verso', id }));
      const p = ECO.BACK_PRICE[id], sem = banco() < p;
      return linha('back', id, nome + (sem ? `<small>${esc(falta(p - banco()))}</small>` : ''), preco(p, { a: 'verso-compra', id, off: sem }));
    }).join('');
    return `<div class="bloco">${esc(t('arm.t.intro'))}${eq ? `<small>${esc(t('arm.t.noequip'))}</small>` : ''}</div>${linhas}`;
  }
  function brecho() {
    const col = colecao(), ids = Object.keys(col.cards).filter(id => col.cards[id] > 0);
    return `<div class="bloco">${esc(t('arm.b.intro', { pct: Math.round(ECO.BRECHO_PCT * 100) }))}</div>`
      + (ids.map(id => {
        const livres = freeCount(col, id), uso = inUse(col, id);
        return linha('card', id, `<b>${esc(t('card.' + id))}</b><br>${esc(t('arm.b.free', { free: livres, n: col.cards[id] }))}${uso ? `<small>${esc(uso + ' ' + t('arm.inuse'))}</small>` : ''}`, preco(sellPrice(id), { a: 'vender', id, off: !livres }, 'arm.sell', '+'));
      }).join('') || `<div class="bloco">${esc(t('arm.b.none'))}</div>`);
  }
  const corpo = { deck: baralheiro, gold: ourives, type: tipografo, thrift: brecho };

  const html = () => quadro({
    cls: 'balcao armazem', titulo: t('arm.title'), saldo: banco(),
    topo: abas(ABAS.map(a => [a, t('arm.tab.' + a)]), aba, t('arm.tabs')), corpo: corpo[aba](),
    pe: cf ? ficha() : '',
  });
  // a ficha cobre a lista: o produto grande, o que ele faz e, na compra, a pergunta
  function ficha() {
    const { de, id, a, texto } = cf, nome = nomeDe(de, id);
    const faz = de === 'deck' ? limpa(t(`deck.${id}.rule`)) : de === 'card' ? limpa(t('hint.' + id)) : t('arm.t.intro');
    const arte = de === 'deck' ? leque(id) : de === 'card' ? especial(id) : verso(id);
    return `<div class="ficha" role="dialog" aria-modal="true" aria-label="${esc(nome)}"><div class="palco p-${de}">${arte}</div><h2>${esc(nome)}</h2><p>${esc(faz)}</p>${a ? `<p><b>${esc(texto)}</b></p>` : ''}<div class="duas">${a ? botao(t('cf.yes'), { a: 'sim', cls: 'forte' }) : ''}${botao(t(a ? 'cf.no' : 'back'), { a: 'nao' })}</div></div>`;
  }
  // depois de redesenhar, o foco entra na ficha (no botão que não compra) ou volta ao que a abriu
  const focar = sel => queueMicrotask(() => el.querySelector(sel)?.focus({ preventScroll: true }));
  const abrir = c => { cf = c; focar('[data-a="nao"]'); };
  const fechar = () => { const k = cf.k; cf = null; focar(`[data-k="${CSS.escape(k)}"]`); };

  const pede = (d, de, texto, mostra = d.id) => abrir({ de, id: mostra, a: d.a, alvo: d.id, texto, k: d.k });
  const falhou = (why, n) => { snd('bad'); dizer(motivo(why, n)); };
  function executa({ a, alvo: id }) {
    const col = colecao();
    if (a === 'deck') {
      const r = buyDeck(col, id, banco(), velhas().length);
      if (r.why) return falhou(r.why, ECO.DECK_PRICE[id] - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else if (a === 'fundir') {
      const r = fuse(col, id);
      if (r.why) return falhou(r.why);
      const g = CON.grant(r.st, 'fundir'); // fundir a 1ª vez também é conquista
      guardarColecao(g.st);
      if (g.coins) ganha(g.coins);
    } else if (a === 'carta') {
      const r = buyCard(col, id, banco(), utcDay());
      if (r.why) return falhou(r.why, price(col, id) - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else if (a === 'verso-compra') {
      const r = buyBack(col, id, banco());
      if (r.why) return falhou(r.why, ECO.BACK_PRICE[id] - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else {
      const r = sell(col, id);
      if (r.why) return falhou(r.why);
      guardarColecao(r.st); ganha(r.gain);
    }
    feito(a === 'vender' ? 'coin' : 'buy');
  }

  return ligar(el, html, d => {
    if (d.aba) { aba = d.aba; cf = null; return; }
    switch (d.a) {
      case 'voltar': return ir('menu');
      case 'mesa': return ir('mesa', { deck: colecao().sel, volta: 'armazem' });
      case 'ver': return abrir({ de: d.de, id: d.id, k: d.k });
      case 'deck': return pede(d, 'deck', t('arm.cf.deck', { name: nomeDe('deck', d.id), n: ECO.DECK_PRICE[d.id] }));
      case 'carta': return pede(d, 'card', t('arm.cf.card', { name: nomeDe('card', d.id), n: price(colecao(), d.id) }));
      case 'fundir': return pede(d, 'card', t('arm.cf.fuse', { n: ECO.FUSE_N, name: nomeDe('card', d.id), to: nomeDe('card', ECO.FUSE[d.id]) }), ECO.FUSE[d.id]);
      case 'vender': return pede(d, 'card', t('arm.cf.sell', { name: nomeDe('card', d.id), n: sellPrice(d.id) }));
      case 'verso-compra': return pede(d, 'back', t('arm.cf.back', { name: nomeDe('back', d.id), n: ECO.BACK_PRICE[d.id] }));
      case 'sim': { const c = cf; fechar(); return executa(c); }
      case 'nao': return fechar();
      case 'verso': guardarColecao(equipBack(colecao(), d.id)); return;
    }
    return false;
  }).soltar;
}
