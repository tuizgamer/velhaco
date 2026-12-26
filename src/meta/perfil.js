// Perfil do jogador no aparelho: coleção, Números, Banco, Velhas vencidas e a partida em curso. É o único lugar que junta tudo e grava.
// As chaves são as da v0.15.0 (velhaco.*), para o progresso antigo continuar valendo. A partida salva é nova: semente + opções + ações.
import { ENGINE_VERSION, createRun, replay, isOver } from '../engine/index.js';
import { BOSSES, bossById } from '../content/bosses.js';
import * as COL from './colecao.js';
import * as NUM from './numeros.js';
import * as CON from './conquistas.js';
import * as ARM from './armazem.js';

const BANCO = 'velhaco.bank', VELHAS = 'velhaco.bosses', JOGOU = 'velhaco.played', PARTIDA = 'velhaco.partida';
export const ler = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const gravar = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* armazenamento bloqueado: vale só até fechar */ } };
const json = k => { try { return JSON.parse(ler(k)); } catch { return null; } };

let col = COL.load(), num = NUM.load();
if (!col.nw && num.g.won) col = { ...col, nw: 1 }; // já tinha vencido antes de existir a Ladeira

export const colecao = () => col;
export function guardarColecao(s) { if (s !== col) { col = s; try { COL.save(col); } catch { /* bloqueado */ } } }
export const numeros = () => num;
export function guardarNumeros(s) { if (s !== num) { num = s; try { NUM.save(num); } catch { /* bloqueado */ } } }
export const ver = (tipo, ids) => guardarNumeros(ids.reduce((a, id) => NUM.see(a, tipo, id), num)); // o Compêndio passa a mostrar
let saldo = Number(ler(BANCO));
saldo = Number.isSafeInteger(saldo) && saldo > 0 ? saldo : 0;
export const banco = () => saldo;
export function guardarBanco(n) { saldo = Math.max(0, n); gravar(BANCO, String(saldo)); }
export const velhas = () => { // só ids conhecidos; Dona Risca só vale com as 6 Velhas ganhas
  const a = json(VELHAS), l = Array.isArray(a) ? BOSSES.map(b => b.id).filter(id => a.includes(id)) : [];
  return l.length === BOSSES.length && a.includes('risca') ? [...l, 'risca'] : l;
};
const semConta = velhas().filter(id => !num.bosses[id].h); // vencida e sem vitória nos Números (apagados antes de existirem os capítulos): vale 1
if (semConta.length) { num = structuredClone(num); for (const id of semConta) num.bosses[id].h = 1; }
export const jogou = () => ler(JOGOU) === '1';
export const temPresente = () => COL.presente(col, velhas().length); // o Pitaco espera no menu com o baralho Fé
export const travaFe = () => (temPresente() ? 'dk.lock.fe2' : 'dk.lock.fe'); // por que o Fé ainda não é do jogador

// ---- partida ----
const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const semente = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => ALFA[b % 62]).join('');
export const optsDe = r => ({ boss: r.boss, map: !!r.map, deck: r.deckId, specials: r.specials, lad: r.lad, endless: r.endless, pool: r.pool || undefined, passiva: r.passiva || undefined });
let t0 = Date.now(), antes = 0; // tempo de jogo: desta sessão e das anteriores
const tempo = () => antes + Date.now() - t0;

// modo: 'normal' (mapa da 2ª partida em diante), 'infinita' ou o id de uma Velha (Desafio)
export function novaPartida(modo, lad = 0) {
  const velha = partidaSalva();
  if (velha) guardarNumeros(NUM.record(num, velha, 'abandon', { ms: antes, day: ARM.utcDay() }));
  const base = { ...COL.deckOpts(col), ...CON.poolOpts(col), passiva: col.passiva };
  const o = modo === 'normal' ? { map: jogou(), lad: Math.min(lad, COL.ladMax(col, col.sel)) } : modo === 'infinita' ? { map: true, endless: true } : { boss: modo };
  return comecar({ ...base, ...o });
}
export function comecar(opts) { // também serve para tentar de novo com as mesmas opções
  const run = createRun(semente(), opts);
  guardarNumeros(NUM.start(num, run));
  t0 = Date.now();
  antes = 0;
  guardarPartida(run);
  return run;
}
export function guardarPartida(run) {
  if (run.tutorial || run.dev) return;
  gravar(PARTIDA, isOver(run) ? null : JSON.stringify({ v: ENGINE_VERSION, seed: run.seed, opts: optsDe(run), actions: run.actions, ms: tempo(), coins: COL.banks(run) ? run.coins : 0 }));
}
// partida salva em outra versão das regras: não dá para refazer. Ela sai do aparelho e os Tostões que tinha vão para o Banco. Devolve { coins } para o aviso, ou null se não há
export function fecharPartidaAntiga() {
  const p = json(PARTIDA);
  if (!p || typeof p.v !== 'string' || p.v === ENGINE_VERSION) return null;
  const coins = Number.isSafeInteger(p.coins) && p.coins > 0 ? p.coins : 0; // salvas até a 1.16.0 não guardavam o saldo
  gravar(PARTIDA, null);
  if (coins) { guardarBanco(saldo + coins); guardarNumeros(NUM.coin(num, 'run', coins)); }
  return { coins };
}
// refaz a partida pelas ações: um arquivo mexido ou de outra versão das regras não vale
export function partidaSalva() {
  const p = json(PARTIDA);
  if (!p || p.v !== ENGINE_VERSION || typeof p.seed !== 'string' || !Array.isArray(p.actions) || !p.opts || typeof p.opts !== 'object') return null;
  try {
    const o = p.opts, run = replay(p.seed.slice(0, 40), p.actions, { ...o, boss: bossById(o.boss) ? o.boss : null, specials: Array.isArray(o.specials) ? o.specials : [] });
    if (isOver(run)) return null;
    t0 = Date.now();
    antes = Number.isSafeInteger(p.ms) && p.ms > 0 ? p.ms : 0;
    return run;
  } catch { return null; }
}

// fim da partida, uma vez só por partida: Banco, Números, Ladeira, Velha vencida, Caos, conquistas e Trapaças liberadas
const fechadas = new WeakMap();
export function encerrar(run) {
  if (fechadas.has(run)) return fechadas.get(run);
  const nada = { ach: [], unl: [], coins: 0, guardou: 0, caos: false };
  if (run.tutorial || run.dev || !isOver(run)) return nada;
  const venceu = run.phase === 'victory', fim = venceu ? 'win' : 'loss', guardou = COL.banks(run) ? run.coins : 0;
  guardarNumeros(NUM.coin(NUM.record(num, run, fim, { ms: tempo(), day: ARM.utcDay() }), 'run', guardou));
  if (venceu) guardarColecao(COL.recordWin(col, run));
  let caos = false;
  if (venceu && run.boss && !velhas().includes(run.boss)) {
    gravar(VELHAS, JSON.stringify([...velhas(), run.boss]));
    guardarColecao(ARM.setPending(col, run.boss, run.seed)); // carta especial; da Dona Risca, um verso
    const u = COL.unlockDecks(col, velhas().length);
    caos = u !== col;
    guardarColecao(u);
  }
  const g = CON.finish(col, run, fim, velhas().length);
  guardarColecao(g.st);
  guardarBanco(saldo + guardou + g.coins);
  if (!run.boss) gravar(JOGOU, '1');
  gravar(PARTIDA, null);
  const r = { ach: g.ach, unl: g.unl, coins: g.coins, guardou, caos };
  fechadas.set(run, r);
  return r;
}
