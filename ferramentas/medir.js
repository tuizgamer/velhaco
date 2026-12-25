// Robô que mede o equilíbrio: joga N partidas com mapa e escolhe, a cada carta, a jogada que mais pontua agora. Serve para comparar, não para prever uma pessoa.
// node ferramentas/medir.js [baralho=inicial] [n=300] [com=<id da Trapaça | lv:Linha | fin:holo>] [loja=1] [passiva=<id>] [boss=<id da Velha>] [lad=0]
// com = começa a partida com aquilo (Molde: 2 níveis) e, sem loja=1, não compra nada: mede a força de uma peça sozinha.
import { apply, createRun, findShapes, isOver, rulesOf, scoreShape } from '../src/engine/index.js';
import { modById } from '../src/content/mods.js';
import { DECKS } from '../src/content/decks.js';

const { baralho = 'inicial', n = 300, com = '', passiva, boss, lad = 0, loja = com ? '' : '1' } = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
if (!DECKS[baralho]) throw new Error(`baralho desconhecido: ${baralho}`);
const RARO = { raro: 3, incomum: 2, comum: 1 }, VIZ = [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [y, x])).filter(([y, x]) => y || x);
const vale = (run, board) => { const r = rulesOf(run); return findShapes(board, run.size, r).reduce((s, sh) => s + scoreShape(board, run.size, sh, 0, run.mods, r).pts, 0); };

function melhor(run) {
  let best = null, nota = -Infinity;
  run.hand.forEach((c, h) => run.board.forEach((x, i) => {
    if (c.a === 'clear' ? !x : x) return;
    for (const wc of c.a === 'wild' ? DECKS[run.deckId].comp.cols : [undefined]) {
      const b = run.board.slice();
      b[i] = c.a === 'clear' ? null : c.a === 'wild' ? { ...c, c: wc } : c.a === 'pedra' ? { x: 1, a: 'pedra' } : c;
      let v = vale(run, b) * 10;
      if (!v) { // não pontua: prefere ficar ao lado de cartas parecidas
        v = c.a === 'clear' ? -5 : c.a === 'pedra' ? -4 : 0;
        if (c.s) for (const [dy, dx] of VIZ) {
          const y = ((i / run.size) | 0) + dy, z = (i % run.size) + dx, q = y >= 0 && z >= 0 && y < run.size && z < run.size && b[y * run.size + z];
          if (q && q.s) v += (q.c === c.c) + (q.s === c.s) + (q.n === c.n);
        }
        v = Math.min(9, v);
      }
      if (v > nota) { nota = v; best = { t: 'place', h, i, wc }; }
    }
  }));
  return nota < 1 && run.disc ? { t: 'discard', h: 0 } : best;
}
function passo(run) {
  if (run.phase === 'map') return apply(run, { t: 'go', no: run.map.step === 'stop' ? Math.max(0, run.map.stops[run.blind].indexOf('mascate')) : 0 });
  if (run.phase === 'event') return (loja ? [1, 0, 2, -1] : [-1]).some(o => apply(run, { t: 'ev', o }));
  if (run.phase === 'shop') {
    const peso = o => (o.molde ? 1.5 : RARO[modById(o.id).rarity]);
    const ordem = run.offer.map((o, i) => [i, peso(o)]).sort((a, b) => b[1] - a[1]);
    return (loja && !run.bought && ordem.some(([o]) => apply(run, { t: 'buy', o }))) || apply(run, { t: 'next' });
  }
  const j = melhor(run);
  return j && apply(run, j);
}

const pts = [], formas = {};
let venceu = 0, fase = 0, semVelha = 0, refez = 0;
for (let g = 0; g < +n; g++) {
  const run = createRun('MEDIR' + g, { map: !boss, deck: baralho, passiva, boss, lad: +lad });
  const [k, v] = com.split(':');
  if (k === 'lv') run.lv[v] += 2;
  else if (com) run.mods.push({ id: k === 'fin' ? 'agio' : com, paid: 0, fin: k === 'fin' ? v : 'base' });
  let monte = run.deck.length, virou = false;
  for (let i = 0; i < 1500 && !isOver(run) && passo(run); i++) { virou ||= run.deck.length > monte + 1; monte = run.deck.length; }
  venceu += run.phase === 'victory';
  semVelha += run.phase === 'victory' && !run.pboss; // pulou a fase 8
  refez += virou;
  fase += run.blind + 1;
  pts.push(run.score);
  for (const f in run.st.sh) formas[f] = (formas[f] | 0) + run.st.sh[f];
}
pts.sort((a, b) => a - b);
console.log(`${baralho} ${com || '(com loja)'}: vence ${((100 * venceu) / n).toFixed(1)}% (${semVelha} de ${venceu} sem jogar a fase 8), mediana ${pts[n >> 1]}, fase média ${(fase / n).toFixed(2)}, baralho refeito em ${((100 * refez) / n).toFixed(0)}% das partidas`);
if (!com) console.log('  formas por partida:', Object.entries(formas).sort((a, b) => b[1] - a[1]).map(([f, q]) => `${f} ${(q / n).toFixed(2)}`).join(', '));
