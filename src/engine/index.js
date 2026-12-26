// API pública do engine. Usada pelo jogo (src/ui), pelos testes e pelo servidor (server/).
export { ENGINE_VERSION, SPECIALS, targetOf, createRun, apply, replay, endTurn, isOver, dailySeed, openShop, rulesOf, bossOf, hardTarget, phaseTarget, evOk, sellValue, rerollCost } from './run.js';
export { findShapes, links, isFixed, cellsOf, isFull, shapeName, moldeOf, isNum, allDiff, contrasteGaps } from './board.js';
export { scoreShape, junta } from './score.js';
export { defeatTip } from './tips.js';
export { cartasDaPartida } from './baralho.js';
