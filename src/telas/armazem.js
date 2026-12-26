// Armazém: um folheto na parede com os quatro vendedores em abas, a grade de produtos e o folheto do escolhido (onde se compra, com pergunta).
// O Tipógrafo tem abas próprias (versos e campos), e os versos vêm em páginas, sem rolar.
// As regras estão em meta/armazem.js; aqui só se chama e se desenha.
import { ECO } from '../content/economy.js';
import { DECK_IDS } from '../content/decks.js';
import { EXCL } from '../content/conquistas.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { saldoT } from '../pecas/quadro.js';
import { aba as abaBt, botaoTinta } from '../pecas/ui.js';
import { verso, especial, todasDe } from '../pecas/amostra.js';
import { quadroPerto } from '../pecas/quadros.js';
import { moeda, faltam, motivo, par, produto, painel } from '../pecas/loja.js';
import { banco, guardarBanco, colecao, guardarColecao, numeros, guardarNumeros, travaFe, velhas } from '../meta/perfil.js';
import * as NUM from '../meta/numeros.js';
import * as CON from '../meta/conquistas.js';
import { canBuyDeck, buyDeck, stock, utcDay, price, boughtToday, canBuyCard, buyCard, canFuse, fuse, sellPrice, sell, buyBack, equipBack, buyField, equipField } from '../meta/armazem.js';
import { ownsDeck, freeCount, inUse, temCampo } from '../meta/colecao.js';
import { dizer, folhaParede, ligarParede, semNome, verDePerto } from './base.js';
import { snd } from '../som/efeitos.js';
import { deslizar, pontos } from './deslizar.js';

const ABAS = ['deck', 'gold', 'type', 'thrift'];
// o mesmo corte de --col: 4 em loja.css: com espaço para os nomes, 4 colunas; nos outros formatos, 3 (sempre 2 fileiras)
const larga = matchMedia('(min-width: 1240px) and (min-height: 690px) and (min-aspect-ratio: 5/4)');
const efeito = id => rico(semNome(t('hint.' + id)));
const campoArte = id => `<span class="mini-campo c-${esc(id)}" aria-hidden="true"></span>`;
const nomeDe = (de, id) => t((de === 'deck' ? 'dk.name.' : de === 'card' ? 'card.' : 'arm.t.') + id);
const nomeCampo = id => t(id === 'risca' ? 'arm.field.name' : 'arm.f.' + id);
const seu = () => `✓ ${esc(t('arm.own'))}`;

