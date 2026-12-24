// Escolha do baralho, com a Ladeira e a Feira sem fim. Tocar num monte trancado mostra a prévia e como conseguir. params.modo: 'normal', 'infinita' ou o id de uma Velha (Desafio); params.lad: o degrau. A Mesa e o Armazém devolvem os dois ao voltar.
import { DECK_IDS } from '../content/decks.js';
import { ECO } from '../content/economy.js';
import { bossById } from '../content/bosses.js';
import { DEGREES, ladRules } from '../content/ladeira.js';
import { ownsDeck, pickDeck, ladOpen, ladMax } from '../meta/colecao.js';
import { colecao, guardarColecao, novaPartida, partidaSalva, velhas } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { capaBaralho, leque } from '../pecas/amostra.js';
import { botaoTinta, tampa, troca } from '../pecas/ui.js';
import { quadroConfirma } from '../pecas/quadros.js';
import { snd } from '../som/efeitos.js';
import { ligar, ondeVai } from './base.js';

const FILEIRA = 6; // folhetos por página (2 barbantes de 3); o seletor do computador só existe a partir da segunda
const cel = matchMedia('(max-aspect-ratio: 4/5)'); // em pé a roda dá a volta; deitado, as setas trocam de página e param nas pontas
const descr = id => t(`deck.${id}.rule`).replace(/^<b>[^<]*<\/b>:\s*/, '').replace(/<[^>]+>/g, '').replace(/^./u, c => c.toLocaleUpperCase()); // o dicionário traz "<b>Nome</b>: ..." e o nome já está no título da folha
export function montar(el, params, ir) {
  const desafio = bossById(params.modo) ? params.modo : null, antiga = partidaSalva(), salva = !!antiga;
  let modo = desafio || (params.modo === 'infinita' && ladOpen(colecao()) ? 'infinita' : 'normal'), lad = params.lad ?? 0, visto = colecao().sel, confirma = false, voltaFoco = false; // visto = baralho na folha; só vira o escolhido se for do jogador
  const tranca = id => (ownsDeck(colecao(), id) ? '' : id === 'caos' ? t('dk.lock.caos', { n: ECO.CAOS_UNLOCK_BOSSES, have: velhas().length }) : id === 'fauna' || id === 'espaco' ? t('dk.lock.' + id) : t('dk.lock.shop', { p: ECO.DECK_PRICE[id] }));
  const escolher = id => { visto = id; if (!tranca(id)) guardarColecao(pickDeck(colecao(), id)); };
  const passo = n => {
    const ix = DECK_IDS.indexOf(visto), total = DECK_IDS.length;
    const id = cel.matches ? DECK_IDS[(ix + n + total) % total] : DECK_IDS[(Math.floor(ix / FILEIRA) + n) * FILEIRA];
    if (id) escolher(id);
  };
  const comecar = () => { const run = novaPartida(modo, lad); ir(ondeVai(run), { run }); };

  function html() {
    const col = colecao(), fora = tranca(visto), max = fora ? 0 : ladMax(col, visto), ix = DECK_IDS.indexOf(visto), fil = Math.floor(ix / FILEIRA), nfil = Math.ceil(DECK_IDS.length / FILEIRA);
    lad = Math.min(lad, max);
    const nome = id => t('dk.name.' + id);
    const montes = DECK_IDS.slice(fil * FILEIRA, (fil + 1) * FILEIRA).map(id => {
      const f = tranca(id);
      return `<button class="monte" type="button" data-id="${id}" data-k="d-${id}" aria-pressed="${id === visto}" aria-label="${esc(t('dk.tile.aria', { name: nome(id), rule: descr(id) }) + (f ? ' ' + t('dk.tile.lock', { why: f }) : ''))}">${capaBaralho(id, !!tranca(id))}</button>`;
    }).join('');
    // celular em pé: o folheto visto no centro e os vizinhos cortados nas bordas (deslizar ou as setas trocam)
    const vizinho = (n, lado) => { const id = DECK_IDS[(ix + n + DECK_IDS.length) % DECK_IDS.length]; return `<button class="ped-i ${lado}" type="button" data-id="${id}" data-k="p-${id}" aria-label="${esc(nome(id))}">${capaBaralho(id, !!tranca(id))}</button>`; };
    const seta = (lado, aria, off) => `<button class="seta ${lado}" type="button" data-a="${lado}" data-k="${lado}" aria-label="${esc(aria)}"${off && !cel.matches ? ' aria-disabled="true"' : ''}></button>`;
    const pontos = (cls, n, on, aria) => `<span class="pontos ${cls}" role="img" aria-label="${esc(aria)}">${Array.from({ length: n }, (_, i) => `<i${i === on ? ' class="on"' : ''}></i>`).join('')}</span>`;
    const risco = '<i class="risco" aria-hidden="true"></i>', b = desafio && bossById(desafio);
    const mesa = () => {
      const n = col.decks[visto].slots.length;
      return `<button class="lin" type="button" data-a="mesa" data-k="mesa" aria-label="${esc(t('dk.build') + '. ' + t('dk.slots', { n, max: ECO.SLOTS }))}"><span>${esc(t('dk.build'))}</span><span class="dir">${n}/${ECO.SLOTS}<i class="vai" aria-hidden="true"></i></span></button>`;
    };
    const degraus = modo === 'normal' && max
      ? `<div><div class="lin"><span>${esc(t('lad.title'))}</span><div class="degraus" role="group" aria-label="${esc(t('lad.title'))}">${Array.from({ length: max + 1 }, (_, n) => `<button type="button" data-lad="${n}" data-k="l${n}" aria-pressed="${n === lad}" aria-label="${esc(t('lad.btn.aria', { n }))}"><b>${n}</b></button>`).join('')}</div></div>${lad ? `<ul>${ladRules(lad).map(i => `<li>${esc(t('lad.r.' + i, { p: DEGREES[i - 1].tgt }))}</li>`).join('')}</ul>` : ''}</div>` : '';
    const velha = b ? `<p class="velha"><b>${esc(b.icon + ' ' + b.name)}</b>: ${esc(b.rule)}</p>` : '';
    const feira = desafio ? velha
      : !ladOpen(col) ? `<div class="lin trancada"><span>${esc(t('m.inf'))}</span><small>${esc(t('inf.lock'))}</small></div>`
        : `<div>${troca({ icone: '', nome: t('m.inf'), on: modo === 'infinita', a: 'modo' })}${modo === 'infinita' ? `<p class="peq">${esc(t('dk.inf'))}</p>` : ''}</div>`;
    const linhas = fora
      ? `<p class="motivo"><b>${esc(fora)}</b></p>${ECO.DECK_PRICE[visto] ? botaoTinta(t('m.arm'), { a: 'armazem' }, true) : visto === 'caos' ? botaoTinta(t('m.boss'), { a: 'desafios' }, true) : ''}${velha}`
      : mesa() + degraus + feira;
    const jogar = botaoTinta(t('m.play'), { a: 'jogar' });
    return `<section class="tela parede baralhos">`
      + `<div class="topo">${tampa('voltar', { a: 'voltar' }, t('back'))}<h1 data-cabe>${esc(t('dk.title'))}</h1></div>`
      + '<i class="corda c1" aria-hidden="true"></i><i class="corda c2" aria-hidden="true"></i>'
      + `<div class="montes">${montes}</div>`
      + `<div class="palco-b" role="group" aria-label="${esc(t('dk.title'))}">${vizinho(-1, 'ped-a')}<div class="ped-i cur">${capaBaralho(visto, !!fora)}<i class="prende" aria-hidden="true"></i></div>${vizinho(1, 'ped-p')}</div>`
      + `<div class="nav${nfil > 1 ? '' : ' uma-fil'}">${seta('ant', t('dk.ant'), fil === 0)}${pontos('pt-cel', DECK_IDS.length, ix, t('dk.nde', { n: ix + 1, max: DECK_IDS.length }))}${pontos('pt-pc', nfil, fil, t('dk.fil', { n: fil + 1, max: nfil }))}${seta('prox', t('dk.prox'), fil === nfil - 1)}</div>`
      + '<div class="folha-b folha-pend"><i class="prende" aria-hidden="true"></i><i class="prende" aria-hidden="true"></i>'
      + `<div class="cima"><div class="previa-b">${leque(visto)}</div><h2>${esc(nome(visto))}</h2><p class="descr">${esc(descr(visto))}</p>${risco}</div>`
      + `<div class="meio"><div class="corpo">${linhas}</div><div class="rolo" aria-hidden="true"><b></b></div></div>`
      + `<div class="pe">${risco}${fora ? jogar.replace('<button', '<button aria-disabled="true"') : jogar}</div></div></section>`
      + (confirma ? quadroConfirma({ titulo: t('dk.conf.t'), texto: t('dk.conf.d', { n: antiga.blind + 1 }), nao: t('dk.conf.nao'), sim: t('dk.conf.sim') }) : '');
  }
  // arrastar para o lado troca de baralho (ou de página); o toque curto segue valendo para os folhetos
  function deslizar(p) {
    let x0 = null, dx = 0;
    const solta = () => { x0 = null; p.style.setProperty('--dx', '0px'); };
    p.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; });
    p.addEventListener('pointermove', e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8) { if (!p.hasPointerCapture(e.pointerId)) p.setPointerCapture(e.pointerId); p.style.setProperty('--dx', dx + 'px'); }
    });
    p.addEventListener('pointerup', () => { const v = dx; if (x0 === null) return; solta(); if (Math.abs(v) > 40) { snd('sel'); passo(v < 0 ? 1 : -1); L.desenhar(); } });
    p.addEventListener('pointercancel', solta);
  }
  // a barra de rolagem de tinta: só aparece quando o meio da folha não cabe; arrastar ou tocar nela também rola
  function rolar(meio) {
    const [c, r] = meio.children, sobra = () => c.scrollHeight - c.clientHeight;
    const pinta = () => r.style.setProperty('--y', c.scrollTop / (sobra() || 1));
    const mede = () => {
      meio.classList.remove('rola');
      meio.classList.toggle('rola', sobra() > 1);
      r.style.setProperty('--h', c.clientHeight / c.scrollHeight);
      pinta();
    };
    const puxa = e => { const q = r.getBoundingClientRect(), h = r.firstChild.offsetHeight; c.scrollTop = (e.clientY - q.top - h / 2) / (q.height - h) * sobra(); };
    r.addEventListener('pointerdown', e => { r.setPointerCapture(e.pointerId); puxa(e); });
    r.addEventListener('pointermove', e => { if (r.hasPointerCapture(e.pointerId)) puxa(e); });
    c.addEventListener('scroll', pinta, { passive: true });
    mede();
    olho.disconnect(); olho = new ResizeObserver(mede); olho.observe(meio); // girar o aparelho ou mudar a janela
  }
  let olho = { disconnect() {} };
  const L = ligar(el, html, d => {
    if (d.id) escolher(d.id);
    else if (d.a === 'ant' || d.a === 'prox') passo(d.a === 'ant' ? -1 : 1);
    else if (d.lad) lad = +d.lad;
    else if (d.a === 'modo') modo = modo === 'infinita' ? 'normal' : 'infinita';
    else if (d.a === 'mesa') ir('mesa', { deck: colecao().sel, volta: 'baralhos', modo, lad });
    else if (d.a === 'armazem') ir('armazem', { modo, lad });
    else if (d.a === 'desafios') ir('desafios');
    else if (d.a === 'voltar') ir(desafio ? 'desafios' : 'menu');
    else if (d.a === 'jogar') { if (salva) confirma = true; else comecar(); } // com partida salva, pergunta antes de apagar
    else if (d.a === 'nao') { confirma = false; voltaFoco = true; }
    else if (d.a === 'sim') comecar();
  }, el => {
    el.querySelector('.tela').inert = confirma; // a pergunta prende o foco: o resto da tela espera
    if (confirma) el.querySelector('[data-a="nao"]')?.focus();
    else if (voltaFoco) { voltaFoco = false; el.querySelector('[data-a="jogar"]')?.focus(); }
    deslizar(el.querySelector('.palco-b'));
    if (DECK_IDS.length > FILEIRA) deslizar(el.querySelector('.montes'));
    rolar(el.querySelector('.meio'));
  });
  const tecla = e => { if (e.key === 'Escape' && confirma) { confirma = false; voltaFoco = true; L.desenhar(); } };
  el.addEventListener('keydown', tecla);
  return () => { el.removeEventListener('keydown', tecla); olho.disconnect(); L.soltar(); };
}
