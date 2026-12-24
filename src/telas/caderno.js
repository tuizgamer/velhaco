// Caderno aberto: História, Números, Conquistas e Compêndio. Cada aba devolve duas metades (página esquerda e direita); no celular elas ficam empilhadas. Só lê o perfil; nada aqui muda regra.
import { shapeName, SPECIALS } from '../engine/index.js';
import { ACH, TIERS } from '../content/conquistas.js';
import { VELHAS, bossById } from '../content/bosses.js';
import { FINISHES, MODS } from '../content/mods.js';
import { DECKS } from '../content/decks.js';
import * as NUM from '../meta/numeros.js';
import * as CON from '../meta/conquistas.js';
import { banco, colecao, numeros, guardarNumeros, velhas, ler } from '../meta/perfil.js';
import { t } from '../i18n.js';
import { esc, rico } from '../pecas/esc.js';
import { comSimbolos } from '../pecas/simbolos.js';
import { botao, quadro, abas } from '../pecas/quadro.js';
import { carta, nomeCor } from '../pecas/carta.js';
import { tampaArte } from '../pecas/tampinha.js';
import { letra } from '../pecas/caderno.js';
import { barra } from '../pecas/ui.js';
import { ligar, dizer } from './base.js';
import { snd } from '../som/efeitos.js';

