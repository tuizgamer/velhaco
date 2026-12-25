// Armazém (meta, fora do engine): regras puras de compra, venda, fusão e recompensa. Sem DOM; main.js só desenha e chama.
// Todas devolvem { st, cost|gain } ou { why }; quem chama debita/credita o Banco (como em colecao.js).
import { ECO } from '../content/economy.js';
import { DECKS } from '../content/decks.js';
import { hashSeed, int, shuffle } from '../engine/rng.js';
import { grantCard, grantDeck, freeCount, ownsDeck, temCampo, unlockedDeck } from './colecao.js';

const edit = (st, f) => { const o = structuredClone(st); f(o); return o; };
export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10);

// ---- Baralheiro ----
export function canBuyDeck(st, id, bal, bosses) {
  if (!ECO.DECK_PRICE[id] || !DECKS[id]) return 'nosale';
  if (ownsDeck(st, id)) return 'owned';
  if (!unlockedDeck(st, id, bosses)) return 'locked';
  return bal < ECO.DECK_PRICE[id] ? 'coins' : '';
}
export function buyDeck(st, id, bal, bosses) {
  const why = canBuyDeck(st, id, bal, bosses);
  return why ? { why } : { st: grantDeck(st, id), cost: ECO.DECK_PRICE[id] };
}

// ---- Ourives ----
// vitrine do dia: ECO.OURIVES_STOCK ofertas sorteadas da lista de preços, iguais para todos na mesma data UTC
export function stock(day) {
  const r = { rng: hashSeed('OURIVES-' + day) }, ids = Object.keys(ECO.CARD_PRICE);
  return Array.from({ length: ECO.OURIVES_STOCK }, () => ids[int(r, ids.length)]);
}
export const price = (st, id) => Math.round(ECO.CARD_PRICE[id] * (1 + ECO.PRICE_STEP_COPY * (st.bought[id] | 0)));
export const boughtToday = (st, day) => (st.day.d === day ? st.day.n : 0);
export function canBuyCard(st, id, bal, day) {
  if (!stock(day).includes(id)) return 'stock';
  if (boughtToday(st, day) >= ECO.OURIVES_DAILY) return 'limit';
  return bal < price(st, id) ? 'coins' : '';
}
export function buyCard(st, id, bal, day) {
  const why = canBuyCard(st, id, bal, day), cost = why || price(st, id);
  if (why) return { why };
  const n = boughtToday(st, day) + 1;
  return { st: edit(grantCard(st, id), o => { o.bought[id] = (o.bought[id] | 0) + 1; o.day = { d: day, n }; }), cost };
}
// fusão: FUSE_N cópias LIVRES (fora dos espaços) viram 1 versão +
export const canFuse = (st, id) => (!ECO.FUSE[id] ? 'nofuse' : freeCount(st, id) < ECO.FUSE_N ? 'free' : '');
export function fuse(st, id) {
  const why = canFuse(st, id);
  return why ? { why } : { st: edit(grantCard(st, ECO.FUSE[id]), o => { o.cards[id] -= ECO.FUSE_N; }) };
}

// ---- Brechó ----
export const sellPrice = id => Math.floor((ECO.CARD_PRICE[id] ?? Object.entries(ECO.FUSE).reduce((a, [b, f]) => (f === id ? ECO.CARD_PRICE[b] * ECO.FUSE_VALUE : a), 0)) * ECO.BRECHO_PCT);
export function sell(st, id) {
  if (freeCount(st, id) < 1) return { why: 'free' };
  return { st: edit(st, o => { o.cards[id]--; }), gain: sellPrice(id) };
}

// ---- Tipógrafo: versos só de enfeite ----
export function buyBack(st, id, bal) {
  if (!ECO.BACK_PRICE[id]) return { why: 'nosale' };
  if (st.backs.own.includes(id)) return { why: 'owned' };
  if (bal < ECO.BACK_PRICE[id]) return { why: 'coins' };
  return { st: edit(st, o => { o.backs.own.push(id); if (o.pend && !choicesOf(o, o.pend).length) proxima(o); }), cost: ECO.BACK_PRICE[id] };
}
// equipa; tocar no equipado volta ao verso do baralho
export const equipBack = (st, id) => (st.backs.own.includes(id) ? edit(st, o => { o.backs.eq = o.backs.eq === id ? '' : id; }) : st);
// campos da partida: os à venda e o prêmio (Dona Risca). Equipar o que já está em uso volta ao chão da rua
export function buyField(st, id, bal) {
  if (!Object.hasOwn(ECO.FIELD_PRICE, id)) return { why: 'nosale' };
  if (temCampo(st, id)) return { why: 'owned' };
  if (bal < ECO.FIELD_PRICE[id]) return { why: 'coins' };
  return { st: edit(st, o => { o.campos.push(id); }), cost: ECO.FIELD_PRICE[id] };
}
export const equipField = (st, id) => (temCampo(st, id) ? edit(st, o => { o.campo = o.campo === id ? '' : id; }) : st);

// ---- Recompensa da 1ª vitória sobre uma Velha ----
// 3 especiais distintas, sorteadas por pesos; a semente (Velha + seed da partida) não muda ao recarregar
// Dona Risca dá verso em vez de carta: a ordem de todos os versos à venda sai da semente, e valem os 3 primeiros que faltam ao jogador
export function rewardChoices(boss, seed, own = []) {
  const r = { rng: hashSeed(`REWARD-${boss}-${seed}`) };
  if (boss === 'risca') return shuffle(r, Object.keys(ECO.BACK_PRICE)).filter(id => !own.includes(id)).slice(0, ECO.REWARD_N);
  const w = { ...ECO.REWARD_W }, out = [];
  while (out.length < ECO.REWARD_N && Object.keys(w).length) {
    let x = int(r, Object.values(w).reduce((a, b) => a + b, 0));
    const id = Object.keys(w).find(k => (x -= w[k]) < 0);
    out.push(id); delete w[id];
  }
  return out;
}
const choicesOf = (st, p) => rewardChoices(p.boss, p.seed, st.backs.own);
const proxima = o => { do o.pend = (o.pq || []).shift() || null; while (o.pend && !choicesOf(o, o.pend).length); }; // pula a que não tem mais o que dar
// registra a recompensa pendente (uma só: a 1ª vitória sobre aquela Velha)
// se já houver uma pendente, a nova entra na fila (pq) para não se perder
export const setPending = (st, boss, seed) => edit(st, o => { const p = { boss, seed: String(seed) }; if (!choicesOf(o, p).length) return; if (o.pend) o.pq = [...(o.pq || []), p]; else o.pend = p; });
export function claim(st, id) {
  if (!st.pend || !choicesOf(st, st.pend).includes(id)) return st;
  return edit(st.pend.boss === 'risca' ? st : grantCard(st, id), o => { if (st.pend.boss === 'risca') o.backs.own.push(id); proxima(o); });
}
