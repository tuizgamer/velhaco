import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apply, endTurn } from '../src/engine/index.js';
import { TUTORIAL, TUTORIAL_RUN } from '../src/content/tutorial.js';
import { createRun } from '../src/engine/index.js';

// cada teste começa com um aparelho vazio
let P, guarda;
beforeEach(async () => {
  guarda = new Map();
  vi.stubGlobal('localStorage', { getItem: k => guarda.get(k) ?? null, setItem: (k, v) => guarda.set(k, String(v)), removeItem: k => guarda.delete(k) });
  vi.resetModules();
  P = await import('../src/meta/perfil.js');
});

describe('perfil: partida salva', () => {
  it('salva as ações e refaz a mesma partida', () => {
    const r = P.novaPartida('normal');
    apply(r, { t: 'discard', h: 0 });
    P.guardarPartida(r);
    expect(P.partidaSalva()).toEqual(r);
  });
  it('arquivo mexido, de outra versão ou quebrado não vale', () => {
    P.novaPartida('normal');
    const bom = JSON.parse(guarda.get('velhaco.partida'));
    for (const ruim of [{ ...bom, v: '0' }, { ...bom, actions: [{ t: 'buy', o: 0 }] }, { ...bom, seed: 3 }, { ...bom, opts: null }, 7]) {
      guarda.set('velhaco.partida', JSON.stringify(ruim));
      expect(P.partidaSalva()).toBeNull();
    }
    guarda.set('velhaco.partida', '{');
    expect(P.partidaSalva()).toBeNull();
  });
  it('treino e partida de teste não são salvos', () => {
    P.guardarPartida({ tutorial: true });
    P.guardarPartida({ dev: true });
    expect(guarda.has('velhaco.partida')).toBe(false);
  });
});

describe('perfil: fim da partida', () => {
  const vencer = r => { r.blind = 7; r.score = 1e6; r.coins = 12; endTurn(r); return r; };
  it('vence a Velha: Banco, letra, recompensa pendente, e só uma vez', () => {
    const r = vencer(P.novaPartida('gelo'));
    expect(r.phase).toBe('victory');
    const p = P.encerrar(r), saldo = P.banco();
    expect(p.guardou).toBe(12);
    expect(saldo).toBeGreaterThanOrEqual(12);
    expect(P.velhas()).toEqual(['gelo']);
    expect(P.colecao().pend.boss).toBe('gelo');
    expect(P.encerrar(r)).toBe(p);
    expect(P.banco()).toBe(saldo);
    expect(P.partidaSalva()).toBeNull();
  });
  it('vence Dona Risca: grava a Velha, mas não deixa carta pendente', () => {
    guarda.set('velhaco.bosses', JSON.stringify(['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada']));
    const r = vencer(P.novaPartida('risca'));
    expect(r.boss).toBe('risca');
    P.encerrar(r);
    expect(P.velhas()).toEqual(['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca']);
    expect(P.colecao().pend).toBeNull();
    expect(P.colecao().ach).toEqual(expect.arrayContaining(['velhas6', 'risca']));
    expect(P.partidaSalva()).toBeNull();
  });
  it('"risca" sem as 6 Velhas não conta, e uma partida salva dela volta', () => {
    guarda.set('velhaco.bosses', JSON.stringify(['gelo', 'risca']));
    expect(P.velhas()).toEqual(['gelo']);
    guarda.set('velhaco.bosses', JSON.stringify(['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'risca']));
    expect(P.velhas()).toHaveLength(5);
    const r = P.novaPartida('risca');
    expect(P.partidaSalva()).toEqual(r);
  });
  it('vitória normal abre a Ladeira, e a próxima partida tem mapa', () => {
    P.encerrar(vencer(P.novaPartida('normal')));
    expect(P.colecao().nw).toBe(1);
    expect(P.novaPartida('normal', 5)).toMatchObject({ lad: 1, phase: 'play' });
    expect(P.novaPartida('normal').map).toBeTruthy();
  });
  it('trocar de partida conta a anterior como abandonada', () => {
    P.novaPartida('normal');
    P.novaPartida('normal');
    expect(P.numeros().g.aband).toBe(1);
  });
});

describe('treino', () => {
  it('cada passo vale no motor, com as contas que a gralha diz', () => {
    const run = Object.assign(createRun('TREINO', { specials: [] }), structuredClone(TUTORIAL_RUN)), pontos = [];
    for (const s of TUTORIAL) {
      if (s.mao) run.hand = [...s.mao];
      if (s.mesa) run.board = [...s.mesa];
      const antes = run.score;
      if (s.go) expect(apply(run, { t: 'place', h: s.go[0], i: s.go[1] })).toBeTruthy();
      if (s.ds) expect(apply(run, { t: 'discard', h: 0 })).toBeTruthy();
      pontos.push(run.score - antes);
    }
    expect(pontos).toEqual([0, 0, 0, 33, 0, 120, 0, 0, 0, 0]);
    expect(run.board.every(c => !c)).toBe(true); // o Limpar tirou a carta que desceu
    expect(run.phase).toBe('play');
  });
});
