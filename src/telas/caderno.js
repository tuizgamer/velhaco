// A caderneta pendurada no barbante (decisão 31): História, Números, Conquistas e Compêndio, com as abas embaixo. Nada rola: o conteúdo corre em colunas e se vira a página.
// Só lê o perfil; nada aqui muda regra.
import { shapeName, SPECIALS } from '../engine/index.js';
import { ACH, TIERS } from '../content/conquistas.js';
import { CAPITULOS, VELHAS, bossById } from '../content/bosses.js';
import { FINISHES, MODS } from '../content/mods.js';
import { DECKS } from '../content/decks.js';
import * as NUM from '../meta/numeros.js';
import * as CON from '../meta/conquistas.js';
import { colecao, numeros, guardarNumeros, velhas, gravar, ler } from '../meta/perfil.js';
import { num, t } from '../i18n.js';
import { esc } from '../pecas/esc.js';
import { carta, nomeCor } from '../pecas/carta.js';
import { tampaArte } from '../pecas/tampinha.js';
import { afazer, figurinha, letra, naoVista, trancada } from '../pecas/caderno.js';
import { botaoTinta, tampa } from '../pecas/ui.js';
import { comMov, ligar, dizer, semNome } from './base.js';
import { tempo } from './tempos.js';
import { deslizar, pontos } from './deslizar.js';
import { snd } from '../som/efeitos.js';

