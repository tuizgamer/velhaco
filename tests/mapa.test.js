import { describe, it, expect } from 'vitest';
import { createRun, apply, endTurn, replay, rulesOf, bossOf, hardTarget, phaseTarget, evOk } from '../src/engine/index.js';
import * as R from '../src/content/rules.js';
import { BOSSES } from '../src/content/bosses.js';
import { STOPS } from '../src/content/events.js';

const M = { map: true };
// vence a fase atual pelo caminho normal (fim de jogada com a meta batida)
const win = run => { run.score = run.target; return endTurn(run); };
const stops = Object.keys(STOPS);
// segue o mapa sempre pela 1ª opção (eventos: seguir; Mascate: sair) até a próxima fase de jogo
const skip = r => { while (['map', 'event', 'shop'].includes(r.phase)) apply(r, r.phase === 'map' ? { t: 'go', no: 0 } : r.phase === 'event' ? { t: 'ev', o: -1 } : { t: 'next' }); };
// robô guloso: joga de verdade (sem mexer no estado) a jogada que mais pontua; usado para ter ações reais no replay
const bot = r => {
  while (r.phase === 'play') {
    let best = null;
    r.hand.forEach((c, h) => { if (c.a && c.a !== 'pedra') return; r.board.forEach((b, i) => { if (b) return; const x = structuredClone(r); apply(x, { t: 'place', h, i }); const sc = x.score + (x.phase !== 'play' ? 1e6 : 0); if (!best || sc > best.sc) best = { sc, h, i }; }); });
    if (!best) { if (!apply(r, { t: 'discard', h: 0 })) return; continue; }
    apply(r, { t: 'place', h: best.h, i: best.i });
  }
};
// partida de mapa em que o robô vence a fase 1 de verdade
const real = () => { for (let i = 0; i < 400; i++) { const r = createRun('B' + i, M); bot(r); if (r.phase === 'map') return r; } throw new Error('robô não venceu'); };
// 1ª parada que satisfaz f (procura uma seed), e as opções
const seedWith = (pred, o = M) => { for (let i = 0; i < 300; i++) { const r = createRun('M' + i, o); if (pred(r)) return r; } throw new Error('sem seed'); };

describe('mapa: geração', () => {
  it('desligado por padrão e no desafio de Velha', () => {
    expect(createRun('A').map).toBeUndefined();
    expect(createRun('A', { boss: 'gelo', map: true }).map).toBeUndefined();
  });
  it('determinístico por seed; andar 0 normal, andar 7 Velha final, 2 paradas distintas', () => {
    const a = createRun('S1', M).map;
    expect(createRun('S1', M).map).toEqual(a);
    expect(createRun('S2', M).map).not.toEqual(a);
    expect(a.phases).toHaveLength(8);
    expect(a.stops).toHaveLength(7);
    expect(a.phases[0]).toEqual([{ k: 'normal' }]);
    expect(a.phases[7]).toEqual([{ k: 'velha', boss: expect.any(String) }]);
    for (let i = 0; i < 40; i++) {
      const m = createRun('G' + i, M).map;
      m.stops.forEach(s => { expect(s[0]).not.toBe(s[1]); s.forEach(k => expect(stops).toContain(k)); });
      expect(m.phases[1]).toHaveLength(1); // difícil só a partir do andar 2
      m.phases.slice(1, 7).forEach(f => f.length === 2 && expect(f[1]).toMatchObject({ k: 'dificil' }) && expect(BOSSES.map(b => b.id)).toContain(f[1].boss));
    }
    expect(Array.from({ length: 40 }, (_, i) => createRun('G' + i, M).map.phases.slice(2, 7).flat().filter(n => n.k === 'dificil').length).some(n => n > 0)).toBe(true);
  });
});

describe('mapa: o Mascate no 1º intervalo (VEL-73)', () => {
  it('está sempre entre as 2 paradas do 1º, e não em todos os outros', () => {
    for (const o of [M, { endless: true }]) {
      const ms = Array.from({ length: 100 }, (_, i) => createRun('L' + i, o).map);
      expect(ms.every(m => m.stops[0].includes('mascate') && m.stops[0][0] !== m.stops[0][1])).toBe(true);
      expect(ms.some(m => !m.stops[1].includes('mascate'))).toBe(true);
    }
  });
});

