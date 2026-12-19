// Armazém: o balcão com as tabuletas dos quatro vendedores e a folha de preços. As regras estão em meta/armazem.js; aqui só se chama e se desenha.
import { ECO } from '../content/economy.js';
import { DECK_IDS } from '../content/decks.js';
import { EXCL } from '../content/conquistas.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { quadro, botao, abas } from '../pecas/quadro.js';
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
  let cf = null; // confirmação pendente: { a, id, texto }
  const gasta = n => { guardarBanco(banco() - n); guardarNumeros(NUM.coin(numeros(), 'armOut', n)); };
  const ganha = n => { guardarBanco(banco() + n); guardarNumeros(NUM.coin(numeros(), 'armIn', n)); };
  const feito = (som = 'buy') => { snd(som); dizer(t('arm.done', { n: banco() })); };
  const linha = (texto, acao) => `<div class="bloco linha"><div>${texto}</div>${acao}</div>`;
  const motivo = (why, n) => (why === 'coins' ? falta(n) : t('arm.why.' + why));

  function baralheiro() {
    const col = colecao(), mesa = botao(t('arm.mesa'), { a: 'mesa' });
    return DECK_IDS.map(id => {
      const why = canBuyDeck(col, id, banco(), velhas().length), n = ECO.DECK_PRICE[id];
      const nome = `<b>${esc(t('dk.name.' + id))}</b><br>${esc(limpa(t(`deck.${id}.rule`)))}`;
      if (ownsDeck(col, id)) return linha(nome, `<b>${esc(t('arm.own'))}</b>`);
      if (why === 'nosale') return linha(nome + `<small>${esc(t('dk.lock.' + id, { n: ECO.CAOS_UNLOCK_BOSSES, have: velhas().length }))}</small>`, '');
      return linha(nome + (why ? `<small>${esc(falta(n - banco()))}</small>` : ''), botao(t('arm.buy', { n }), { a: 'deck', id, off: !!why }));
    }).join('') + `<div class="bloco">${mesa}</div>`;
  }
  function ourives() {
    const col = colecao(), dia = utcDay(), hoje = boughtToday(col, dia), fim = hoje >= ECO.OURIVES_DAILY;
    const ofertas = stock(dia).map((id, i) => {
      const why = canBuyCard(col, id, banco(), dia), p = price(col, id);
      return linha(`<b>${esc(t('card.' + id))}</b><br>${esc(limpa(t('hint.' + id)))}${why ? `<small>${esc(motivo(why, p - banco()))}</small>` : ''}`, botao(t('arm.buy', { n: p }), { a: 'carta', id, i, off: !!why }));
    }).join('');
    const fusoes = [...Object.keys(ECO.FUSE), 'pedra'].map(id => {
      const nome = `<b>${esc(t('card.' + id))}</b><br>${esc(id === 'pedra' ? t('arm.fuse.no') : t('arm.fuse.have', { have: freeCount(col, id), n: ECO.FUSE_N }))}`;
      return linha(nome, id === 'pedra' ? '' : botao(t('arm.fuse'), { a: 'fundir', id, off: !!canFuse(col, id) }));
    }).join('');
    return `<div class="bloco">${esc(t('arm.g.intro'))}<small>${esc(t('arm.g.today', { n: hoje, max: ECO.OURIVES_DAILY }) + (fim ? '. ' + t('arm.g.sold') : ''))}</small></div>${ofertas}<h2>${esc(t('arm.fuse.h', { n: ECO.FUSE_N }))}</h2>${fusoes}`;
  }
  function tipografo() {
    const col = colecao(), own = col.backs.own, eq = col.backs.eq;
    const ids = [...Object.keys(ECO.BACK_PRICE), ...own.filter(b => Object.hasOwn(EXCL, b))];
    const linhas = ids.map(id => {
      const nome = `<b>${esc(t('arm.t.' + id))}</b>${EXCL[id] ? `<small>${esc(t('arm.t.excl'))}</small>` : ''}`;
      if (own.includes(id)) return linha(nome, botao(t(eq === id ? 'arm.equipped' : 'arm.equip'), { a: 'verso', id }));
      const p = ECO.BACK_PRICE[id], sem = banco() < p;
      return linha(nome + (sem ? `<small>${esc(falta(p - banco()))}</small>` : ''), botao(t('arm.buy', { n: p }), { a: 'verso-compra', id, off: sem }));
    }).join('');
    return `<div class="bloco">${esc(t('arm.t.intro'))}${eq ? `<small>${esc(t('arm.t.noequip'))}</small>` : ''}</div>${linhas}`;
  }
  function brecho() {
    const col = colecao(), ids = Object.keys(col.cards).filter(id => col.cards[id] > 0);
    return `<div class="bloco">${esc(t('arm.b.intro', { pct: Math.round(ECO.BRECHO_PCT * 100) }))}</div>`
      + (ids.map(id => {
        const livres = freeCount(col, id), uso = inUse(col, id);
        return linha(`<b>${esc(t('card.' + id))}</b><br>${esc(t('arm.b.free', { free: livres, n: col.cards[id] }))}${uso ? `<small>${esc(uso + ' ' + t('arm.inuse'))}</small>` : ''}`, botao(t('arm.sell', { n: sellPrice(id) }), { a: 'vender', id, off: !livres }));
      }).join('') || `<div class="bloco">${esc(t('arm.b.none'))}</div>`);
  }
  const corpo = { deck: baralheiro, gold: ourives, type: tipografo, thrift: brecho };

  const html = () => quadro({
    cls: 'armazem', titulo: t('arm.title'), saldo: banco(),
    topo: abas(ABAS.map(a => [a, t('arm.tab.' + a)]), aba, t('arm.tabs')), corpo: corpo[aba](),
    pe: cf ? `<div class="confirma"><div class="bloco">${esc(cf.texto)}</div><div class="duas">${botao(t('cf.yes'), { a: 'sim', cls: 'forte' })}${botao(t('cf.no'), { a: 'nao' })}</div></div>` : '',
  });

  const pede = (a, id, texto) => { cf = { a, id, texto }; };
  const falhou = (why, n) => { snd('bad'); dizer(motivo(why, n)); };
  function compraVerso(id) {
    const r = buyBack(colecao(), id, banco());
    if (r.why) return falhou(r.why, ECO.BACK_PRICE[id] - banco());
    guardarColecao(r.st); gasta(r.cost); feito();
  }
  function executa({ a, id }) {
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
    } else if (a === 'verso-compra') {
      return compraVerso(id);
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
      case 'deck': return pede('deck', d.id, t('arm.cf.deck', { name: t('dk.name.' + d.id), n: ECO.DECK_PRICE[d.id] }));
      case 'fundir': return pede('fundir', d.id, t('arm.cf.fuse', { n: ECO.FUSE_N, name: t('card.' + d.id), to: t('card.' + ECO.FUSE[d.id]) }));
      case 'vender': return pede('vender', d.id, t('arm.cf.sell', { name: t('card.' + d.id), n: sellPrice(d.id) }));
      case 'sim': { const c = cf; cf = null; return executa(c); }
      case 'nao': cf = null; return;
      case 'carta': {
        const r = buyCard(colecao(), d.id, banco(), utcDay());
        if (r.why) return falhou(r.why, price(colecao(), d.id) - banco());
        guardarColecao(r.st); gasta(r.cost); return feito();
      }
      case 'verso-compra': {
        const n = ECO.BACK_PRICE[d.id];
        return n >= ECO.CONFIRMA ? pede(d.a, d.id, t('arm.cf.back', { name: t('arm.t.' + d.id), n })) : compraVerso(d.id);
      }
      case 'verso': guardarColecao(equipBack(colecao(), d.id)); return;
    }
    return false;
  }).soltar;
}
