// Conquistas e desbloqueio de Trapaças (meta, fora do engine). Funções puras sobre a coleção (colecao.js); quem chama credita os T$ no Banco.
// Só uma partida TERMINADA (vitória ou derrota) dá algo; abandonada, tutorial e DEV não. Cada conquista/Trapaça sai uma única vez.
import { ACH, TIERS } from '../content/conquistas.js';
import { MOD_LOCKS, MODS_LOCK } from '../content/desbloqueios.js';
import { MODS } from '../content/mods.js';

const edit = (st, f) => { const o = structuredClone(st); f(o); return o; };
const nat = x => (Number.isInteger(x) && x >= 0 ? x : 0);
export const achById = id => ACH.find(a => a.id === id);
export const coinsOf = id => TIERS[achById(id)?.tier] | 0;
const ctxOf = (run, win, bosses) => ({ run, win, bosses: nat(bosses) });

// conquistas cuja condição já vale neste estado de partida (e que ainda não foram ganhas, se vier a coleção)
export const earned = (run, win, bosses, col) => (!run || run.tutorial || run.dev ? [] : ACH.filter(a => a.ok && a.ok(ctxOf(run, win, bosses)) && !col?.ach.includes(a.id)).map(a => a.id));
// marcos de Trapaça que valem agora e ainda não estão liberados
export const unlocking = (run, win, bosses, col) => (!run || run.tutorial || run.dev ? [] : Object.keys(MOD_LOCKS).filter(id => !col.unl.includes(id) && MOD_LOCKS[id](ctxOf(run, win, bosses))));

const give = (o, id) => { // grava a conquista e o verso (se tiver); devolve os T$
  const a = achById(id);
  o.ach.push(id);
  if (a.verso && !o.backs.own.includes(a.verso)) o.backs.own.push(a.verso);
  return coinsOf(id);
};
// conquista avulsa (Fundir uma carta). { st, coins } ; coins = 0 se já tinha ou id desconhecido
export function grant(col, id) {
  if (!achById(id) || col.ach.includes(id)) return { st: col, coins: 0 };
  let coins = 0;
  return { st: edit(col, o => { coins = give(o, id); }), coins };
}
// fim de partida (chamar UMA vez por partida): outcome 'win' | 'loss'; qualquer outro ('abandon') não dá nada
export function finish(col, run, outcome, bosses) {
  const none = { st: col, ach: [], unl: [], coins: 0 };
  if (outcome !== 'win' && outcome !== 'loss') return none;
  const win = outcome === 'win', ach = earned(run, win, bosses, col), unl = unlocking(run, win, bosses, col);
  if (!ach.length && !unl.length) return none;
  let coins = 0;
  return { st: edit(col, o => { ach.forEach(id => { coins += give(o, id); }); o.unl.push(...unl); }), ach, unl, coins };
}
// Trapaças que o Mascate pode oferecer: as iniciais + as liberadas. Sem MODS_LOCK: sem opção (todas)
export const poolOf = col => MODS.filter(m => !Object.hasOwn(MOD_LOCKS, m.id) || col.unl.includes(m.id)).map(m => m.id).sort();
export const poolOpts = col => (MODS_LOCK ? { pool: poolOf(col) } : {});
export const locked = (col, id) => MODS_LOCK && Object.hasOwn(MOD_LOCKS, id) && !col.unl.includes(id);
