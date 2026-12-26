// Números do jogador (meta, fora do engine): estatísticas locais e o que o Compêndio já "viu".
// Mesmo padrão de colecao.js: funções puras sobre um estado (nunca mexem no argumento); só load/save tocam o localStorage (velhaco.num).
// Privacidade (docs/E4.md, seção P): só contagens; datas só como dia UTC 'AAAA-MM-DD'; sem identificador, sem hora, sem texto do jogador.
import { SPECIALS } from '../engine/run.js';
import { DECK_IDS } from '../content/decks.js';
import { MODS } from '../content/mods.js';
import { VELHAS } from '../content/bosses.js';
import { TARGETS } from '../content/rules.js';

export const NUM_KEY = 'velhaco.num';
export const SHAPES = ['Linha de 3', 'Linha de 4', 'Linha de 5', 'T', 'Quadrado', 'Z', 'Contraste', 'Alinhamento']; // nomes internos (sh.k do engine)
export const CARDS = ['R', 'Y', 'G', 'B', 'skip', 'p2', 'wild', 'clear', ...SPECIALS]; // comuns (por Família), ações e especiais
export const SEEN = { card: CARDS, shape: SHAPES, mod: MODS.map(m => m.id), boss: VELHAS.map(b => b.id), deck: DECK_IDS };
const MAXN = 1e9, MAX_MS = 6 * 3600e3, MAX_LAD = 8, MAX_INF = 999;
const nat = (x, max = MAXN) => (Number.isInteger(x) && x >= 0 ? Math.min(x, max) : 0);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const zero = ids => Object.fromEntries(ids.map(i => [i, 0]));

export const fresh = () => ({
  v: 1,
  g: { started: 0, won: 0, lost: 0, aband: 0, streak: 0, best: 0, n: 0, ms: 0, days: 0, last: '' }, // started/won/lost/aband/streak: só partidas normais (tutorial e Desafios ficam de fora)
  rec: { score: 0, play: 0, form: 0, casc: 0 },
  sh: zero(SHAPES), cards: 0, disc: 0, gold: 0, glass: 0,
  lossAt: Array(TARGETS.length).fill(0), // derrotas por fase (1 a 8)
  decks: Object.fromEntries(DECK_IDS.map(id => [id, { p: 0, w: 0, lad: 0 }])), // lad = degrau mais alto vencido (Ladeira, E4 2/3)
  inf: zero(DECK_IDS), // fase mais longe na Feira sem fim, por baralho (E4 2/3)
  bosses: Object.fromEntries(SEEN.boss.map(id => [id, { a: 0, w: 0, h: 0, d: [] }])), // h e d: vitórias e baralhos que abrem os capítulos do Caderno; não somem ao apagar os números
  mods: Object.fromEntries(SEEN.mod.map(id => [id, { b: 0, w: 0 }])),
  moldes: 0, trades: 0, rr: 0, stops: 0, evs: 0,
  coins: { run: 0, armIn: 0, armOut: 0 }, // T$ guardados no Banco ao fim das partidas; ganhos e gastos no Armazém
  seen: { card: [], shape: [], mod: [], boss: [], deck: [] },
});

// valida/limpa um estado vindo do disco: só ids conhecidos, inteiros em faixa, tamanhos fixos; o resto vira o valor de fresh()
export function clamp(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1) return fresh();
  const o = fresh(), own = (x, k) => (x && typeof x === 'object' && Object.hasOwn(x, k) ? x[k] : undefined);
  for (const k of ['started', 'won', 'lost', 'aband', 'streak', 'best', 'n', 'days']) o.g[k] = nat(own(raw.g, k));
  o.g.ms = nat(own(raw.g, 'ms'), 1e13);
  const last = own(raw.g, 'last');
  o.g.last = typeof last === 'string' && DAY.test(last) ? last : '';
  for (const k of Object.keys(o.rec)) o.rec[k] = nat(own(raw.rec, k));
  for (const k of ['cards', 'disc', 'gold', 'glass', 'moldes', 'trades', 'rr', 'stops', 'evs']) o[k] = nat(own(raw, k));
  for (const k of SHAPES) o.sh[k] = nat(own(raw.sh, k));
  o.lossAt = o.lossAt.map((_, i) => nat(Array.isArray(raw.lossAt) ? raw.lossAt[i] : 0));
  for (const id of DECK_IDS) {
    const d = own(raw.decks, id);
    o.decks[id] = { p: nat(own(d, 'p')), w: nat(own(d, 'w')), lad: nat(own(d, 'lad'), MAX_LAD) };
    o.inf[id] = nat(own(raw.inf, id), MAX_INF);
  }
  for (const id of SEEN.boss) {
    const b = own(raw.bosses, id), w = nat(own(b, 'w')), d = own(b, 'd');
    o.bosses[id] = { a: nat(own(b, 'a')), w, h: Math.max(w, nat(own(b, 'h'))), d: DECK_IDS.filter(x => Array.isArray(d) && d.includes(x)) }; // progresso de antes dos capítulos: h vem de w
  }
  for (const id of SEEN.mod) { const m = own(raw.mods, id); o.mods[id] = { b: nat(own(m, 'b')), w: nat(own(m, 'w')) }; }
  for (const k of Object.keys(o.coins)) o.coins[k] = nat(own(raw.coins, k));
  for (const kind of Object.keys(SEEN)) {
    const a = own(raw.seen, kind);
    o.seen[kind] = (Array.isArray(a) ? a.slice(0, 200) : []).filter((id, i, l) => SEEN[kind].includes(id) && l.indexOf(id) === i);
  }
  return o;
}
export function load() {
  try { return clamp(JSON.parse(localStorage.getItem(NUM_KEY))); } catch { return fresh(); } // JSON inválido = estado novo
}
export const save = st => localStorage.setItem(NUM_KEY, JSON.stringify(st));
export const clear = () => localStorage.removeItem(NUM_KEY);