describe('mapa: fluxo e validação', () => {
  it('vencer leva ao mapa; go inválido devolve null', () => {
    const r = createRun('F1', M);
    expect(apply(r, { t: 'go', no: 0 })).toBeNull(); // ainda em play
    win(r);
    expect(r.phase).toBe('map');
    expect(r.map.step).toBe('stop');
    for (const no of [-1, 2, 1.5, '0', undefined]) expect(apply(r, { t: 'go', no })).toBeNull();
    expect(apply(r, { t: 'ev', o: 0 })).toBeNull();
    expect(apply(r, { t: 'next' })).toBeNull();
  });
  it('mascate: next volta ao mapa e go escolhe a fase', () => {
    const r = seedWith(x => x.map.stops[0].includes('mascate') && x.map.phases[1].length);
    win(r);
    expect(apply(r, { t: 'go', no: r.map.stops[0].indexOf('mascate') })).not.toBeNull();
    expect(r.phase).toBe('shop');
    apply(r, { t: 'next' });
    expect(r.phase).toBe('map');
    expect(r.map.step).toBe('phase');
    expect(apply(r, { t: 'go', no: 1 })).toBeNull(); // andar 1 só tem 1 nó
    apply(r, { t: 'go', no: 0 });
    expect(r.phase).toBe('play');
    expect(r.blind).toBe(1);
    expect(r.target).toBe(R.TARGETS[1]);
  });
  it('tesouro só dá carta de Família que o baralho tem', () => {
    let vistas = 0;
    for (let i = 0; i < 60; i++) {
      const r = createRun('TS' + i, { map: true, deck: 'mono' }), antes = r.deck.length;
      win(r);
      r.map.stops[0] = ['tesouro', 'mascate'];
      apply(r, { t: 'go', no: 0 });
      if (r.deck.length <= antes - 1) continue;
      vistas++;
      expect(r.deck.every(c => !c.s || ['R', 'B'].includes(c.c))).toBe(true);
    }
    expect(vistas).toBeGreaterThan(5);
  });
  it('a Velha da fase 8 nunca é pulada, e a meta dela sobe para quem chega com pontos de sobra', () => {
    const [T7, T8] = R.TARGETS.slice(6), r = createRun('V8', { map: true });
    r.score = 9000;
    endTurn(r);
    expect([r.phase, r.blind, r.gains.pulo]).toEqual(['shop', 6, 6]);
    while (r.phase === 'shop') apply(r, { t: 'next' });
    const meta = 9000 + (T8 - T7) / 2;
    expect(phaseTarget(r, 7)).toBe(meta); // o mapa mostra a mesma meta
    apply(r, { t: 'go', no: 0 });
    expect([r.phase, r.blind, r.target, !!bossOf(r)]).toEqual(['play', 7, meta, true]);
    r.score = 9500;
    expect(phaseTarget(r, 7)).toBe(meta); // não sobe durante a fase
    r.score = meta;
    endTurn(r);
    expect(r.phase).toBe('victory');
  });
  it('tesouro dá Molde ou carta especial e segue para a fase', () => {
    const r = seedWith(x => x.map.stops[0].includes('tesouro'));
    const n = r.deck.length;
    win(r);
    apply(r, { t: 'go', no: r.map.stops[0].indexOf('tesouro') });
    expect(r.phase).toBe('map');
    expect(r.map.step).toBe('phase');
    const [it] = r.map.res;
    if (it.k === 'lv') expect(Object.values(r.lv).reduce((a, b) => a + b)).toBe(1);
    else { expect(r.deck).toHaveLength(n + 1); expect(r.deck.filter(c => c.e).length).toBe(5); }
  });
});

// vai até a 1ª parada do tipo e devolve a partida parada no evento
const toStop = (k, pred = () => 1) => { const r = seedWith(x => x.map.stops[0].includes(k) && pred(x)); win(r); apply(r, { t: 'go', no: r.map.stops[0].indexOf(k) }); return r; };
const toEvent = id => { for (let i = 0; i < 300; i++) { const r = createRun('E' + i, M); if (!r.map.stops[0].includes('evento')) continue; win(r); apply(r, { t: 'go', no: r.map.stops[0].indexOf('evento') }); if (r.ev === id) return r; } throw new Error(id); };

