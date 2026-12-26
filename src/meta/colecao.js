// Coleção do jogador (meta, fora do engine): cartas especiais que ele tem, baralhos que ele tem e o que está em cada espaço.
// Funções puras sobre um objeto de estado (nunca mexem no argumento); só load/save tocam o localStorage (velhaco.col).
// O Banco (T$) fica em main.js: aqui o saldo entra como argumento `bal` e a taxa devolvida em `fee` é debitada por quem chama.
// Até o E5 tudo vive no aparelho; com contas, as compras e trocas passam a ser validadas no servidor.
import { ECO } from '../content/economy.js';
import { DECKS } from '../content/decks.js';
import { SPECIALS } from '../engine/run.js';
import { LAD_MAX } from '../content/ladeira.js';
import { ACH, EXCL } from '../content/conquistas.js';
import { MOD_LOCKS } from '../content/desbloqueios.js';
import { PASSIVAS } from '../content/passivas.js';

export const COL_KEY = 'velhaco.col';
const nat = x => (Number.isInteger(x) && x >= 0 ? x : 0);

// presente inicial: o baralho Inicial com as 5 especiais de hoje (também para quem já jogava)
export const fresh = () => ({ v: 1, cards: { ...ECO.GIFT.cards }, decks: { [ECO.GIFT.deck]: { slots: [...ECO.GIFT.slots] } }, sel: ECO.GIFT.deck, bought: {}, day: { d: '', n: 0 }, backs: { own: [], eq: '' }, campo: '', campos: [], passiva: '', pend: null, pq: [], nw: 0, lad: {}, ach: [], unl: [] }); // ach = conquistas ganhas; unl = Trapaças liberadas por marco (E4 3/3, fora dos Números: apagá-los não tranca nada); nw = vitórias em partidas normais (abre a Ladeira e a Feira sem fim); lad[baralho] = degrau mais alto vencido (E4 2/3). Não vive nos Números: apagar os números não tranca nada

// valida/limpa um estado vindo do disco (ou de fora): ids desconhecidos saem, números viram inteiros >= 0,
// espaços respeitam SLOTS, MAX_COPIES e o que o jogador realmente tem
export function clamp(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return fresh();
  const o = fresh(), cards = {}, used = {};
  for (const id of SPECIALS) if (nat(raw.cards?.[id])) cards[id] = nat(raw.cards[id]);
  o.cards = cards;
  o.decks = {};
  for (const id of Object.keys(DECKS)) {
    const d = raw.decks?.[id];
    if (!d && id !== ECO.GIFT.deck) continue;
    const slots = [], n = {};
    for (const s of Array.isArray(d?.slots) ? d.slots : []) {
      if (slots.length >= ECO.SLOTS || !SPECIALS.includes(s) || (n[s] | 0) >= ECO.MAX_COPIES || (used[s] | 0) >= (cards[s] | 0)) continue;
      slots.push(s); n[s] = (n[s] | 0) + 1; used[s] = (used[s] | 0) + 1;
    }
    o.decks[id] = { slots };
  }
  o.sel = o.decks[raw.sel] ? raw.sel : ECO.GIFT.deck;
  for (const id of [...SPECIALS, ...Object.keys(DECKS)]) if (nat(raw.bought?.[id])) o.bought[id] = nat(raw.bought[id]);
  if (raw.day && typeof raw.day.d === 'string') o.day = { d: raw.day.d.slice(0, 10), n: nat(raw.day.n) };
  const ids = (a, ok) => (Array.isArray(a) ? a.slice(0, 100) : []).filter((id, i, l) => typeof id === 'string' && ok(id) && l.indexOf(id) === i);
  o.ach = ids(raw.ach, id => ACH.some(a => a.id === id));
  o.unl = ids(raw.unl, id => Object.hasOwn(MOD_LOCKS, id));
  // verso à venda, ou exclusivo só se a conquista dele está ganha (estado adulterado não dá verso de graça)
  const own = ids(raw.backs?.own, b => Object.hasOwn(ECO.BACK_PRICE, b) || (Object.hasOwn(EXCL, b) && o.ach.includes(EXCL[b])) || (b === 'fe' && !!o.decks.fe));
  o.backs = { own, eq: own.includes(raw.backs?.eq) ? raw.backs.eq : '' };
  // campo da partida: os comprados, o do presente ou o prêmio, só com a conquista
  o.campos = ids(raw.campos, c => Object.hasOwn(ECO.FIELD_PRICE, c) || (c === 'fe' && !!o.decks.fe));
  o.campo = temCampo(o, raw.campo) ? raw.campo : '';
  o.passiva = temPassiva(o, raw.passiva) ? raw.passiva : '';
  const pd = raw.pend; // recompensa pendente da 1ª vitória sobre uma Velha (não dá para rerrolar recarregando)
  const okP = p => p && typeof p.boss === 'string' && typeof p.seed === 'string' ? { boss: p.boss.slice(0, 20), seed: p.seed.slice(0, 40) } : null;
  o.pend = okP(pd);
  o.nw = Math.min(nat(raw.nw), 1e9);
  for (const id of Object.keys(DECKS)) if (nat(raw.lad?.[id])) o.lad[id] = Math.min(nat(raw.lad[id]), LAD_MAX);
  o.pq = Array.isArray(raw.pq) ? raw.pq.map(okP).filter(Boolean).slice(0, 10) : []; // fila de recompensas ainda não escolhidas
  return o;
}
export function load() {
  try { return clamp(JSON.parse(localStorage.getItem(COL_KEY))); } catch { return fresh(); } // JSON inválido = estado novo
}
export const save = st => localStorage.setItem(COL_KEY, JSON.stringify(st));

