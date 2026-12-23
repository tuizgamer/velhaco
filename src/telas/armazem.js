// Armazém: o balcão com as tabuletas dos quatro vendedores e a folha de preços. As regras estão em meta/armazem.js; aqui só se chama e se desenha.
import { ECO } from '../content/economy.js';
import { DECK_IDS } from '../content/decks.js';
import { EXCL } from '../content/conquistas.js';
import { DECKS } from '../content/decks.js';
import { carta } from '../pecas/carta.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { quadro } from '../pecas/quadro.js';
import { placa, botaoPerg, aba as abaBt } from '../pecas/ui.js';
import { leque, verso, especial } from '../pecas/amostra.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros, velhas } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import * as CON from '../meta/conquistas.js';
import { canBuyDeck, buyDeck, stock, utcDay, price, boughtToday, canBuyCard, buyCard, canFuse, fuse, sellPrice, sell, buyBack, equipBack, equipField } from '../meta/armazem.js';
import { ownsDeck, freeCount, inUse } from '../meta/colecao.js';
import { dizer, ligar } from './base.js';
import { snd } from '../som/efeitos.js';

const ABAS = ['deck', 'gold', 'type', 'thrift'];
const limpa = s => s.replace(/<[^>]+>/g, ''); // o dicionário traz <b> confiável; aqui vira texto
// o dicionário repete o nome no começo da regra ("<b>Inicial</b>: 4 Famílias…"); na lista o nome já está em cima
const semNome = s => { const r = s.replace(/^<b>[^<]*<\/b>:?\s*/, ''); return r.charAt(0).toUpperCase() + r.slice(1); };
const falta = n => t('arm.why.coins', { n });

