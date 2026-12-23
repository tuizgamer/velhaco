// Mascate: a gralha de asas abertas com as ofertas penduradas e, na frente, o cavalete. Nenhuma regra aqui: cada rodada tem 1 compra (rerrolar também trava depois dela), e `next` abre a próxima rodada ou a próxima fase.
// Tocar numa tampinha (da asa ou sua) só escolhe; a tábua do cavalete compra ou vende.
import { apply, sellValue } from '../engine/index.js';
import { modById, RARITY } from '../content/mods.js';
import { MAX_MODS, REROLL_BASE } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { oferta, nomeOferta, dadosOferta, acabamento } from '../pecas/oferta.js';
import { saldoT } from '../pecas/quadro.js';
import { botaoQ } from '../pecas/ui.js';
import { tampinha } from '../pecas/tampinha.js';
import { guardarPartida, ver } from '../meta/perfil.js';
import { criarPausa, ondeVai } from './base.js';
import { falar, snd } from '../som/efeitos.js';

// run: a partida em curso, na fase 'shop'
export function montar(el, { run }, ir) {
  let sel = null, dita = ''; // sel: data-k da tampinha escolhida ('o2' = oferta 2, 'm0' = Trapaça sua)
  const comprou = () => { const o = run.offer.find(q => q.ok); return o?.molde ? t('ms.comprou.molde', { name: nomeOferta(o), lv: run.lv[o.molde] }) : t('ms.comprou'); }; // Molde sobe nível e não entra na bandeja: o texto diz isso
  const dica = () => (run.bought ? comprou() : t('ms.toque'));
  // o que o cavalete mostra: a tampinha escolhida e a ação da tábua (motivo = por que está apagada)
  function escolhida() {
    if (sel?.[0] === 'o') {
      const o = run.offer[+sel.slice(1)], d = dadosOferta(o, run);
      return { ...d, a: 'comprar', acao: d.trava || t('shop.buy', { p: o.price }), motivo: d.trava };
    }
    const m = sel && run.mods[+sel.slice(1)];
    if (!m) return null;
    const d = modById(m.id), fixa = m.id === 'big'; // o 4×4 não se vende
    return { nome: d.name, tipo: RARITY[d.rarity].name, desc: d.desc, fin: acabamento(m.fin), a: 'vender', acao: fixa ? t('ms.fixa') : t('shop.sell', { p: sellValue(run, m) }), motivo: fixa };
  }
  const fala = () => { const e = escolhida(); return e ? [e.nome, e.tipo, e.desc, e.fin].filter(Boolean).join('. ') : dica(); };
  el.innerHTML = '<div class="raiz"><div class="raiz"></div><dialog class="ui-folha" aria-labelledby="t-pausa"></dialog><dialog class="ui-folha" aria-labelledby="t-regras"></dialog></div>'; // a tela se refaz sozinha; os quadros ficam de fora dela
  const [host, dlg, dlgR] = el.firstChild.children;
  const P = criarPausa({
    dlg, dlgR, run, ir,
    info: () => ({ fase: t('shop.title'), ctx: t(`deck.${run.deckId}.name`), mapa: false }),
    aoFechar: () => el.querySelector('[data-k="pausa"]')?.focus(),
  });
  const say = s => { document.getElementById('aviso').textContent = s; };

  function quadro() {
    const e = escolhida();
    if (!e) return `<p class="ms-dica">${esc(dica())}</p>`;
    return `<b class="ms-nome${e.nome.length > 15 ? ' longo' : ''}" data-cabe>${esc(e.nome)}</b><span class="ms-tipo" data-cabe>${esc(e.tipo)}</span>`
      + `<p class="ms-desc">${esc(e.desc)}${e.fin ? `<span>${esc(e.fin)}</span>` : ''}</p>`
      + `<button class="ms-tabua ms-acao" type="button" data-a="${e.a}" data-k="acao" aria-disabled="${!!e.motivo}"><span data-cabe>${esc(e.acao)}</span></button>`;
  }
  function desenhar(tocado) { // tocado: botão que acabou de ser tocado (no celular o toque nem sempre dá foco)
    const k = tocado ?? (el.contains(document.activeElement) ? document.activeElement.dataset.k : null);
    const custo = REROLL_BASE + run.rerolls, semRer = run.bought || run.coins < custo;
    const motivo = run.bought ? t('ms.rer.feita') : run.coins < custo ? t('shop.need', { p: custo - run.coins }) : ''; // por que o rerrolar está apagado: escrito no botão
    if (!run.dev) ver('mod', run.offer.flatMap(o => o.id || []));
    host.innerHTML = `<section class="tela mascate"><span class="ms-fundo" aria-hidden="true"></span><span class="ms-chao" aria-hidden="true"></span><span class="ms-cav" aria-hidden="true"></span>`
      + `<header>${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn ms-menu', a: 'pausa' })}<h1 data-cabe>${esc(t('shop.title'))}</h1>`
      + `<p class="ms-sub">${esc([t('ms.regra'), run.rounds > 1 ? t('ms.mais', { n: run.rounds - 1 }) : ''].filter(Boolean).join(' · '))}</p>${saldoT(run.coins, t('shop.wallet', { n: run.coins }))}</header>`
      + `<div class="ms-corpo"><div class="ofertas">${run.offer.map((o, i) => (o.ok ? '' : oferta(o, i, run, sel === 'o' + i))).join('')}</div>` // a comprada saiu da asa
      + `<div class="ms-quadro">${quadro()}<span class="ms-folga"></span></div><span class="ms-fio" aria-hidden="true"></span>`
      + `<h2>${esc(t('shop.owned', { n: run.mods.length, max: MAX_MODS }))}</h2>`
      + `<div class="tamps">${Array.from({ length: MAX_MODS }, (_, i) => tampinha(run.mods[i], i, sel === 'm' + i)).join('')}</div></div>`
      + `<footer><button class="ms-tabua ms-rer" type="button" data-a="rer" data-k="rer" aria-disabled="${!!semRer}" aria-label="${esc([t('shop.reroll', { p: custo }), motivo].filter(Boolean).join('. '))}"><span data-cabe>${esc(t('shop.reroll', { p: custo }))}</span>${motivo ? `<small data-cabe>${esc(motivo)}</small>` : ''}</button>`
      + `<button class="ms-tabua seguir" type="button" data-a="seguir" data-k="seguir"${run.rounds > 1 ? '' : ` aria-label="${esc(t('shop.next.aria', { n: run.blind + 2 }))}"`}><span data-cabe>${esc(t(run.rounds > 1 ? 'ms.proxima' : 'shop.next'))}</span></button></footer></section>`;
    if (k) (el.querySelector(`[data-k="${k}"]`) ?? el.querySelector('.seguir')).focus();
  }
  const refazer = k => { desenhar(k); const f = fala(); say(f); if (f !== dita) falar(dita = f, 0.25); };

  const ACOES = {
    comprar: () => apply(run, { t: 'buy', o: +sel.slice(1) }),
    vender: () => apply(run, { t: 'sell', m: +sel.slice(1) }),
    rer: () => apply(run, { t: 'reroll' }),
    seguir: () => apply(run, { t: 'next' }),
  };
  const clique = e => {
    const b = e.target.closest('button'), d = b?.dataset;
    if (!d || !el.contains(b)) return; // idem base.js: o toque pode ser da tela anterior
    if (b.closest('dialog')) { // quadros de Pausa e Regras (os mesmos da partida)
      snd('sel');
      if (!P.agir(b) && d.a === 'menu') { guardarPartida(run); ir('menu', {}); } // Salvar e sair: a partida já está guardada a cada ação; aqui só garante
      return;
    }
    if (d.a === 'pausa') { snd('sel'); return P.abrir(); }
    if (d.o != null || d.m != null) { // escolher (tocar de novo solta)
      snd('sel');
      sel = sel === d.k ? null : d.k;
      return refazer(d.k);
    }
    if (!ACOES[d.a]?.()) return snd('bad'); // o motivo está escrito no botão
    snd(d.a === 'comprar' ? 'buy' : d.a === 'vender' ? 'coin' : 'sel');
    sel = null;
    guardarPartida(run);
    if (run.phase !== 'shop') return ir(ondeVai(run), { run });
    refazer(d.k);
  };
  el.addEventListener('click', clique); // #tela continua entre as telas: precisa soltar ao sair

  desenhar();
  el.querySelector('.seguir').focus({ preventScroll: true });
  say(`${t('shop.title')}. ${fala()}`);
  falar(dita = fala(), 0.25);
  return () => el.removeEventListener('click', clique);
}