// as 7 letras de VELHACO e a Velha que devolve cada uma
const LETRAS = [['V', 'gelo'], ['E', 'reta'], ['L', 'eclipse'], ['H', 'pressa'], ['A', 'ladra'], ['C', 'desbotada'], ['O', 'risca']];
const ABAS = ['hist', 'num', 'ach', 'cmp'], SUBS = ['card', 'shape', 'mod', 'boss', 'deck'];
const TEMPO = ms => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}h ${m % 60}min`; };
const retrato = id => `<span class="ret ret-${esc(id)}" aria-hidden="true"></span>`;
// cada aba devolve partes: { tit, conta, html }. A parte começa em página nova, com o subtítulo em cima e tudo dela embaixo

// a 2ª folha de cada Velha vencida: os capítulos 2 e 3, ou o que falta para abrir
function capitulos(id, name) {
  const { h, d } = numeros().bosses[id];
  const cap = (n, tem, max, k) => `<div><h3>${esc(t('hist.cap', { n }))}</h3><p>${esc(tem < max ? t(k, { name, n: tem, max }) : t(`hist.${id}.${n}`))}</p></div>`;
  return `<div class="pagina caps"><h2><span>${esc(name)}</span></h2>${cap(2, h, CAPITULOS.vitorias, 'hist.cap.v')}${cap(3, d.length, CAPITULOS.baralhos, 'hist.cap.b')}</div>`;
}

function historia(novas) { // novas: Velhas vencidas que a caderneta ainda não mostrou
  const ganhas = velhas();
  const tem = id => ganhas.includes(id);
  const alto = `<p class="cad-letras" aria-label="VELHACO">${LETRAS.map(([l, id]) => letra(l, tem(id), t('hist.miss'), novas.includes(id))).join('')}</p>`;
  const fluxo = LETRAS.map(([, id]) => {
    const { name: nome, dona } = bossById(id), abre = tem(id) && id !== 'risca', fim = id === 'risca' && ler('velhaco.final'); // a escolha do final: 'apagar' ou 'giz'
    const foto = tem(id)
      ? `<span class="foto">${retrato(id)}<i class="fita"></i><i class="fita"></i><span class="ds-selo selo-${esc(id)}" role="img" aria-label="${esc(t('boss.done'))}"></span></span>`
      : `<span class="foto falta" aria-hidden="true">${id === 'risca' ? '<b>?</b>' : `<i class="gv-${esc(id)}"></i>`}</span>`;
    const texto = tem(id)
      ? `<p>${esc(t('hist.' + id))}</p>${fim === 'apagar' || fim === 'giz' ? `<p>${esc(t('hist.fim.' + fim))}</p>` : ''}${id === 'risca' ? botaoTinta(t('fin.ver'), { a: 'final' }) : ''}`
      : `<p>${esc(id === 'risca' ? t('hist.risca.lock') : t('hist.lock', { name: nome }))}</p>`;
    return `<div class="pagina${novas.includes(id) ? ' nova' : ''}" data-v="${esc(id)}"><div class="quadro">${foto}</div><h2><span>${esc(abre ? dona : nome)}</span>${abre ? `<small>${esc(nome)}</small>` : ''}</h2><div class="tx">${texto}</div></div>${tem(id) ? capitulos(id, abre ? dona : nome) : ''}`;
  }).join('');
  return { alto, partes: [{ html: fluxo }] };
}
// a aba abre na última letra ganha
const ultima = () => { const id = LETRAS.map(x => x[1]).filter(x => velhas().includes(x)).pop(); return id ? `[data-v="${id}"]` : null; };

function numerosAba(conf) {
  const n = numeros(), g = n.g, fim = g.won + g.lost, nome = id => DECKS[id] && t(`deck.${id}.name`);
  const ids = Object.keys(n.decks);
  const conta = (nome, v, cls = '') => `<p class="conta${cls}"><span>${esc(nome)}</span><b>${esc(typeof v === 'number' ? num(v) : v)}</b></p>`;
  const l = (a, cls) => a.map(([k, v]) => conta(t(k), v, cls)).join('');
  // título e itens recuados ([nome, valor]), sempre na mesma coluna; vazia vira s.none
  const lista = (k, itens) => `<div class="grupo"><h3>${esc(t(k))}</h3>${itens.map(i => conta(...i, ' item')).join('') || `<p class="item">${esc(t('s.none'))}</p>`}</div>`;
  const de = (n, max) => t('ach.prog', { n, max });
  const geral = [['s.started', g.started], ['s.finished', fim], ['s.aband', g.aband], ['s.won', g.won], ['s.pct', (fim ? Math.round(g.won * 100 / fim) : 0) + '%'], ['s.streak', g.streak], ['s.best', g.best], ['s.time', TEMPO(g.ms)], ['s.avg', TEMPO(g.n ? g.ms / g.n : 0)], ['s.days', g.days]];
  const rec = [['s.rscore', n.rec.score], ['s.rplay', n.rec.play], ['s.rform', n.rec.form], ['s.rcasc', n.rec.casc]];
  const jogo = [['s.cards', n.cards], ['s.disc', n.disc], ['s.gold', n.gold], ['s.glass', n.glass]];
  const esco = [['s.moldes', n.moldes], ['s.trades', n.trades], ['s.rr', n.rr], ['s.stops', n.stops], ['s.evs', n.evs]];
  const eco = [['s.coinrun', n.coins.run], ['s.armin', n.coins.armIn], ['s.armout', n.coins.armOut]];
  const formas = NUM.SHAPES.filter(k => n.sh[k]).map(k => [shapeName(k), n.sh[k]]);
  const perdas = n.lossAt.flatMap((v, i) => v ? [[t('s.ph', { n: i + 1 }), v]] : []);
  const porDeck = ids.filter(id => n.decks[id].p).map(id => [nome(id), de(n.decks[id].w, n.decks[id].p)]);
  const porVelha = VELHAS.filter(b => n.bosses[b.id].a).map(b => [b.name, de(n.bosses[b.id].w, n.bosses[b.id].a)]);
  const porMod = MODS.filter(m => n.mods[m.id].b).map(m => [m.name, de(n.mods[m.id].w, n.mods[m.id].b)]);
  const degraus = ids.filter(id => n.decks[id].lad).map(id => [nome(id), t('s.lad', { n: n.decks[id].lad })]);
  const sem = ids.filter(id => n.inf[id]).map(id => [nome(id), t('s.ph', { n: n.inf[id] })]);
  const apagar = conf
    ? `<div class="cf"><p>${esc(t('nb.cf'))}</p><div class="duas">${botaoTinta(t('cf.yes'), { a: 'sim' }, true)}${botaoTinta(t('cf.no'), { a: 'nao' })}</div></div>`
    : botaoTinta(t('nb.erase'), { a: 'apagar' }, true);
  const parte = (k, html) => ({ tit: t(k), html });
  return { partes: [parte('nb.g.g', l(geral)),
    parte('nb.g.rec', `<div class="grupo">${l(rec, ' rec')}</div>` + lista('s.ladh', degraus) + lista('s.inf', sem)),
    parte('nb.g.play', `<div class="grupo">${l(jogo)}</div>` + lista('s.shapes', formas) + lista('s.lossat', perdas)),
    parte('nb.g.ch', `<div class="grupo">${l(esco)}</div>` + lista('s.decks', porDeck) + lista('s.bosses', porVelha) + lista('s.mods', porMod)),
    parte('nb.g.eco', `<div class="grupo">${l(eco)}</div><div class="grupo"><p>${esc(t('nb.note'))}</p>${apagar}</div>`)] };
}

function conquistas() {
  const col = colecao(), nv = velhas().length;
  return { partes: [{ tit: t('nb.tab.ach'), conta: t('ach.prog', { n: col.ach.length, max: ACH.length }), html: ACH.map(a => {
    const feita = col.ach.includes(a.id);
    return afazer({
      feita, nome: t(`ach.${a.id}.n`), estado: `${t('ach.tier.' + a.tier)} · ${t(feita ? 'ach.done' : 'ach.todo')}`, desc: t(`ach.${a.id}.d`),
      prog: a.prog ? t('ach.prog', { n: Math.min(nv, a.prog), max: a.prog }) : '',
      premio: a.verso ? t('ach.reward.v', { n: TIERS[a.tier], name: t('arm.t.' + a.verso) }) : t('ach.reward', { n: TIERS[a.tier] }),
    });
  }).join('') + `<p class="nota-cad">${esc(t('ach.note'))}</p>` }] };
}

function compendio(sub) {
  const visto = numeros().seen[sub], tem = id => visto.includes(id);
  const ids = NUM.SEEN[sub], total = ids.length;
  const fam = { s: 'b', n: 7 };
  let seq = 0;
  // vista, trancada (com a condição) ou "#NN ???"
  const entrada = (visto, { dica, trava, ...x }) => { const n = String(++seq).padStart(2, '0'); return visto ? figurinha(x) : trava ? trancada(t('unl.' + trava)) : naoVista(n, dica); };
  let grupos; // [subtítulo, entradas]
  if (sub === 'card') {
    const comuns = ['R', 'Y', 'G', 'B'].map(c => entrada(tem(c), { peca: carta({ c, ...fam }), nome: nomeCor(c), desc: t('cp.d.fam'), dica: 'cp.h.card' }));
    const acoes = [['skip', 'R'], ['p2', 'R'], ['wild', 'W'], ['clear', 'W']].map(([a, c]) => entrada(tem(a), { peca: carta({ c, a }), nome: t('act.' + a), desc: t('cp.d.' + a), dica: 'cp.h.action' }));
    const esp = SPECIALS.map(e => entrada(tem(e), { peca: carta(e === 'pedra' ? { a: 'pedra' } : { c: 'R', ...fam, e }), nome: t('card.' + e), desc: t('hint.' + e), dica: 'cp.h.special' }));
    grupos = [['cp.sub.common', comuns], ['cp.sub.action', acoes], ['cp.sub.special', esp]];
  } else if (sub === 'shape') {
    grupos = [['cp.tab.shape', ids.map(k => entrada(tem(k), { nome: shapeName(k), desc: t(k.startsWith('Linha') ? 'cp.d.line' : 'cp.d.' + k, { n: k.slice(9) }), dica: 'cp.h.shape' }))]];
  } else if (sub === 'mod') {
    grupos = [['cp.tab.mod', MODS.map(m => entrada(tem(m.id), { peca: tampaArte(m.id), nome: m.name, desc: m.desc, dica: 'cp.h.mod', trava: !tem(m.id) && CON.locked(colecao(), m.id) && m.id }))],
      ['cp.sub.fin', ['brilho', 'holo', 'prisma'].map(f => entrada(true, { peca: tampaArte('vert', f), nome: FINISHES[f].name, desc: FINISHES[f].desc }))]];
  } else if (sub === 'boss') {
    grupos = [['cp.tab.boss', VELHAS.map(b => entrada(tem(b.id), { peca: retrato(b.id), nome: b.name, desc: b.rule, dica: 'cp.h.boss' }))]];
  } else {
    grupos = [['cp.tab.deck', Object.keys(DECKS).map(id => entrada(tem(id), { nome: t(`deck.${id}.name`), desc: semNome(t(`deck.${id}.rule`)), dica: 'cp.h.deck' }))]];
  }
  // as não vistas vão duas por linha
  const nv = s => s.startsWith('<div class="nv"');
  const pares = itens => {
    let html = '';
    for (let i = 0; i < itens.length; i++) html += nv(itens[i]) ? `<div class="par">${itens[i]}${nv(itens[i + 1] ?? '') ? itens[++i] : ''}</div>` : itens[i];
    return html;
  };
  const alto = `<nav class="cad-subs" aria-label="${esc(t('cp.tabs'))}">${SUBS.map(s => `<button type="button" data-cabe data-sub="${s}" data-k="sub-${s}" aria-pressed="${s === sub}">${esc(t('cp.tab.' + s))}</button>`).join('')}</nav>`;
  return { alto, partes: grupos.map(([k, itens]) => ({ tit: t(k), conta: t('cp.count', { n: visto.length, max: total }), html: pares(itens) })) };
}

export function montar(el, params, ir) {
  let aba = ABAS.includes(params?.aba) ? params.aba : 'hist', sub = 'card', conf = false;
  let novas = comMov() ? velhas().filter(id => !String(ler('velhaco.letras') ?? '').split(',').includes(id)) : [], batida = 0;
  let partes = []; // as da aba aberta; `ini` é a página em que cada uma começa
  // página atual, total, e o que precisa estar à vista (vale até alguém virar a página)
  let pg = 0, max = 1, alvo = aba === 'hist' ? ultima() : null;
  const seta = (lado, k) => `<button class="seta ${lado}" type="button" data-a="${lado}" data-k="${lado}" aria-label="${esc(t(k))}"></button>`;
  const html = () => {
    const x = aba === 'hist' ? historia(novas) : aba === 'num' ? numerosAba(conf) : aba === 'ach' ? conquistas() : compendio(sub), alto = x.alto ?? '';
    partes = x.partes;
    return `<section class="tela parede opx caderno ${aba}"><div class="topo">${tampa('voltar', { a: 'voltar' }, t('back'))}<h1 data-cabe>${esc(t('m.nb'))}</h1></div><i class="chama" aria-hidden="true"></i><i class="corda"></i>`
      + `<div class="cad"><i class="prende"></i><i class="prende"></i><div class="cad-livro">${alto && `<div class="cad-alto">${alto}</div>`}${partes[0].tit ? '<h2 class="cad-tit"><span></span><small></small></h2>' : ''}<div class="cad-pgs">${partes.map(p => `<section class="cad-fluxo"${p.tit ? ` aria-label="${esc(p.tit)}"` : ''}>${p.html}</section>`).join('')}</div>`
      + `<div class="nav">${seta('ant', 'arm.pg.ant')}<span class="cad-cont"></span>${seta('prox', 'arm.pg.prox')}</div></div>`
      + `<nav class="cad-abas" aria-label="${esc(t('nb.tabs'))}">${ABAS.map(a => `<button type="button" data-aba="${a}" data-k="aba-${a}" aria-pressed="${a === aba}"><span data-cabe>${esc(t('nb.tab.' + a))}</span></button>`).join('')}</nav></div></section>`;
  };
  const fluxos = () => [...el.querySelectorAll('.cad-fluxo')];
  const largura = f => f.clientWidth + parseFloat(getComputedStyle(f).columnGap);
  const paginaDe = x => { const f = x.closest('.cad-fluxo'); return partes[fluxos().indexOf(f)].ini + Math.floor((x.getBoundingClientRect().left - f.getBoundingClientRect().left + 8) / largura(f)); };
  const pintar = () => {
    el.querySelector('.cad-pgs').style.setProperty('--pg', pg);
    const { tit, conta = '' } = partes.findLast(p => p.ini <= pg), h = el.querySelector('.cad-tit');
    if (h) { h.firstChild.textContent = tit; h.lastChild.textContent = conta; }
    const nav = el.querySelector('.caderno .nav'), de = t('arm.pg.nde', { n: pg + 1, max });
    nav.classList.toggle('so', max < 2);
    nav.querySelector('.cad-cont').innerHTML = max > 8 ? `<span role="img" aria-label="${esc(de)}">${pg + 1} / ${max}</span>` : pontos('', max, pg, de);
    nav.querySelector('.ant').setAttribute('aria-disabled', pg === 0);
    nav.querySelector('.prox').setAttribute('aria-disabled', pg === max - 1);
  };
  // a altura do fluxo é um número inteiro de linhas da pauta; o total de páginas sai das colunas que sobraram para o lado
  const medir = () => {
    const pgs = el.querySelector('.cad-pgs');
    if (!pgs) return;
    const L = parseFloat(getComputedStyle(pgs).lineHeight);
    pgs.style.setProperty('--alt', Math.floor(pgs.clientHeight / L) * L + 'px');
    max = 0;
    fluxos().forEach((f, i) => {
      f.style.setProperty('--ini', partes[i].ini = max);
      max += Math.max(1, Math.ceil((f.scrollWidth + parseFloat(getComputedStyle(f).columnGap)) / largura(f) - .05));
    });
    const de = alvo && el.querySelector(alvo);
    pg = Math.min(de ? paginaDe(de) : pg, max - 1);
    pintar();
  };
  const virar = n => {
    n = Math.max(0, Math.min(n, max - 1));
    if (n === pg) return;
    pg = n; alvo = null;
    el.querySelector('.cad-pgs').classList.add('vira'); // só desliza ao virar: a tela recém-desenhada já nasce no lugar
    pintar(); snd('folha', 1);
    dizer(t('arm.pg.nde', { n: pg + 1, max }));
  };
  const { soltar } = ligar(el, html, d => {
    if (d.a === 'voltar') return ir('menu');
    if (d.a === 'final') return ir('final');
    if (d.a === 'ant' || d.a === 'prox') { virar(pg + (d.a === 'ant' ? -1 : 1)); return false; }
    if (d.aba || d.sub) {
      snd('folha', 1);
      if (d.aba) { aba = d.aba; conf = false; } else sub = d.sub;
      pg = 0; alvo = d.aba === 'hist' ? ultima() : null;
    } else if (d.a === 'apagar') { conf = true; alvo = '[data-a="sim"]'; }
    else {
      if (d.a === 'sim') { guardarNumeros(NUM.apagar(numeros())); dizer(t('nb.erased')); }
      conf = false; alvo = '[data-a="apagar"]';
    }
  }, () => {
    if (aba === 'hist') { // o carimbo bate uma vez por letra; o próximo desenho já vem pronto
      if (novas.length) batida = setTimeout(() => snd('lacre'), tempo('letra') * 0.3);
      novas = [];
      gravar('velhaco.letras', velhas().join());
    }
    medir(); deslizar(el.querySelector('.cad-pgs'), n => virar(pg + n)); });
  const tecla = e => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n && !e.altKey && !e.ctrlKey && !e.metaKey) virar(pg + n);
  };
  // o teclado leva à página do botão que ganhou o foco
  const foco = e => { if (e.target.matches('.cad-fluxo button:focus-visible')) virar(paginaDe(e.target)); };
  document.addEventListener('keydown', tecla);
  el.addEventListener('focusin', foco);
  addEventListener('resize', medir);
  document.fonts.ready.then(medir);
  return () => { clearTimeout(batida); document.removeEventListener('keydown', tecla); el.removeEventListener('focusin', foco); removeEventListener('resize', medir); soltar(); };
}
