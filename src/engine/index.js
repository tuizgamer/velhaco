// API pública do engine. Usada pelo jogo (src/ui), pelos testes e pelo servidor (server/).
export { ENGINE_VERSION, createRun, apply, replay, undo, isOver, dailySeed, openShop } from './run.js';
export { findShapes, links, cellsOf, isFull, shapeName } from './board.js';
export { scoreShape } from './score.js';
export { defeatTip } from './tips.js';