// as 7 letras de VELHACO e a Velha que devolve cada uma
const LETRAS = [['V', 'gelo'], ['E', 'reta'], ['L', 'eclipse'], ['H', 'pressa'], ['A', 'ladra'], ['C', 'desbotada'], ['O', 'risca']];
const ABAS = ['hist', 'num', 'ach', 'cmp'], SUBS = ['card', 'shape', 'mod', 'boss', 'deck'];
const TEMPO = ms => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}h ${m % 60}min`; };
const RETRATO = ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']; // as Velhas que já têm retrato pintado
const retrato = id => RETRATO.includes(id) ? `<span class="ret ret-${id}" aria-hidden="true"></span>` : '';
// divide a lista em duas metades na ordem de leitura; um título nunca fica sozinho no fim da esquerda
const metades = itens => { let i = Math.ceil(itens.length / 2); if (itens[i - 1]?.startsWith('<h2')) i--; return [itens.slice(0, i).join(''), itens.slice(i).join('')]; };
const linha = (nome, valor) => `<div class="bloco linha"><span>${esc(nome)}</span><b>${esc(valor)}</b></div>`;
// lista "nome: texto" só do que tem valor; vazia vira s.none
const lista = (nome, itens) => `<div class="bloco"><b>${esc(nome)}</b>${itens.length ? itens.map(i => `<p>${esc(i)}</p>`).join('') : `<p>${esc(t('s.none'))}</p>`}</div>`;

function historia() {
  const ganhas = velhas();
  const tem = id => ganhas.includes(id);
  const folha = LETRAS.map(([l, id]) => letra(l, tem(id), t('hist.miss'))).join('');
  const paginas = LETRAS.map(([l, id]) => {
    const nome = bossById(id).name, fim = id === 'risca' && ler('velhaco.final'); // a escolha do final: 'apagar' ou 'giz'
    if (tem(id)) return `<div class="bloco pagina">${retrato(id)}<div><h2>${l}, ${esc(nome)}</h2><p>${esc(t('hist.' + id))}</p>${fim === 'apagar' || fim === 'giz' ? `<p>${esc(t('hist.fim.' + fim))}</p>` : ''}${id === 'risca' ? botao(t('fin.ver'), { a: 'final' }) : ''}</div></div>`;
    return `<div class="bloco pagina branca"><span class="car" aria-hidden="true">${l}</span><div><h2>${esc(nome)}</h2><p>${esc(t('hist.blank'))}</p><p class="trava"><i class="cadeado" aria-hidden="true"></i>${esc(id === 'risca' ? t('hist.risca.lock') : t('hist.lock', { name: nome }))}</p></div></div>`;
  });
  return [`<p class="folha" aria-label="VELHACO">${folha}</p><div class="arabesco fino" aria-hidden="true"></div>` + paginas.slice(0, 3).join(''), paginas.slice(3).join('')];
}

function numerosAba(conf) {
  const n = numeros(), g = n.g, fim = g.won + g.lost, nome = id => DECKS[id] && t(`deck.${id}.name`);
  const ids = Object.keys(n.decks);
  const grupo = (titulo, corpo) => `<h2>${esc(t(titulo))}</h2>${corpo}`;
  const geral = [['s.started', g.started], ['s.finished', fim], ['s.aband', g.aband], ['s.won', g.won], ['s.pct', (fim ? Math.round(g.won * 100 / fim) : 0) + '%'], ['s.streak', g.streak], ['s.best', g.best], ['s.time', TEMPO(g.ms)], ['s.avg', TEMPO(g.n ? g.ms / g.n : 0)], ['s.days', g.days]];
  const rec = [['s.rscore', n.rec.score], ['s.rplay', n.rec.play], ['s.rform', n.rec.form], ['s.rcasc', n.rec.casc]];
  const jogo = [['s.cards', n.cards], ['s.disc', n.disc], ['s.gold', n.gold], ['s.glass', n.glass]];
  const esco = [['s.moldes', n.moldes], ['s.trades', n.trades], ['s.rr', n.rr], ['s.stops', n.stops], ['s.evs', n.evs]];
  const eco = [['s.coinrun', n.coins.run], ['s.armin', n.coins.armIn], ['s.armout', n.coins.armOut]];
  const l = a => a.map(([k, v]) => linha(t(k), v)).join('');
  const formas = NUM.SHAPES.filter(k => n.sh[k]).map(k => `${shapeName(k)}: ${n.sh[k]}`);
  const perdas = n.lossAt.flatMap((v, i) => v ? [`${t('s.ph', { n: i + 1 })}: ${v}`] : []);
  const porDeck = ids.filter(id => n.decks[id].p).map(id => `${nome(id)}: ${t('s.deck', n.decks[id])}`);
  const porVelha = VELHAS.filter(b => n.bosses[b.id].a).map(b => `${b.name}: ${t('s.boss', n.bosses[b.id])}`);
  const porMod = MODS.filter(m => n.mods[m.id].b).map(m => `${m.name}: ${t('s.mod', n.mods[m.id])}`);
  const degraus = ids.filter(id => n.decks[id].lad).map(id => `${nome(id)}: ${t('s.lad', { n: n.decks[id].lad })}`);
  const sem = ids.filter(id => n.inf[id]).map(id => `${nome(id)}: ${t('s.ph', { n: n.inf[id] })}`);
  const apagar = conf
    ? `<div class="bloco"><p>${esc(t('nb.cf'))}</p><div class="duas">${botao(t('cf.yes'), { a: 'sim' })}${botao(t('cf.no'), { a: 'nao', cls: 'forte' })}</div></div>`
    : botao(t('nb.erase'), { a: 'apagar' });
  return [grupo('nb.g.g', l(geral)) + grupo('nb.g.rec', l(rec) + lista(t('s.ladh'), degraus) + lista(t('s.inf'), sem))
    + grupo('nb.g.play', l(jogo.slice(0, 2)) + lista(t('s.shapes'), formas) + lista(t('s.lossat'), perdas) + l(jogo.slice(2))),
  grupo('nb.g.ch', lista(t('s.decks'), porDeck) + lista(t('s.bosses'), porVelha) + lista(t('s.mods'), porMod) + l(esco))
    + grupo('nb.g.eco', l(eco)) + `<p class="nota">${esc(t('nb.note'))}</p>` + apagar];
}

function conquistas() {
  const col = colecao(), nv = velhas().length;
  const linhas = ACH.map(a => {
    const ganha = col.ach.includes(a.id), prem = a.verso ? t('ach.reward.v', { n: TIERS[a.tier], name: t('arm.t.' + a.verso) }) : t('ach.reward', { n: TIERS[a.tier] });
    return `<div class="bloco ach n${['comum', 'media', 'dificil'].indexOf(a.tier) + 1}${ganha ? '' : ' off'}"><span class="medalha" aria-hidden="true"></span><div><b>${esc(t(`ach.${a.id}.n`))}</b> <small>${esc(t('ach.tier.' + a.tier))} · ${esc(t(ganha ? 'ach.done' : 'ach.todo'))}</small><p>${esc(t(`ach.${a.id}.d`))}</p>`
      + (a.prog ? `<p>${esc(t('ach.prog', { n: Math.min(nv, a.prog), max: a.prog }))}</p>` : '') + `<small>${esc(prem)}</small></div></div>`;
  });
  const [e, d] = metades(linhas);
  return [`<h2>${esc(t('ach.count', { n: col.ach.length, max: ACH.length }))}</h2>${barra(col.ach.length, ACH.length, t('ach.count', { n: col.ach.length, max: ACH.length }))}${e}`, `${d}<p class="nota">${esc(t('ach.note'))}</p>`];
}

// uma entrada do Compêndio: vista (peça + nome + texto), compacta "#NN ???" (a dica fica no title) ou trancada com a condição escrita
let seq = 0;
const entrada = (visto, { peca = '', nome, desc, dica, trava }) => { const n = String(++seq).padStart(2, '0'); return visto
  ? `<div class="bloco cp${peca ? '' : ' sem'}">${peca ? `<span class="mini">${peca}</span>` : ''}<div><b>${esc(nome)}</b><p>${comSimbolos(rico(desc))}</p></div></div>`
  : trava ? `<div class="bloco cp"><span class="mini vazio" aria-hidden="true">?</span><div><b>${esc(t('cp.locked'))}</b><p>${esc(t('unl.' + trava))}</p></div></div>`
    : `<div class="bloco cp nv" title="${esc(t(dica))}"><span class="mini vazio" aria-hidden="true">?</span><div><b>${esc(t('cp.hidden', { n }))}</b><small>${esc(t('cp.unseen'))}</small></div></div>`; };

function compendio(sub) {
  const visto = numeros().seen[sub], tem = id => visto.includes(id);
  const ids = NUM.SEEN[sub].filter(id => id !== 'Alinhamento' || tem(id)), total = ids.length; // o Alinhamento só aparece depois de feito: o baralho dele não saiu
  const fam = { s: 'b', n: 7 };
  seq = 0;
  let itens;
  if (sub === 'card') {
    const grupo = (titulo, fim) => [`<h2>${esc(t('cp.sub.' + titulo))}</h2>`, ...fim];
    const comuns = ['R', 'Y', 'G', 'B'].map(c => entrada(tem(c), { peca: carta({ c, ...fam }), nome: nomeCor(c), desc: t('cp.d.fam'), dica: 'cp.h.card' }));
    const acoes = [['skip', 'R'], ['p2', 'R'], ['wild', 'W'], ['clear', 'W']].map(([a, c]) => entrada(tem(a), { peca: carta({ c, a }), nome: t('act.' + a), desc: t('cp.d.' + a), dica: 'cp.h.action' }));
    const esp = SPECIALS.map(e => entrada(tem(e), { peca: carta(e === 'pedra' ? { a: 'pedra' } : { c: 'R', ...fam, e }), nome: t('card.' + e), desc: t('hint.' + e), dica: 'cp.h.special' }));
    itens = [...grupo('common', comuns), ...grupo('action', acoes), ...grupo('special', esp)];
  } else if (sub === 'shape') {
    itens = ids.map(k => entrada(tem(k), { nome: shapeName(k), desc: t(k.startsWith('Linha') ? 'cp.d.line' : 'cp.d.' + k, { n: k.slice(9) }), dica: 'cp.h.shape' }));
  } else if (sub === 'mod') {
    itens = [...MODS.map(m => entrada(tem(m.id), { peca: tampaArte(m.id), nome: m.name, desc: m.desc, dica: 'cp.h.mod', trava: !tem(m.id) && CON.locked(colecao(), m.id) && m.id })),
      `<h2>${esc(t('cp.sub.fin'))}</h2>`, ...['brilho', 'holo', 'prisma'].map(f => entrada(true, { peca: tampaArte('vert', f), nome: FINISHES[f].name, desc: FINISHES[f].desc }))];
  } else if (sub === 'boss') {
    itens = VELHAS.map(b => entrada(tem(b.id), { peca: retrato(b.id), nome: b.name, desc: b.rule, dica: 'cp.h.boss' }));
  } else {
    itens = Object.keys(DECKS).map(id => entrada(tem(id), { nome: t(`deck.${id}.name`), desc: t(`deck.${id}.rule`), dica: 'cp.h.deck' }));
  }
  const subs = `<nav class="abas sub" aria-label="${esc(t('cp.tabs'))}">${SUBS.map(s => `<button class="bt" type="button" data-cabe data-sub="${s}" data-k="sub-${s}" aria-pressed="${s === sub}">${esc(t('cp.tab.' + s))}</button>`).join('')}</nav>`;
  const [e, d] = metades(itens);
  return [`${subs}<h2>${esc(t('cp.count', { n: visto.length, max: total }))}</h2>${barra(visto.length, total, t('cp.count', { n: visto.length, max: total }))}${e}`, d];
}

export function montar(el, params, ir) {
  let aba = ABAS.includes(params?.aba) ? params.aba : 'hist', sub = 'card', conf = false, topo = false;
  const html = () => {
    const [e, d] = aba === 'hist' ? historia() : aba === 'num' ? numerosAba(conf) : aba === 'ach' ? conquistas() : compendio(sub);
    return quadro({
      cls: 'balcao caderno', titulo: t('m.nb'), saldo: banco(), bq: true,
      topo: abas(ABAS.map(a => [a, t('nb.tab.' + a)]), aba, t('nb.tabs'), 'fich'),
      corpo: `<div class="pg e" data-rola>${e}</div><div class="pg d" data-rola>${d}</div>`,
    });
  };
  const { soltar } = ligar(el, html, d => {
    if (d.a === 'voltar') return ir('menu');
    if (d.a === 'final') return ir('final');
    if (d.aba || d.sub) { snd('page'); topo = true; }
    if (d.aba) { aba = d.aba; conf = false; } else if (d.sub) sub = d.sub;
    else if (d.a === 'apagar') conf = true;
    else if (d.a === 'nao') conf = false;
    else if (d.a === 'sim') { guardarNumeros(NUM.fresh()); conf = false; dizer(t('nb.erased')); }
  }, e => { // trocar de aba volta ao topo das páginas
    if (topo) { topo = false; e.querySelectorAll('.corpo, [data-rola]').forEach(x => x.scrollTo(0, 0)); }
  });
  return soltar;
}
