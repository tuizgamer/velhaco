// Regras e números do jogo. Balancear = editar este arquivo (o servidor usa o mesmo).
export const COLORS = ['R', 'Y', 'G', 'B'];
export const SYMBOLS = ['a', 'b', 'c', 'd'];
export const SYMBOL_GLYPH = { a: '●', b: '▲', c: '■', d: '◆' };
export const COLOR_NAME = { R: 'Vermelho', Y: 'Amarelo', G: 'Verde', B: 'Azul' };
export const ACTION_CARDS = { skip: ['⏭', 'Pular'], p2: ['+2', 'Comprar'], wild: ['★', 'Coringa'], clear: ['✕', 'Limpar'] };

export const TARGETS = [100, 300, 650, 1200, 2000, 3200, 5000, 7500]; // meta acumulada de cada fase
export const MOVES = 6;          // jogadas por fase
export const CARDS_PER_TURN = 2; // cartas por jogada
export const DISCARDS = 3;       // descartes por fase
export const HAND_SIZE = 5;
export const HAND_MAX = 8;       // limite da mão com +2
export const SHOP_OFFERS = 3;
export const BLIND_REWARD = 5;   // Tostões (T$) por fase vencida (+ T$1 por jogada que sobrou)
