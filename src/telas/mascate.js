// Mascate: a gralha de asas abertas com as ofertas penduradas e, na frente, o cavalete. Nenhuma regra aqui: cada rodada tem 1 compra (rerrolar também trava depois dela), e `next` abre a próxima rodada ou a próxima fase.
// Com uma Trapaça sua escolhida, tocar em outra sua troca as duas de lugar.
// O 1º toque (tampinha da asa, sua, ou o rerrolar) só escolhe e a lousa explica; a etiqueta grande do rodapé confirma a compra, a venda ou o rerrolar.
import { apply, sellValue } from '../engine/index.js';
import { modById, RARITY } from '../content/mods.js';
import { MAX_MODS, REROLL_BASE } from '../content/rules.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { comSimbolos } from '../pecas/simbolos.js';
import { oferta, nomeOferta, dadosOferta, acabamento } from '../pecas/oferta.js';
import { saldoT } from '../pecas/quadro.js';
import { botaoQ } from '../pecas/ui.js';
import { tampinha } from '../pecas/tampinha.js';
import { guardarPartida, ver } from '../meta/perfil.js';
import { comMov, criarPausa, seguirCaminho } from './base.js';
import { tempo } from './tempos.js';
import { falar, snd } from '../som/efeitos.js';

// run: a partida em curso, na fase 'shop'
export function montar(el, { run }, ir) {
  let sel = null, dita = '', trocou = ''; // sel: data-k do que está escolhido ('o2' = oferta 2, 'm0' = Trapaça sua, 'rer' = rerrolar); trocou: aviso da última troca de lugar, até o próximo toque
  const comprou = () => { const o = run.offer.find(q => q.ok); return o?.molde ? t('ms.comprou.molde', { name: nomeOferta(o), lv: run.lv[o.molde] }) : t('ms.comprou'); }; // Molde sobe nível e não entra na bandeja: o texto diz isso
  const dica = () => trocou || (run.bought ? comprou() : t('ms.toque'));
  const custoRer = () => REROLL_BASE + run.rerolls;
  // o que a lousa mostra do escolhido, e a ação da etiqueta (motivo = por que está apagada)
  function escolhida() {
    if (sel === 'rer') {
      const custo = custoRer(), falta = run.coins < custo;
      return {
        sem: !run.bought && falta,
        nome: t('ms.rer.t'), tipo: '', desc: run.bought ? t('ms.rer.feita') : t('ms.rer.d', { p: custo + 1 }), a: 'rerrolar',
        acao: run.bought ? t('shop.lock') : falta ? t('falta.tostoes', { n: custo - run.coins }) : t('shop.reroll', { p: custo }), motivo: run.bought || falta,
      };
    }
    if (sel?.[0] === 'o') {
      const o = run.offer[+sel.slice(1)], d = dadosOferta(o, run);
      return { ...d, a: 'comprar', sem: d.sem, acao: d.trava || t('shop.buy', { p: o.price }), motivo: d.trava };
    }
    const m = sel && run.mods[+sel.slice(1)];
    if (!m) return null;
    const d = modById(m.id), fixa = m.id === 'big', fin = acabamento(m.fin); // o 4×4 não se vende
    return { nome: d.name, tipo: RARITY[d.rarity].name, desc: d.desc, fin, ordem: run.mods.length > 1 ? t(fin ? 'ms.ordem.c' : 'ms.ordem') : '', a: 'vender', acao: fixa ? t('ms.fixa') : t('shop.sell', { p: sellValue(run, m) }), motivo: fixa };
  }
  const fala = () => { const e = escolhida(); return e ? [e.nome, e.tipo, e.desc, e.fin, e.ordem].filter(Boolean).join('. ') : dica(); };
  el.innerHTML = '<div class="raiz"><div class="raiz"></div><dialog class="folha-rua" aria-labelledby="t-pausa"></dialog><dialog class="folha-rua" aria-labelledby="t-regras"></dialog></div>'; // a tela se refaz sozinha; os quadros ficam de fora dela
  const [host, dlg, dlgR] = el.firstChild.children;
  const P = criarPausa({
    dlg, dlgR, run, ir,
    info: () => ({ fase: t('shop.title'), mapa: false }),
    aoFechar: () => el.querySelector('[data-k="pausa"]')?.focus(),
  });
  const say = s => { document.getElementById('aviso').textContent = s; };

  function quadro() {
    const e = escolhida();
    if (!e) return `<p class="ms-dica">${esc(dica())}</p>`;
    return `<b class="ms-nome" data-cabe>${esc(e.nome)}</b>${e.ordem ? `<span class="ms-tipo ms-ordem">${esc(e.ordem)}</span>` : e.tipo ? `<span class="ms-tipo">${esc(e.tipo)}</span>` : ''}`
      + `<p class="ms-desc">${comSimbolos(esc(e.desc))}${e.fin ? `<span class="ms-fin">${comSimbolos(esc(e.fin))}</span>` : ''}</p>`;
  }
  function desenhar(tocado) { // tocado: botão que acabou de ser tocado (no celular o toque nem sempre dá foco)
    const k = tocado ?? (el.contains(document.activeElement) ? document.activeElement.dataset.k : null);
    const e = escolhida(), custo = custoRer(), semRer = run.bought || run.coins < custo;
    const motivo = run.bought ? t('ms.rer.feita') : run.coins < custo ? t('falta.tostoes', { n: custo - run.coins }) : ''; // vai no nome do botão; na tela, a lousa diz
    const seguir = run.bought ? t(run.rounds > 1 ? 'ms.proxima' : 'shop.next') : t('ms.sem');
    if (!run.dev) ver('mod', run.offer.flatMap(o => o.id || []));
    host.innerHTML = `<section class="tela mascate"><span class="ms-fundo" aria-hidden="true"></span><span class="ms-chao" aria-hidden="true"></span><span class="ms-cav" aria-hidden="true"></span>`
      + `<header>${botaoQ({ icone: 'ic-menu', aria: t('aria.menu'), cls: 'mn ms-menu', a: 'pausa' })}<h1 data-cabe>${esc(t('shop.title'))}</h1>`
      + `<p class="ms-sub">${esc([t('ms.regra'), run.rounds > 1 ? t('ms.mais', { n: run.rounds - 1 }) : ''].filter(Boolean).join(' · '))}</p>${saldoT(run.coins, t('shop.wallet', { n: run.coins }))}</header>`
      + `<div class="ms-corpo"><div class="ofertas">${run.offer.map((o, i) => (o.ok ? '' : oferta(o, i, run, sel === 'o' + i))).join('')}</div>` // a comprada saiu da asa
      + `<button class="ms-rer${sel === 'rer' ? ' sel' : ''}${semRer ? ' fora' : ''}" type="button" data-a="rer" data-k="rer" aria-pressed="${sel === 'rer'}" aria-label="${esc([t('shop.reroll', { p: custo }), motivo].filter(Boolean).join('. '))}"><b${custo > 9 ? ' class="longo"' : ''} data-cabe>T$${esc(custo)}</b></button>`
      + `<div class="ms-quadro">${quadro()}</div><span class="ms-fio" aria-hidden="true"></span>`
      + `<h2>${esc(t('shop.owned', { n: run.mods.length, max: MAX_MODS }))}</h2>`
      + `<div class="tamps">${Array.from({ length: MAX_MODS }, (_, i) => tampinha(run.mods[i], i, sel === 'm' + i)).join('')}</div></div>`
      + `<footer>${e ? `<button class="ms-etq ms-acao${e.sem ? ' sem' : ''}" type="button" data-a="${e.a}" data-k="acao" aria-disabled="${!!e.motivo}"><span data-cabe>${esc(e.acao)}</span></button>` : ''}`
      + `<button class="ms-giz seguir" type="button" data-a="seguir" data-k="seguir"${run.rounds > 1 ? '' : ` aria-label="${esc(`${seguir}. ${t('shop.next.aria', { n: run.blind + 2 })}`)}"`}><span>${esc(seguir)}</span></button></footer></section>`;
    if (k) (el.querySelector(`[data-k="${k}"]`) ?? el.querySelector('.seguir')).focus();
  }
  const refazer = (k, voz = false) => { desenhar(k); const f = fala(); say(f); if (voz && f !== dita) falar(f, 0.25); dita = f; };

  // depois da compra: a tampinha vem da asa (de) até o lugar dela e uma moeda sai do saldo. O Molde não tem lugar: só a moeda
  function voar(de, molde) {
    const meio = r => [r.x + r.width / 2, r.y + r.height / 2], [x, y] = meio(de), op = { duration: tempo('compra'), easing: 'cubic-bezier(.5, 0, .3, 1)' };
    const nova = molde ? null : el.querySelector(`.tamps [data-m="${run.mods.length - 1}"]`);
    if (nova) { const r = nova.getBoundingClientRect(), [a, b] = meio(r); nova.animate({ transform: [`translate(${x - a}px, ${y - b}px) scale(${de.width / r.width})`, 'none'], zIndex: [9, 9] }, op); }
    const m = document.createElement('i');
    m.className = 'ms-moeda';
    m.setAttribute('aria-hidden', 'true');
    el.querySelector('.saldo').append(m);
    const [a, b] = meio(m.getBoundingClientRect());
    m.animate({ transform: ['none', `translate(${x - a}px, ${y - b}px) scale(.7)`], opacity: [1, 1, 0] }, op).onfinish = () => m.remove();
  }

  const ACOES = {
    comprar: () => apply(run, { t: 'buy', o: +sel.slice(1) }),
    vender: () => apply(run, { t: 'sell', m: +sel.slice(1) }),
    rerrolar: () => apply(run, { t: 'reroll' }),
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
    if (d.o != null || d.m != null || d.a === 'rer') { // escolher (tocar de novo solta): sem som
      trocou = '';
      if (d.m != null && sel?.[0] === 'm' && sel !== d.k) { // outra sua: trocam de lugar
        const a = +sel.slice(1), b = +d.m;
        apply(run, { t: 'order', a, b });
        guardarPartida(run);
        const [x, y] = [Math.min(a, b), Math.max(a, b)].map(i => modById(run.mods[i].id).name);
        trocou = t('ms.trocou', { a: x, b: y });
        sel = null;
      } else sel = sel === d.k ? null : d.k;
      return refazer(d.k);
    }
    const levou = d.a === 'comprar' && comMov() && el.querySelector('.oferta.sel'), de = levou && levou.querySelector('.tamp').getBoundingClientRect(); // antes de a tela se refazer
    if (!ACOES[d.a]?.()) return snd('bad'); // o motivo está escrito na etiqueta
    snd(d.a === 'comprar' ? 'buy' : d.a === 'vender' ? 'coin' : 'sel');
    sel = null;
    trocou = '';
    if (run.phase !== 'shop') return seguirCaminho(run, ir);
    guardarPartida(run);
    refazer(d.a === 'rerrolar' ? 'rer' : d.k, d.a !== 'rerrolar'); // depois de rerrolar o foco não pode cair no seguir: um Enter repetido sairia da loja
    if (de) voar(de, levou.matches('.molde'));
  };
  el.addEventListener('click', clique); // #tela continua entre as telas: precisa soltar ao sair

  desenhar();
  el.querySelector('.seguir').focus({ preventScroll: true });
  say(`${t('shop.title')}. ${fala()}`);
  falar(dita = fala(), 0.25);
  return () => el.removeEventListener('click', clique);
}