describe('mapa: eventos', () => {
  it('ev inválido: opção fora da faixa ou não liberada', () => {
    const r = toEvent('troca'); // sem Trapaças: opções 0 e 1 travadas
    expect(evOk(r, 0)).toBe(false);
    for (const o of [0, 1, 2, -2, 0.5]) expect(apply(r, { t: 'ev', o })).toBeNull();
    expect(apply(r, { t: 'ev', o: -1 })).not.toBeNull(); // seguir sempre vale
    expect(r.phase).toBe('map');
  });
  it('Troca: dá a Trapaça mais barata por T$8', () => {
    const r = toEvent('troca');
    r.mods.push({ id: 'plus', paid: 6, fin: 'base' }, { id: 'sym', paid: 3, fin: 'base' });
    const c = r.coins;
    apply(r, { t: 'ev', o: 0 });
    expect(r.mods.map(m => m.id)).toEqual(['plus']);
    expect(r.coins).toBe(c + 8);
  });
  it('Ourives: uma numerada vira Dourada e -1 descarte na próxima fase', () => {
    const r = toEvent('ourives');
    const g = r.deck.filter(c => c.e === 'ouro').length;
    apply(r, { t: 'ev', o: 0 });
    expect(r.deck.filter(c => c.e === 'ouro').length).toBe(g + 1);
    apply(r, { t: 'go', no: 0 });
    expect(r.disc).toBe(R.DISCARDS - 1);
    win(r); skip(r);
    expect(r.disc).toBe(R.DISCARDS); // só vale uma vez
  });
  it('Afiador: paga T$4 e sobe um Molde; sem dinheiro é recusado', () => {
    const r = toEvent('afiador');
    r.coins = 3;
    expect(apply(r, { t: 'ev', o: 0 })).toBeNull();
    r.coins = 10;
    apply(r, { t: 'ev', o: 0 });
    expect(r.coins).toBe(6);
    expect(Object.values(r.lv).reduce((a, b) => a + b)).toBe(1);
  });
  it('Banco: +1 descarte na próxima fase ou +1 Molde à escolha', () => {
    const a = toStop('banco');
    expect(a.ev).toBe('banco');
    expect(apply(a, { t: 'ev', o: 5 })).toBeNull();
    apply(a, { t: 'ev', o: 0 });
    apply(a, { t: 'go', no: 0 });
    expect(a.disc).toBe(R.DISCARDS + 1);
    const b = toStop('banco');
    apply(b, { t: 'ev', o: 2 }); // T
    expect(b.lv).toEqual({ Linha: 0, T: 1, Quadrado: 0, Z: 0 });
  });
});

describe('mapa: fase difícil e Velha final', () => {
  const hardRun = () => { // anda por mascate/qualquer parada até uma fase difícil
    const r = seedWith(x => x.map.phases[2].length === 2 && x.map.stops[0].includes('tesouro') && x.map.stops[1].includes('tesouro'));
    win(r); apply(r, { t: 'go', no: r.map.stops[0].indexOf('tesouro') }); apply(r, { t: 'go', no: 0 });
    win(r); apply(r, { t: 'go', no: r.map.stops[1].indexOf('tesouro') });
    return r;
  };
  it('meta +30 % do degrau, Velha só nesta fase, +T$5 na vitória', () => {
    const r = hardRun();
    apply(r, { t: 'go', no: 1 });
    const boss = r.map.phases[2][1].boss;
    expect(r.target).toBe(hardTarget(2));
    expect(r.target).toBe(580 + Math.round(0.3 * (580 - 270)));
    expect(bossOf(r)).toBe(boss);
    expect(r.pboss).toBe(boss);
    expect(r.boss).toBeNull();
    if (boss === 'pressa') expect(r.moves).toBe(R.MOVES / 2);
    if (boss === 'reta') expect(rulesOf(r).noDiag).toBe(true);
    const c = r.coins;
    win(r);
    expect(r.gains.extra).toBe(5);
    expect(r.coins - c).toBe(r.gain);
    expect(r.gain).toBe(4 + r.gains.moves + r.gains.interest + 5);
    skip(r); // próxima fase normal: a Velha some
    expect(bossOf(r)).toBeNull();
    expect(r.target).toBe(R.TARGETS[3]);
    expect(r.moves).toBe(R.MOVES);
  });
  it('fase normal sem Velha; gelo de uma fase difícil some na seguinte', () => {
    const r = createRun('N1', M);
    expect(bossOf(r)).toBeNull();
    r.pboss = 'gelo'; r.board[4] = { x: 1 }; r.board[5] = { x: 1, a: 'pedra' };
    win(r); skip(r);
    expect(r.board.filter(c => c && c.x && !c.a)).toHaveLength(0);
    expect(r.board.filter(c => c && c.a === 'pedra')).toHaveLength(1);
  });
  it('desafio de Velha continua igual', () => {
    const r = createRun('B1', { boss: 'reta' });
    expect(bossOf(r)).toBe('reta');
    expect(rulesOf(r).noDiag).toBe(true);
  });
  it('fase 8 é a Velha final (meta normal) e vencê-la dá vitória', () => {
    const r = createRun('V1', M);
    for (let f = 0; f < 7; f++) { win(r); skip(r); }
    expect(r.blind).toBe(7);
    expect(r.pboss).toBe(r.map.phases[7][0].boss);
    expect(r.target).toBe(R.TARGETS[7]);
    win(r);
    expect(r.phase).toBe('victory');
  });
});

describe('mapa: replay', () => {
  it('replay reproduz uma partida de mapa (go, ev, next, jogadas)', () => {
    const r = real();
    skip(r); // escolhe parada e fase com ações reais
    bot(r); // joga a fase 2 de verdade (vence ou perde)
    expect(r.actions.some(a => a.t === 'go')).toBe(true);
    expect(replay(r.seed, r.actions, M)).toEqual(r);
    expect(() => replay(r.seed, r.actions)).toThrow(); // sem opts do mapa as ações go não valem
  });
});
