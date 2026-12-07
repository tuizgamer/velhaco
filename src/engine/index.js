// API pública do engine. Usada pelo jogo (src/ui), pelos testes e pelo servidor (server/).
export { ENGINE_VERSION, SPECIALS, targetOf, createRun, apply, replay, undo, isOver, dailySeed, openShop, rulesOf, cardsPerTurn, bossOf, hardTarget, phaseTarget, evOk, sellValue } from './run.js';
export { findShapes, links, isFixed, cellsOf, isFull, shapeName, isNum, allDiff, contrasteGaps } from './board.js';
export { scoreShape } from './score.js';
export { defeatTip } from './tips.js';