// `modo` e `lad` só chegam de quem veio da Escolha do baralho: é para lá que o voltar leva
export function montar(el, { aba = 'deck', modo, lad } = {}, ir) {
  if (!ABAS.includes(aba)) aba = 'deck';
  let cf = null; // ficha aberta sobre a lista: { de, id, a, texto, k }. `de` = deck, card ou back; com `a`, pede confirmação
  const gasta = n => { guardarBanco(banco() - n); guardarNumeros(NUM.coin(numeros(), 'armOut', n)); };
  const ganha = n => { guardarBanco(banco() + n); guardarNumeros(NUM.coin(numeros(), 'armIn', n)); };
  const feito = (som = 'buy') => { snd(som); dizer(t('arm.done', { n: banco() })); };
  // miniatura: toque abre a ficha, mesmo do que ainda não dá para comprar
  const MINI = { deck: id => `<span class="uma d-${id}" aria-hidden="true">${carta(DECKS[id].sample)}</span>`, card: especial, back: verso, field: () => '<span class="mini-campo" aria-hidden="true"></span>' };
  const nomeDe = (de, id) => (de === 'field' ? t('arm.field.name') : t((de === 'deck' ? 'dk.name.' : de === 'card' ? 'card.' : 'arm.t.') + id));
  // linha da folha: miniatura, nome, descrição (números em negrito) e, à direita, a coluna de ação. `extra` é o aviso embaixo da descrição
  const linha = (de, id, nome, desc, acao, k = id, extra = '') => `<div class="bloco linha"><button class="ver" type="button" data-a="ver" data-de="${de}" data-id="${esc(id)}" data-k="ver-${esc(k)}" aria-label="${esc(t('arm.ver', { name: nomeDe(de, id) }))}">${MINI[de](id)}</button><div class="txt"><b class="nm">${esc(nome)}</b>${desc ? `<span class="ds">${desc}</span>` : ''}${extra}</div><div class="acao">${acao}</div></div>`;
  // placa de couro pequena; o rótulo falado vai em aria-label e o "falta" fica escrito logo abaixo
  // `moeda`: o que falta é dinheiro. A placa segue colorida (e o texto diz "Falta T$ n" em vermelho); por outro motivo ela apaga
  const preco = (n, dados, chave = 'arm.buy', sinal = '', off = false, aviso = '', moeda = false) => placa(`${sinal}T$${n}`, '', dados, off).replace('<button ', `<button${off && moeda ? ' data-moeda' : ''} aria-label="${esc(t(chave, { n }))}" `) + (aviso ? `<small class="falta">${esc(aviso)}</small>` : '');
  const equipado = (dados, aria) => `<button class="eq" type="button" data-a="${esc(dados.a)}" data-id="${esc(dados.id)}" data-k="${esc(dados.a + '-' + dados.id)}" aria-pressed="true" aria-label="${esc(aria)}"><i class="rosa" aria-hidden="true"></i><b>${esc(t('arm.equipped'))}</b></button>`;
  const motivo = (why, n) => (why === 'coins' ? falta(n) : t('arm.why.' + why));

  function baralheiro() {
    const col = colecao();
    return DECK_IDS.map(id => {
      const why = canBuyDeck(col, id, banco(), velhas().length), n = ECO.DECK_PRICE[id], nome = t('dk.name.' + id), desc = rico(semNome(t(`deck.${id}.rule`)));
      if (ownsDeck(col, id)) return linha('deck', id, nome, desc, col.sel === id ? `<span class="eq on"><i class="rosa" aria-hidden="true"></i><b>${esc(t('arm.equipped'))}</b></span>` : `<span class="seu">&#10003; ${esc(t('arm.own'))}</span>`);
      if (why === 'nosale') {
        const have = velhas().length, texto = t('dk.lock.' + id, { n: ECO.CAOS_UNLOCK_BOSSES, have }).replace(/\s*\(\d+\/\d+\)\s*$/, '');
        return linha('deck', id, nome, desc, `<i class="cadeado" aria-hidden="true"></i>${id === 'caos' ? `<span class="pilula">${have}/${ECO.CAOS_UNLOCK_BOSSES}</span>` : ''}<small>${esc(texto)}</small>`);
      }
      return linha('deck', id, nome, desc, preco(n, { a: 'deck', id }, 'arm.buy', '', !!why, why ? motivo(why, n - banco()) : '', why === 'coins'));
    }).join('');
  }
  function ourives() {
    const col = colecao(), dia = utcDay(), hoje = boughtToday(col, dia), fim = hoje >= ECO.OURIVES_DAILY;
    const ofertas = stock(dia).map((id, i) => {
      const why = canBuyCard(col, id, banco(), dia), p = price(col, id);
      return linha('card', id, t('card.' + id), rico(semNome(t('hint.' + id))), preco(p, { a: 'carta', id, i }, 'arm.buy', '', !!why, why ? motivo(why, p - banco()) : '', why === 'coins'), id + i);
    }).join('');
    const fusoes = [...Object.keys(ECO.FUSE), 'pedra'].map(id => {
      const desc = esc(id === 'pedra' ? t('arm.fuse.no') : t('arm.fuse.have', { have: freeCount(col, id), n: ECO.FUSE_N }));
      return linha('card', ECO.FUSE[id] ?? id, t('card.' + id), desc, id === 'pedra' ? '' : placa(t('arm.fuse'), '', { a: 'fundir', id }, !!canFuse(col, id)), 'f' + id);
    }).join('');
    return `<div class="bloco">${esc(t('arm.g.intro'))}<small>${esc(t('arm.g.today', { n: hoje, max: ECO.OURIVES_DAILY }) + (fim ? '. ' + t('arm.g.sold') : ''))}</small></div>${ofertas}<h2>${esc(t('arm.fuse.h', { n: ECO.FUSE_N }))}</h2>${fusoes}`;
  }
  function tipografo() {
    const col = colecao(), own = col.backs.own, eq = col.backs.eq;
    const ids = [...Object.keys(ECO.BACK_PRICE), ...own.filter(b => Object.hasOwn(EXCL, b))];
    const linhas = ids.map(id => {
      const nome = t('arm.t.' + id), desc = EXCL[id] ? esc(t('arm.t.excl')) : '';
      if (own.includes(id)) return linha('back', id, nome, desc, eq === id ? equipado({ a: 'verso', id }, nome + ': ' + t('arm.equipped')) : botaoPerg(t('arm.equip'), 'ic-play', { a: 'verso', id }));
      const p = ECO.BACK_PRICE[id], sem = banco() < p;
      return linha('back', id, nome, desc, preco(p, { a: 'verso-compra', id }, 'arm.buy', '', sem, sem ? falta(p - banco()) : '', true));
    }).join('');
    // o campo de prêmio da Dona Risca: uma linha a mais, com o mesmo botão dos versos
    const nome = t('arm.field.name'), campo = !col.ach.includes('risca') ? `<i class="cadeado" aria-hidden="true"></i><small>${esc(t('arm.field.lock'))}</small>`
      : col.campo ? equipado({ a: 'campo', id: 'risca' }, nome + ': ' + t('arm.equipped')) : botaoPerg(t('arm.equip'), 'ic-play', { a: 'campo', id: 'risca' });
    return `<div class="bloco">${esc(t('arm.t.intro'))}${eq ? `<small>${esc(t('arm.t.noequip'))}</small>` : ''}</div>${linhas}${linha('field', 'risca', nome, esc(t('arm.field.ds')), campo)}`;
  }
  function brecho() {
    const col = colecao(), ids = Object.keys(col.cards).filter(id => col.cards[id] > 0);
    return `<div class="bloco">${esc(t('arm.b.intro', { pct: Math.round(ECO.BRECHO_PCT * 100) }))}</div>`
      + (ids.map(id => {
        const livres = freeCount(col, id), uso = inUse(col, id);
        return linha('card', id, t('card.' + id), esc(t('arm.b.free', { free: livres, n: col.cards[id] })), preco(sellPrice(id), { a: 'vender', id }, 'arm.sell', '+', !livres), id, uso ? `<small>${esc(uso + ' ' + t('arm.inuse'))}</small>` : '');
      }).join('') || `<div class="bloco">${esc(t('arm.b.none'))}</div>`);
  }
  const corpo = { deck: baralheiro, gold: ourives, type: tipografo, thrift: brecho };

  const html = () => quadro({
    cls: 'balcao armazem', titulo: t('arm.title'), saldo: banco(),
    bq: true,
    topo: `<nav class="abas" aria-label="${esc(t('arm.tabs'))}">${ABAS.map(a => abaBt(a, t('arm.tab.' + a), a === aba)).join('')}</nav>`, corpo: corpo[aba](),
    pe: cf ? ficha() : aba === 'deck' ? botaoPerg(t('arm.mesa'), 'ic-play', { a: 'mesa' }) : '', // o botão fica no pé da folha, fora da lista que rola
  });
  // a ficha cobre a lista: o produto grande, o que ele faz e, na compra, a pergunta
  function ficha() {
    const { de, id, a, texto } = cf, nome = nomeDe(de, id);
    const faz = de === 'field' ? t('arm.field.ds') : de === 'deck' ? limpa(semNome(t(`deck.${id}.rule`))) : de === 'card' ? limpa(semNome(t('hint.' + id))) : t('arm.t.intro');
    const arte = de === 'field' ? MINI.field() : de === 'deck' ? leque(id) : de === 'card' ? especial(id) : verso(id);
    return `<div class="ficha" role="dialog" aria-modal="true" aria-label="${esc(nome)}"><div class="palco p-${de}">${arte}</div><h2>${esc(nome)}</h2><p>${esc(faz)}</p>${a ? `<p><b>${esc(texto)}</b></p>` : ''}<div class="duas">${a ? placa(t('cf.yes'), '', { a: 'sim' }) : ''}${botaoPerg(t(a ? 'cf.no' : 'back'), 'ic-voltar', { a: 'nao' })}</div></div>`;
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
      case 'voltar': return modo ? ir('baralhos', { modo, lad }) : ir('menu');
      case 'mesa': return ir('mesa', { deck: colecao().sel, volta: 'armazem', modo, lad });
      case 'ver': return abrir({ de: d.de, id: d.id, k: d.k });
      case 'deck': return pede(d, 'deck', t('arm.cf.deck', { name: nomeDe('deck', d.id), n: ECO.DECK_PRICE[d.id] }));
      case 'carta': return pede(d, 'card', t('arm.cf.card', { name: nomeDe('card', d.id), n: price(colecao(), d.id) }));
      case 'fundir': return pede(d, 'card', t('arm.cf.fuse', { n: ECO.FUSE_N, name: nomeDe('card', d.id), to: nomeDe('card', ECO.FUSE[d.id]) }), ECO.FUSE[d.id]);
      case 'vender': return pede(d, 'card', t('arm.cf.sell', { name: nomeDe('card', d.id), n: sellPrice(d.id) }));
      case 'verso-compra': return pede(d, 'back', t('arm.cf.back', { name: nomeDe('back', d.id), n: ECO.BACK_PRICE[d.id] }));
      case 'sim': { const c = cf; fechar(); return executa(c); }
      case 'nao': return fechar();
      case 'verso': guardarColecao(equipBack(colecao(), d.id)); return;
      case 'campo': guardarColecao(equipField(colecao())); return;
    }
    return false;
  }).soltar;
}