// `modo` e `lad` só chegam de quem veio da Escolha do baralho: é para lá que o voltar leva
export function montar(el, { aba = 'deck', modo, lad } = {}, ir) {
  if (!ABAS.includes(aba)) aba = 'deck';
  const sel = {}; // produto escolhido em cada aba (no Tipógrafo, em cada uma das duas)
  let campos = false, pag = null; // aba do Tipógrafo e página dos versos (null: a do escolhido)
  const chave = () => (aba === 'type' && campos ? 'campo' : aba);
  let cf = null; // pergunta aberta no folheto: { a, id, texto }
  const gasta = n => { guardarBanco(banco() - n); guardarNumeros(NUM.coin(numeros(), 'armOut', n)); };
  const ganha = n => { guardarBanco(banco() + n); guardarNumeros(NUM.coin(numeros(), 'armIn', n)); };
  const feito = (som = 'buy') => { snd(som); dizer(t('arm.done', { n: banco() })); };
  const comprar = (a, id, n) => (banco() < n ? faltam(n - banco(), n) : botaoTinta(t('arm.buy', { n }), { a, id }));
  const equipar = (a, id, on) => botaoTinta(t(on ? 'arm.equipped' : 'arm.equip'), { a, id }, on).replace('<button ', `<button aria-pressed="${on}" `);

  // cada aba devolve { lista, itens }: item = produto da grade + o que o folheto mostra dele
  const grade = (itens, escolhido) => `<div class="gr">${itens.map(p => produto({ ...p, sel: p.k === escolhido.k })).join('')}</div>`;
  const escolha = itens => itens.find(p => p.k === sel[chave()]) ?? itens.find(p => p.util) ?? itens[0];
  const intro = k => `<p class="descr">${esc(t(k, { pct: Math.round(ECO.BRECHO_PCT * 100) }))}</p>`;
  const atalho = () => `<button class="atalho" type="button" data-a="mesa" data-k="mesa">${esc(t('arm.mesa'))}</button>`;
  const subAbas = () => `<nav class="tp-abas" aria-label="${esc(t('arm.tp.tabs'))}">${[false, true].map(c => `<button type="button" data-sub="${c ? 'campos' : 'versos'}" data-k="sub-${c ? 'campos' : 'versos'}" aria-pressed="${c === campos}">${esc(t(c ? 'arm.tp.fields' : 'arm.tp.backs'))}</button>`).join('')}</nav>`;
  const seta = (lado, aria) => `<button class="seta ${lado}" type="button" data-a="${lado}" data-k="${lado}" aria-label="${esc(aria)}"></button>`;
  const porPagina = () => (larga.matches ? 8 : campos ? 4 : 6);
  const paginas = (itens, s) => {
    const n = porPagina(), max = Math.ceil(itens.length / n);
    pag = Math.min(pag ?? Math.floor(itens.findIndex(p => p.k === s.k) / n), max - 1);
    return grade(itens.slice(pag * n, (pag + 1) * n), s) + (max > 1 ? `<div class="pg">${seta('ant', t('arm.pg.ant'))}${pontos('', max, pag, t('arm.pg.nde', { n: pag + 1, max }))}${seta('prox', t('arm.pg.prox'))}</div>` : '');
  };
  const passo = d => {
    const max = Math.ceil(corpo.type().itens.length / porPagina());
    pag = (pag + d + max) % max;
    dizer(t('arm.pg.nde', { n: pag + 1, max }));
  };

  function baralheiro() {
    const col = colecao();
    const itens = DECK_IDS.map(id => {
      const why = canBuyDeck(col, id, banco(), velhas().length), n = ECO.DECK_PRICE[id], dono = ownsDeck(col, id), fora = !dono && why !== '' && why !== 'coins';
      const p = { k: 'p-' + id, id, nome: nomeDe('deck', id), arte: par(id), fora, perto: { id, aria: t('vp.baralho', { name: nomeDe('deck', id) }) }, util: !dono && !fora, txt: rico(semNome(t(`deck.${id}.rule`))) };
      if (dono) { const e = col.sel === id ? esc(t('arm.using')) : seu(); return { ...p, estado: e, acao: `<p class="motivo">${e}</p>` }; }
      if (!fora) return { ...p, estado: moeda(n), acao: comprar('deck', id, n) };
      const have = velhas().length, trava = t(id === 'fe' ? travaFe() : 'dk.lock.' + id, { n: ECO.CAOS_UNLOCK_BOSSES, have }).replace(/\s*\(\d+\/\d+\)\s*$/, '');
      const conta = id === 'caos' ? ` <span class="pilula">${have}/${ECO.CAOS_UNLOCK_BOSSES}</span>` : '';
      return { ...p, estado: esc(trava) + conta, acao: motivo(trava) };
    });
    return { itens, lista: s => intro('arm.d.intro') + grade(itens, s) };
  }
  function ourives() {
    const col = colecao(), dia = utcDay(), hoje = boughtToday(col, dia);
    const ofertas = stock(dia).map((id, i) => {
      const why = canBuyCard(col, id, banco(), dia), n = price(col, id);
      return {
        k: 'o-' + id + i, id, nome: t('card.' + id), arte: especial(id), util: true, estado: moeda(n), txt: `${efeito(id)} ${esc(t('arm.g.sobe'))}`,
        acao: why === 'limit' ? motivo(t('arm.g.sold')) : comprar('carta', id, n),
      };
    });
    const fusoes = Object.entries(ECO.FUSE).map(([id, to]) => {
      const tem = freeCount(col, id);
      return {
        k: 'f-' + id, id: to, nome: t('card.' + to), arte: especial(to), estado: esc(t('arm.fuse.have', { have: tem, n: ECO.FUSE_N })),
        txt: `${esc(t('arm.fuse.ds', { n: ECO.FUSE_N, name: t('card.' + id), to: t('card.' + to) }))} ${efeito(to)}`,
        acao: canFuse(col, id) ? motivo(t('arm.fuse.falta', { n: ECO.FUSE_N - tem, name: t('card.' + id) })) : botaoTinta(t('arm.fuse'), { a: 'fundir', id }),
      };
    });
    const itens = [...ofertas, ...fusoes];
    return {
      itens,
      lista: s => `<h3 class="sec">${esc(t('arm.g.h'))} <small>${esc(t('arm.g.today', { n: hoje, max: ECO.OURIVES_DAILY }))}</small></h3>${grade(ofertas, s)}`
        + `<h3 class="sec">${esc(t('arm.fuse.h', { n: ECO.FUSE_N }))}</h3>${grade(fusoes, s)}`,
    };
  }
  function tipografo() {
    const col = colecao(), own = col.backs.own, eq = col.backs.eq;
    const itens = [...Object.keys(ECO.BACK_PRICE), ...own.filter(b => !Object.hasOwn(ECO.BACK_PRICE, b))].map(id => {
      const dono = own.includes(id), n = ECO.BACK_PRICE[id];
      return {
        k: 'b-' + id, id, nome: nomeDe('back', id), arte: verso(id), perto: { id, aria: t('vp.verso', { name: nomeDe('back', id) }) }, util: eq !== id,
        estado: eq === id ? esc(t('arm.using')) : dono ? seu() : moeda(n),
        txt: esc(t(EXCL[id] ? 'arm.t.excl' : 'arm.t.ds')) + (eq === id ? ` ${esc(t('arm.t.noequip'))}` : ''),
        acao: dono ? equipar('verso', id, eq === id) : comprar('verso-compra', id, n),
      };
    });
    if (!campos) return { itens, lista: s => paginas(itens, s) };
    // os campos à venda e, por último, o presente do Pitaco e o prêmio da Dona Risca, com os mesmos botões dos versos
    const lista = [...Object.keys(ECO.FIELD_PRICE), 'fe', 'risca'].map(id => {
      const dono = temCampo(col, id), on = col.campo === id, n = ECO.FIELD_PRICE[id], tranca = !dono && !n, falta = t(id === 'fe' ? travaFe() : 'arm.field.lock');
      return {
        k: 'c-' + id, id, nome: nomeCampo(id), arte: campoArte(id), fora: tranca, util: !on && !tranca, txt: esc(t('arm.field.ds')),
        estado: tranca ? esc(falta) : on ? esc(t('arm.using')) : dono ? seu() : moeda(n),
        acao: tranca ? motivo(falta) : dono ? equipar('campo', id, on) : comprar('campo-compra', id, n),
      };
    });
    return { itens: lista, lista: s => paginas(lista, s) };
  }
  function brecho() {
    const col = colecao();
    const itens = Object.keys(col.cards).filter(id => col.cards[id] > 0).map(id => {
      const livres = freeCount(col, id), uso = inUse(col, id);
      return {
        k: 'v-' + id, id, nome: t('card.' + id), arte: especial(id), util: livres > 0, estado: esc(t('arm.b.free', { free: livres, n: col.cards[id] })),
        txt: efeito(id) + (uso ? ` <em>${esc(uso + ' ' + t('arm.inuse'))}</em>` : ''),
        acao: livres ? botaoTinta(t('arm.sell', { n: sellPrice(id) }), { a: 'vender', id }) : motivo(t('arm.why.free')),
      };
    });
    return { itens, lista: s => intro('arm.b.intro') + (itens.length ? grade(itens, s) : `<p class="descr">${esc(t('arm.b.none'))}</p>`) };
  }
  const corpo = { deck: baralheiro, gold: ourives, type: tipografo, thrift: brecho };

  // a pergunta toma o lugar do botão, dentro do folheto; o nome já está logo acima, e vai só no nome acessível
  const pergunta = nome => `<div class="cf" role="alertdialog" aria-label="${esc(`${nome}: ${cf.texto}`)}"><p>${esc(cf.texto)}</p><div>${botaoTinta(t('cf.yes'), { a: 'sim' })}${botaoTinta(t('cf.no'), { a: 'nao' }, true)}</div></div>`;
  const html = () => {
    const { itens, lista } = corpo[aba](), s = escolha(itens) ?? {};
    sel[chave()] = s.k;
    const folheto = s.k ? painel({ arte: s.arte, nome: s.nome, txt: s.txt, acao: cf ? pergunta(s.nome) : s.acao, perto: s.perto }) : painel({ nome: t('arm.b.none') });
    return folhaParede(t('arm.title'), ` mz loja armazem${t('arm.title').length > 8 ? ' longo' : ''}`,
      `<nav class="abas4" aria-label="${esc(t('arm.tabs'))}">${ABAS.map(a => abaBt(a, t('arm.tab.' + a), a === aba)).join('')}</nav>`
      + `<h2 class="aba-tit">${esc(t('arm.tab.' + aba))}</h2>`
      + `<div class="lista${aba === 'type' ? ` versos${campos ? ' campos' : ''}` : ''}" data-rola>${lista(s)}</div><div class="lado">${aba === 'type' ? subAbas() : ''}${folheto}${aba === 'type' ? '' : atalho()}</div>`, saldoT(banco(), t('arm.bank', { n: banco() })));
  };

  // depois de redesenhar, o foco vai para o botão que não compra, ou volta ao que abriu a pergunta (ou ao produto, se o botão sumiu)
  const focar = (...ks) => queueMicrotask(() => ks.map(k => el.querySelector(`[data-k="${CSS.escape(k)}"]`)).find(Boolean)?.focus({ preventScroll: true }));
  const pede = (d, texto) => { cf = { a: d.a, id: d.id, texto }; focar('nao'); };
  const fechar = () => { const { a, id } = cf; cf = null; focar(`${a}-${id}`, sel[chave()]); };

  const falhou = (why, n) => { snd('bad'); dizer(why === 'coins' ? t('falta.tostoes', { n }) : t('arm.why.' + why)); };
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
    } else if (a === 'carta') {
      const r = buyCard(col, id, banco(), utcDay());
      if (r.why) return falhou(r.why, price(col, id) - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else if (a === 'verso-compra') {
      const r = buyBack(col, id, banco());
      if (r.why) return falhou(r.why, ECO.BACK_PRICE[id] - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else if (a === 'campo-compra') {
      const r = buyField(col, id, banco());
      if (r.why) return falhou(r.why, ECO.FIELD_PRICE[id] - banco());
      guardarColecao(r.st); gasta(r.cost);
    } else {
      const r = sell(col, id);
      if (r.why) return falhou(r.why);
      guardarColecao(r.st); ganha(r.gain);
    }
    feito(a === 'vender' ? 'coin' : 'buy');
  }

  let vista = aba; // aba do desenho anterior: ao trocar, a lista volta ao começo
  const L = ligarParede(el, html, d => {
    if (d.aba) { aba = d.aba; cf = null; pag = null; return; }
    if (d.sub) { campos = d.sub === 'campos'; cf = null; return; }
    switch (d.a) {
      case 'ant': case 'prox': return passo(d.a === 'ant' ? -1 : 1);
      case 'voltar': return modo ? ir('baralhos', { modo, lad }) : ir('menu');
      case 'mesa': return ir('mesa', { deck: colecao().sel, volta: 'armazem', modo, lad });
      case 'ver': sel[chave()] = d.k; cf = null; return;
      case 'perto': verDePerto(quadroPerto(aba === 'deck' ? { id: d.id, nome: nomeDe('deck', d.id), cartas: todasDe(d.id) } : { id: d.id, nome: nomeDe('back', d.id) })); return false;
      case 'deck': return pede(d, t('arm.cf.buy', { n: ECO.DECK_PRICE[d.id] }));
      case 'carta': return pede(d, t('arm.cf.buy', { n: price(colecao(), d.id) }));
      case 'fundir': return pede(d, t('arm.cf.fuse', { n: ECO.FUSE_N, name: nomeDe('card', d.id) }));
      case 'vender': return pede(d, t('arm.cf.sell', { n: sellPrice(d.id) }));
      case 'verso-compra': return pede(d, t('arm.cf.buy', { n: ECO.BACK_PRICE[d.id] }));
      case 'campo-compra': return pede(d, t('arm.cf.buy', { n: ECO.FIELD_PRICE[d.id] }));
      case 'sim': { const c = cf; fechar(); return executa(c); }
      case 'nao': return fechar();
      case 'verso': guardarColecao(equipBack(colecao(), d.id)); return;
      case 'campo': guardarColecao(equipField(colecao(), d.id)); return;
    }
    return false;
  }, x => {
    if (vista !== aba) x.querySelector('.lista').scrollTop = 0;
    vista = aba;
    const g = x.querySelector('.lista.versos:has(.pg) .gr');
    if (g) deslizar(g, n => { passo(n); L.desenhar(); });
  });
  const tecla = e => { if (e.key === 'Escape' && cf && !e.target.closest?.('dialog')) { fechar(); L.desenhar(); } }; // o Esc da janela do Ver de perto é só dela
  addEventListener('keydown', tecla);
  larga.addEventListener('change', L.desenhar); // a página muda de tamanho
  return () => { removeEventListener('keydown', tecla); larga.removeEventListener('change', L.desenhar); L.soltar(); };
}