const edit = (st, f) => { const o = structuredClone(st); f(o); return o; };

// "Apagar meus números": zera tudo, menos o que já abriu a história das Velhas
export const apagar = st => edit(fresh(), o => { for (const id of SEEN.boss) Object.assign(o.bosses[id], { h: st.bosses[id].h, d: st.bosses[id].d }); });

// partida começada (normal ou Desafio: a de Desafio só conta nos Números da Velha, ao terminar)
export const start = (st, run) => (run && (run.boss || run.tutorial || run.dev || run.endless) ? st : edit(st, o => { o.g.started++; }));

// visto no Compêndio. Devolve o MESMO objeto se nada mudou (quem chama só salva quando muda)
export const see = (st, kind, id) => (Object.hasOwn(SEEN, kind) && SEEN[kind].includes(id) && !st.seen[kind].includes(id) ? edit(st, o => { o.seen[kind].push(id); }) : st);

// T$ do Armazém: kind 'armIn' | 'armOut' | 'run'
export const coin = (st, kind, n) => (Object.hasOwn(st.coins, kind) && Number.isInteger(n) && n > 0 ? edit(st, o => { o.coins[kind] = nat(o.coins[kind] + n); }) : st);

// fim de partida (chamar UMA vez): outcome 'win' | 'loss' | 'abandon'; { ms, day } vêm da UI. Tutorial e partida DEV não contam.
export function record(st, run, outcome, { ms = 0, day = '' } = {}) {
  if (!run || run.tutorial || run.dev || !['win', 'loss', 'abandon'].includes(outcome)) return st;
  return edit(st, o => {
    const s = run.st || {}, win = outcome === 'win', normal = !run.boss, g = o.g;
    g.n++; // partidas registradas (inclui Desafios): base da duração média
    g.ms = nat(g.ms + Math.min(nat(ms, MAX_MS), MAX_MS), 1e13);
    if (typeof day === 'string' && DAY.test(day) && day !== g.last) { g.days++; g.last = day; }
    for (const k of SHAPES) if (nat(s.sh?.[k])) { o.sh[k] = nat(o.sh[k] + nat(s.sh[k])); o.seen.shape.includes(k) || o.seen.shape.push(k); }
    for (const k of ['cards', 'disc', 'gold', 'glass', 'moldes', 'trades', 'stops', 'evs']) o[k] = nat(o[k] + nat(s[k]));
    o.rr = nat(o.rr + nat(s.rr));
    o.rec.play = Math.max(o.rec.play, nat(s.big));
    o.rec.casc = Math.max(o.rec.casc, nat(s.casc));
    o.rec.form = Math.max(o.rec.form, nat(run.best));
    for (const id of SEEN.mod) {
      o.mods[id].b = nat(o.mods[id].b + nat(s.mb?.[id]));
      if (win && run.mods?.some(m => m.id === id)) o.mods[id].w = nat(o.mods[id].w + 1);
    }
    if (run.endless) { // Feira sem fim: só o recorde (fase mais longe) e os contadores de jogo; não é vitória, derrota nem sequência
      if (Object.hasOwn(o.inf, run.deckId)) o.inf[run.deckId] = Math.max(o.inf[run.deckId], nat(run.blind + 1, MAX_INF));
      return;
    }
    if (!normal) {
      const b = Object.hasOwn(o.bosses, run.boss) && o.bosses[run.boss];
      if (b) { b.a = nat(b.a + 1); if (win) { b.w = nat(b.w + 1); b.h = nat(b.h + 1); if (DECK_IDS.includes(run.deckId) && !b.d.includes(run.deckId)) b.d.push(run.deckId); } }
      return;
    }
    o.rec.score = Math.max(o.rec.score, nat(run.score));
    const d = Object.hasOwn(o.decks, run.deckId) && o.decks[run.deckId];
    if (d) { d.p = nat(d.p + 1); if (win) { d.w = nat(d.w + 1); d.lad = Math.max(d.lad, nat(run.lad, MAX_LAD)); } }
    if (win) { g.won++; g.streak++; g.best = Math.max(g.best, g.streak); }
    else {
      g.streak = 0;
      if (outcome === 'loss') { g.lost++; if (o.lossAt[run.blind] !== undefined) o.lossAt[run.blind] = nat(o.lossAt[run.blind] + 1); } else g.aband++;
    }
  });
}
