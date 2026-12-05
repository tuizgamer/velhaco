// Módulo SpacetimeDB do VELHACO: banco + regras de servidor + tempo real.
// O servidor NÃO confia em pontuação vinda do cliente: ele recebe seed + ações e refaz a
// partida com o mesmo engine do jogo (src/engine). Pontuação forjada não passa.
import { schema, table, t, SenderError } from 'spacetimedb/server';
import { replay, isOver, dailySeed, ENGINE_VERSION } from '../../src/engine/index.js';

const MAX_ACTIONS_JSON = 100_000; // ~2 KB por partida normal; corta abuso
const DAY_US = 86_400_000_000n;

// ---------- tabelas ----------
// public: true = qualquer cliente pode assinar. Privadas: só reducers e o dono do banco (admin).

const player = table({ name: 'player', public: true }, {
  identity: t.identity().primaryKey(),
  nick: t.string(),
  online: t.bool(),
  created_at: t.timestamp(),
  last_seen: t.timestamp(),
});

// partida completa com replay (privada: as ações ficam só para validação e admin)
const game_run = table({ name: 'game_run' }, {
  id: t.u64().primaryKey().autoInc(),
  player: t.identity().index('btree'),
  seed: t.string(),
  mode: t.string(),           // 'free' | 'daily'
  day: t.string(),            // AAAA-MM-DD (UTC) do envio
  engine_version: t.string(),
  actions: t.string(),        // JSON da lista de ações
  score: t.u32(),
  blind: t.u8(),              // fase alcançada (0–4)
  won: t.bool(),
  mods: t.string(),           // JSON dos modificadores comprados
  moves_used: t.u32(),
  created_at: t.timestamp(),
});

// vitrine pública do ranking (sem o replay)
const score_entry = table({ name: 'score_entry', public: true }, {
  run_id: t.u64().primaryKey(),
  player: t.identity(),
  nick: t.string(),
  mode: t.string(),
  day: t.string().index('btree'),
  score: t.u32(),
  blind: t.u8(),
  won: t.bool(),
  created_at: t.timestamp(),
});

// telemetria anônima de jogo (privada; lida pelo painel admin)
const event = table({ name: 'event' }, {
  id: t.u64().primaryKey().autoInc(),
  player: t.identity(),
  kind: t.string(),
  data: t.string(),
  created_at: t.timestamp(),
});

const spacetimedb = schema({ player, game_run, score_entry, event });
export default spacetimedb;

// ---------- utilitários (não exportados) ----------
const dayOf = (us: bigint) => new Date(Number(us / 1000n)).toISOString().slice(0, 10);

// ---------- ciclo de vida ----------
export const onConnect = spacetimedb.clientConnected(ctx => {
  const p = ctx.db.player.identity.find(ctx.sender);
  if (p) {
    ctx.db.player.identity.update({ ...p, online: true, last_seen: ctx.timestamp });
  } else {
    ctx.db.player.insert({
      identity: ctx.sender,
      nick: 'anon-' + ctx.sender.toHexString().slice(0, 6),
      online: true,
      created_at: ctx.timestamp,
      last_seen: ctx.timestamp,
    });
  }
});

export const onDisconnect = spacetimedb.clientDisconnected(ctx => {
  const p = ctx.db.player.identity.find(ctx.sender);
  if (p) ctx.db.player.identity.update({ ...p, online: false, last_seen: ctx.timestamp });
});

// ---------- reducers (chamados pelo jogo) ----------
export const set_nick = spacetimedb.reducer({ nick: t.string() }, (ctx, { nick }) => {
  const n = nick.trim();
  if (n.length < 2 || n.length > 16 || !/^[\p{L}\p{N}_ .-]+$/u.test(n)) throw new SenderError('apelido inválido (2–16 letras/números)');
  const p = ctx.db.player.identity.find(ctx.sender);
  if (!p) throw new SenderError('jogador não encontrado');
  ctx.db.player.identity.update({ ...p, nick: n });
});

export const submit_run = spacetimedb.reducer(
  { seed: t.string(), mode: t.string(), actions: t.string() },
  (ctx, { seed, mode, actions }) => {
    if (actions.length > MAX_ACTIONS_JSON) throw new SenderError('replay grande demais');
    const now = ctx.timestamp.microsSinceUnixEpoch;
    const today = dayOf(now);

    if (mode === 'daily') {
      // aceita o dia anterior para quem terminou perto da meia-noite UTC
      if (seed !== dailySeed(today) && seed !== dailySeed(dayOf(now - DAY_US))) throw new SenderError('seed do desafio diário inválida');
      for (const e of ctx.db.score_entry.day.filter(today))
        if (e.mode === 'daily' && e.player.isEqual(ctx.sender)) throw new SenderError('desafio diário já enviado hoje');
    } else if (mode !== 'free') {
      throw new SenderError('modo inválido');
    }

    let list: unknown;
    try { list = JSON.parse(actions); } catch { throw new SenderError('JSON inválido'); }
    if (!Array.isArray(list)) throw new SenderError('ações devem ser uma lista');

    let result;
    try { result = replay(seed, list); } catch (e) { throw new SenderError('replay inválido: ' + (e as Error).message); }
    if (!isOver(result)) throw new SenderError('a partida ainda não terminou');

    const p = ctx.db.player.identity.find(ctx.sender);
    const row = ctx.db.game_run.insert({
      id: 0n, player: ctx.sender, seed, mode, day: today, engine_version: ENGINE_VERSION,
      actions, score: result.score, blind: result.blind, won: result.phase === 'victory',
      mods: JSON.stringify(result.mods), moves_used: list.length, created_at: ctx.timestamp,
    });
    ctx.db.score_entry.insert({
      run_id: row.id, player: ctx.sender, nick: p ? p.nick : 'anon', mode, day: today,
      score: result.score, blind: result.blind, won: row.won, created_at: ctx.timestamp,
    });
  },
);

// shortcut: sem limite de taxa; se houver abuso, guardar contagem por jogador/minuto e recusar
export const log_event = spacetimedb.reducer({ kind: t.string(), data: t.string() }, (ctx, { kind, data }) => {
  if (!kind || kind.length > 32 || data.length > 1000) throw new SenderError('evento inválido');
  ctx.db.event.insert({ id: 0n, player: ctx.sender, kind, data, created_at: ctx.timestamp });
});
