// Mascate: a gralha com a caixinha aberta. Nenhuma regra aqui: cada rodada tem 1 compra (rerrolar também trava depois dela), e `next` abre a próxima rodada ou a próxima fase.
// Compra e venda pedem 2 toques no mesmo botão (pend); qualquer outro toque cancela.
import { apply, sellValue } from '../engine/index.js';
import { modById, FINISHES } from '../content/mods.js';
import { MAX_MODS, MOLDES, REROLL_BASE } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { oferta, nomeOferta } from '../pecas/oferta.js';
import { saldoT } from '../pecas/quadro.js';
import { botaoQ } from '../pecas/ui.js';
import { tampinha } from '../pecas/tampinha.js';
import { gralha } from '../pecas/mesa.js';
import { guardarPartida, ver } from '../meta/perfil.js';
import { criarPausa, ondeVai } from './base.js';
import { falar, snd } from '../som/efeitos.js';

// run: a partida em curso, na fase 'shop'
export function montar(el, { run }, ir) {
  let sel = null, dita = '', pend = null; // pend: 'o2' (compra da oferta 2) ou 'v' (venda), esperando o 2º toque
  const cheio = () => run.mods.length >= MAX_MODS;
  const pergunta = () => {
    if (pend === 'v') return t('ms.pergunta.v', { name: modById(run.mods[sel].id).name, p: sellValue(run, run.mods[sel]) });
    const o = run.offer[+pend.slice(1)];
    return t('ms.pergunta', { name: nomeOferta(o), p: o.price });
  };
  const comprou = () => { const o = run.offer.find(q => q.ok); return o?.molde ? t('ms.comprou.molde', { name: nomeOferta(o), lv: run.lv[o.molde] }) : t('ms.comprou'); }; // Molde sobe nível e não entra na bandeja: a fala diz isso
  const fala = () => (pend ? pergunta() : (run.bought ? comprou() : cheio() ? t('shop.fullw', { n: run.mods.length, max: MAX_MODS }) : t('ms.regra'))
    + (run.rounds > 1 ? ' ' + t('ms.mais', { n: run.rounds - 1 }) : ''));
  el.innerHTML = '<div class="raiz"><div class="raiz"></div><dialog class="ui-folha" aria-labelledby="t-pausa"></dialog><dialog class="ui-folha" aria-labelledby="t-regras"></dialog></div>'; // a tela se refaz sozinha; os quadros ficam de fora dela
  const [host, dlg, dlgR] = el.firstChild.children;
  const P = criarPausa({
    dlg, dlgR, run, ir,
    info: () => ({ fase: t('shop.title'), ctx: t(`deck.${run.deckId}.name`), mapa: false }),
    aoFechar: () => el.querySelector('[data-k="pausa"]')?.focus(),
  });
  const say = s => { document.getElementById('aviso').textContent = s; };

  function minha() { // a Trapaça escolhida: o que faz e por quanto vende
    const m = run.mods[sel];
    if (!m) return `<p>${esc(t(run.mods.length ? 'ms.toque' : 'ms.vazio'))}</p>`;
    const d = modById(m.id), fin = m.fin && m.fin !== 'base' ? ` ✦ ${FINISHES[m.fin].name}: ${FINISHES[m.fin].desc}` : '', fixa = m.id === 'big'; // o 4×4 não se vende
    const aria = pend === 'v' ? `${d.name}. ${pergunta()}` : t('shop.sell.aria', { name: d.name });
    return `<p><b>${esc(d.name)}</b>: ${esc(d.desc + fin)}</p>`
      + (fixa ? `<small>${esc(t('ms.fixa'))}</small>` : `<button class="bt${pend === 'v' ? ' conf' : ''}" type="button" data-cabe data-a="vender" data-k="vender" aria-label="${esc(aria)}">${esc(pend === 'v' ? t('ms.cf') : `+T$${sellValue(run, m)}`)}</button>`);
  }
  function desenhar(tocado) { // tocado: botão que acabou de ser tocado (no celular o toque nem sempre dá foco)
    const k = tocado ?? (el.contains(document.activeElement) ? document.activeElement.dataset.k : null), rolou = el.querySelector('.ms-corpo')?.scrollTop, rolouO = el.querySelector('.ofertas')?.scrollTop; // em pé, só a estante rola
    const custo = REROLL_BASE + run.rerolls, semRer = run.bought || run.coins < custo;
    const motivo = run.bought ? t('ms.rer.feita') : run.coins < custo ? t('shop.need', { p: custo - run.coins }) : ''; // por que o rerrolar está apagado: escrito no botão
    if (!run.dev) ver('mod', run.offer.flatMap(o => o.id || []));
    host.innerHTML = `<section class="tela balcao feira mascate"><header>${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn ms-menu', a: 'pausa' })}<h1 data-cabe>${esc(t('shop.title'))}</h1>${saldoT(run.coins, t('shop.wallet', { n: run.coins }))}</header>`
      + gralha(fala(), 'loja')
      + `<div class="ms-corpo corpo"><div class="ofertas">${run.offer.map((o, i) => oferta(o, i, run, pend === 'o' + i)).join('')}</div>`
      + `<div class="ms-baixo"><div class="ms-suas"><h2>${esc(t('shop.owned', { n: run.mods.length, max: MAX_MODS }))}</h2>`
      + `<div class="tamps">${Array.from({ length: MAX_MODS }, (_, i) => tampinha(run.mods[i], i, i === sel)).join('')}</div>`
      + `<p class="moldes" aria-label="${esc(t('shop.moldes.aria'))}"><b>${esc(t('shop.moldes'))}</b> ${MOLDES.map(m => `<span>${esc(t('molde.' + m) + t('shape.lv', { lv: run.lv[m] }))}</span>`).join(' ')}</p></div>`
      + `<div class="minha">${minha()}</div></div></div>`
      + `<footer><button class="bt tabuleta" type="button" data-a="rer" data-k="rer" aria-disabled="${!!semRer}" aria-label="${esc([t('shop.reroll', { p: custo }), motivo].filter(Boolean).join('. '))}"><span class="ms-r1" data-cabe>${esc(t('shop.reroll', { p: custo }))}</span>${motivo ? `<small class="ms-r2" data-cabe>${esc(motivo)}</small>` : ''}</button>`
      + `<button class="bt seguir letreiro" type="button" data-cabe data-a="seguir" data-k="seguir"${run.rounds > 1 ? '' : ` aria-label="${esc(t('shop.next.aria', { n: run.blind + 2 }))}"`}>${esc(t(run.rounds > 1 ? 'ms.proxima' : 'shop.next'))}</button></footer></section>`;
    if (rolou != null) el.querySelector('.ms-corpo').scrollTop = rolou;
    if (rolouO) el.querySelector('.ofertas').scrollTop = rolouO;
    if (k) (el.querySelector(`[data-k="${k}"]`) ?? el.querySelector('.seguir')).focus();
  }
  const refazer = k => { desenhar(k); say(fala()); if (fala() !== dita) falar(dita = fala(), 0.25); };

  const ACOES = {
    vender: () => apply(run, { t: 'sell', m: sel }) && ((sel = null), true),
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
    if (d.a === 'pausa') { snd('sel'); if (pend) { pend = null; desenhar('pausa'); } return P.abrir(); }
    const alvo = d.o != null ? 'o' + d.o : d.a === 'vender' ? 'v' : null, antes = pend;
    pend = null;
    if (alvo && alvo !== antes && b.getAttribute('aria-disabled') !== 'true') { // 1º toque: só pergunta
      pend = alvo;
      snd('sel');
      return refazer(d.k);
    }
    if (d.m != null) sel = sel === +d.m ? null : +d.m;
    else if (!(d.o != null ? apply(run, { t: 'buy', o: +d.o }) : ACOES[d.a]?.())) { // o motivo está escrito no botão
      snd('bad');
      return antes && refazer(d.k);
    }
    snd(d.o != null ? 'buy' : d.a === 'vender' ? 'coin' : 'sel');
    guardarPartida(run);
    if (run.phase !== 'shop') return ir(ondeVai(run), { run });
    refazer(d.k);
    if (d.a === 'seguir') el.querySelector('.ms-corpo').scrollTop = 0;
  };
  el.addEventListener('click', clique); // #tela continua entre as telas: precisa soltar ao sair

  desenhar();
  el.querySelector('.seguir').focus({ preventScroll: true });
  say(`${t('shop.title')}. ${fala()}`);
  falar(dita = fala(), 0.25);
  return () => el.removeEventListener('click', clique);
}
