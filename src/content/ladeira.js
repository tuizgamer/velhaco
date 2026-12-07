// Ladeira (degraus 1-8, cumulativos) e Feira sem fim (modo infinito): TODOS os números ficam aqui (docs/E4.md, seções L e F).
// Os efeitos vivem em engine/run.js (a partida salva o degrau em run.lad, então o replay é determinístico).
import { TARGETS } from './rules.js';

export const LAD_MAX = 8;
// Cada degrau só traz o que muda; os efeitos somam e o degrau mais alto vence em caso de conflito (o 5 troca o +15 % pelo +30 %).
//  tgt = metas em %; interest = fator dos juros do fim da fase; finalBoss = Velhas possíveis na fase 8; disc/moves/shop = a menos;
//  hard = fases difíceis a mais no Caminho da Feira
export const DEGREES = [
  { tgt: 15 },
  { interest: 0.5 },
  { finalBoss: ['eclipse', 'pressa', 'ladra', 'desbotada'] },
  { disc: 1 },
  { tgt: 30 },
  { shop: 1 },
  { hard: 1 },
  { moves: 1 },
];
const BASE = { tgt: 0, interest: 1, finalBoss: null, disc: 0, moves: 0, shop: 0, hard: 0 };
export const clampLad = x => (Number.isInteger(x) ? Math.min(LAD_MAX, Math.max(0, x)) : 0);
export const ladFx = lad => DEGREES.slice(0, clampLad(lad)).reduce((f, d) => ({ ...f, ...d }), BASE);
// degraus que aparecem na lista de regras de um degrau (o +15 % some quando o +30 % entra)
export const ladRules = lad => DEGREES.map((_, i) => i + 1).filter(i => i <= lad && !(i === 1 && lad >= 5));

// Feira sem fim: depois da fase 8, meta = anterior × mult (arredondada para round), uma Velha a cada velhaEvery fases
export const ENDLESS = { mult: 1.5, round: 10, velhaEvery: 4 };
// meta base da fase b (índice de 0); passando da última, só no modo infinito
export function baseTarget(b, endless) {
  if (b < TARGETS.length || !endless) return TARGETS[b];
  let v = TARGETS[TARGETS.length - 1];
  for (let i = TARGETS.length; i <= b; i++) v = Math.round((v * ENDLESS.mult) / ENDLESS.round) * ENDLESS.round;
  return v;
}
// fase b (índice de 0) é Velha no modo infinito? (8, 12, 16...)
export const isEndlessVelha = b => b >= TARGETS.length - 1 && (b + 1) % ENDLESS.velhaEvery === 0;