// ---- consultas ----
export const temCampo = (st, id) => (id === 'risca' ? st.ach : st.campos).includes(id);
export const temPassiva = (st, id) => Object.hasOwn(PASSIVAS, id) && st.ach.includes(PASSIVAS[id].ach);
export const ownsDeck = (st, id) => !!st.decks[id];
export const inUse = (st, id) => Object.values(st.decks).reduce((a, d) => a + d.slots.filter(s => s === id).length, 0);
export const freeCount = (st, id) => Math.max(0, (st.cards[id] | 0) - inUse(st, id)); // as que estão em algum espaço ficam reservadas
// baralho liberado para comprar/usar? (Caos: vencer Velhas; os outros vêm do Armazém)
export const unlockedDeck = (st, id, bosses) => ownsDeck(st, id) || id !== 'caos' || bosses >= ECO.CAOS_UNLOCK_BOSSES;
// opts do createRun para o baralho escolhido
export const deckOpts = st => ({ deck: st.sel, specials: [...st.decks[st.sel].slots] });
// ranking e desafio diário: todos jogam o baralho do dia, sem os espaços (ainda não usado)
export const fairOpts = () => ({ deck: 'inicial', specials: [] });

// ---- Ladeira e Feira sem fim ----
export const ladOpen = st => st.nw >= 1; // 1ª vitória normal abre os dois
// degrau mais alto que o baralho pode começar: o mais alto vencido nele + 1 (máx. LAD_MAX); 0 enquanto trancado
export const ladMax = (st, id) => (ladOpen(st) ? Math.min(LAD_MAX, (st.lad[id] | 0) + 1) : 0);
// vitória normal (nada de Desafio, tutorial, DEV nem Feira sem fim): conta e sobe o degrau do baralho
export const recordWin = (st, run) => (!run || run.boss || run.tutorial || run.dev || run.endless || !DECKS[run.deckId] ? st : edit(st, o => { o.nw = Math.min(o.nw + 1, 1e9); o.lad[run.deckId] = Math.max(o.lad[run.deckId] | 0, Math.min(LAD_MAX, nat(run.lad))); }));
// o T$ que sobra vai para o Banco? A Feira sem fim não dá Tostões (partida DEV também não)
export const banks = run => !run.dev && !run.endless;

// ---- montagem (cada troca custa SWAP_FEE) ----
// motivo de recusa ('' = pode): deck | full | none (sem cópia livre) | max (cópias no baralho) | coins
export function canSlot(st, deck, id, bal) {
  const d = st.decks[deck];
  if (!d || !SPECIALS.includes(id)) return 'deck';
  if (d.slots.length >= ECO.SLOTS) return 'full';
  if (freeCount(st, id) < 1) return 'none';
  if (d.slots.filter(s => s === id).length >= ECO.MAX_COPIES) return 'max';
  return bal < ECO.SWAP_FEE ? 'coins' : '';
}
export const canUnslot = (st, deck, k, bal) => (!st.decks[deck]?.slots[k] ? 'deck' : bal < ECO.SWAP_FEE ? 'coins' : '');
const edit = (st, f) => { const o = structuredClone(st); f(o); return o; };
// devolvem { st, fee } ou { why }
export function addToSlot(st, deck, id, bal) {
  const why = canSlot(st, deck, id, bal);
  return why ? { why } : { st: edit(st, o => o.decks[deck].slots.push(id)), fee: ECO.SWAP_FEE };
}
export function removeFromSlot(st, deck, k, bal) {
  const why = canUnslot(st, deck, k, bal);
  return why ? { why } : { st: edit(st, o => o.decks[deck].slots.splice(k, 1)), fee: ECO.SWAP_FEE };
}
// escolhe a passiva; a mesma de novo tira
export const pickPassiva = (st, id) => (temPassiva(st, id) ? edit(st, o => { o.passiva = o.passiva === id ? '' : id; }) : st);
// baralhos liberados por condição (Caos: Velhas vencidas) passam a ser do jogador
export const unlockDecks = (st, bosses) => (!ownsDeck(st, 'caos') && unlockedDeck(st, 'caos', bosses) ? grantDeck(st, 'caos') : st);
export const pickDeck = (st, id) => (ownsDeck(st, id) ? edit(st, o => { o.sel = id; }) : st);

// ---- Armazém (próximo passo): ganhar e gastar ----
export const grantCard = (st, id, n = 1) => (SPECIALS.includes(id) ? edit(st, o => { o.cards[id] = (o.cards[id] | 0) + n; }) : st);
export const grantDeck = (st, id) => (DECKS[id] && !ownsDeck(st, id) ? edit(st, o => { o.decks[id] = { slots: [] }; }) : st);
// presente da 1ª vitória (PRD, decisão 43): baralho Fé, verso e campo juntos, sem preço. Vale também para quem já tinha vencido
export const presente = (st, bosses) => !ownsDeck(st, 'fe') && (st.nw > 0 || bosses > 0);
export const levarPresente = st => (ownsDeck(st, 'fe') ? st : edit(grantDeck(st, 'fe'), o => { o.backs.own.push('fe'); o.campos.push('fe'); }));
export const spend = (bal, n) => (n >= 0 && bal >= n ? bal - n : null); // novo saldo, ou null se não dá
