// Monte vazio: embaralha as cartas usadas. Nenhuma carta some nem se repete, e as melhoradas continuam.
import { expect, it } from 'vitest';
import { apply, createRun } from '../src/engine/index.js';

const chave = c => (c.a === 'wild' ? 'wild' : c.a === 'pedra' ? 'pedra' : [c.c, c.s, c.n, c.a, c.e].join());
const todas = r => [...r.deck, ...r.usadas, ...r.hand, ...r.board.filter(c => c && !(c.x && !c.a))].map(chave).sort();

it.each(['inicial', 'caos', 'fauna', 'fe'])('%s: o baralho é o mesmo depois de dar várias voltas', deck => {
  const r = createRun('MONTE', { deck, boss: 'gelo', specials: ['ouro', 'vidro', 'pedra'] });
  r.deck.push({ c: 'R', s: 'circ', n: 7, e: 'ouro+' }); // ganha no Tesouro
  const antes = todas(r);
  let voltas = 0;
  for (let k = 0; k < 400; k++) {
    Object.assign(r, { phase: 'play', moves: 9, disc: 9, target: 1e9 });
    const monte = r.deck.length, limpar = r.hand.findIndex(c => c.a === 'clear'), vaga = r.board.indexOf(null), cheia = r.board.findIndex(c => c);
    const h = r.hand.findIndex(c => c.a !== 'clear');
    const ok = k % 5 === 0 ? apply(r, { t: 'discard', h: 0 })
      : limpar >= 0 && cheia >= 0 ? apply(r, { t: 'place', h: limpar, i: cheia })
        : h >= 0 && vaga >= 0 ? apply(r, { t: 'place', h, i: vaga, wc: 'R' }) : apply(r, { t: 'discard', h: 0 });
    expect(ok).toBeTruthy();
    if (r.deck.length > monte) voltas++;
    expect(todas(r)).toEqual(antes);
  }
  expect(voltas).toBeGreaterThan(1);
});
