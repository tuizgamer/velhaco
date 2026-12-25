// Passivas (VEL-160): o jogador escolhe 1 por partida, junto do baralho. Quem abre cada uma é uma conquista (ach); n = o tamanho do efeito.
// Os efeitos vivem em engine/run.js. Textos: pas.<id>.n (nome), .d (efeito) e .c (como abrir).
export const PASSIVAS = {
  troco: { ach: 'win8', n: 2 },      // T$ a mais no começo
  manga: { ach: 'velhas6', n: 1 },   // descartes a mais nas fases com Velha (nos Desafios, todas)
  toco: { ach: 'risca', n: 1 },      // jogadas a mais na fase 8
  conversa: { ach: 'lad8', n: 1 },   // rerrolagens grátis por partida
  pechincha: { ach: 'inf12', n: 2 }, // T$ a menos na 1ª compra da partida
};
