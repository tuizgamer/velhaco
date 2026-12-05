// Modificadores da loja. O efeito de cada id está em engine/score.js e engine/run.js.
export const MODS = [
  { id: 'vert', name: 'Prumo', desc: 'Formas verticais ×2 nas fichas', cost: 6, icon: '↕' },
  { id: 'diag', name: 'Esquadro', desc: 'Diagonais +30 fichas', cost: 5, icon: '⤢' },
  { id: 'sym', name: 'Dobro de ×', desc: 'Cada × multiplica por 1 a mais', cost: 8, icon: '×' },
  { id: 'plus', name: 'Soma dupla', desc: 'Cada + soma o dobro', cost: 6, icon: '+' },
  { id: 'mult', name: 'Impulso', desc: '+1 de Mult em toda forma', cost: 7, icon: '▲' },
  { id: 'tee', name: 'T turbo', desc: 'O T multiplica por 2 a mais', cost: 5, icon: 'T' },
  { id: 'mv', name: 'Fôlego', desc: '+2 jogadas por fase', cost: 6, icon: '▶' },
  { id: 'dc', name: 'Reserva', desc: '+2 descartes por fase', cost: 4, icon: '↻' },
  { id: 'big', name: 'Mapa 4×4', desc: 'Tabuleiro 4×4 a partir da próxima fase', cost: 12, icon: '▦' },
];
export const modById = id => MODS.find(m => m.id === id);
