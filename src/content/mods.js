// Trapaças do Mascate. O efeito de cada id está em engine/score.js e engine/run.js.
export const MODS = [
  { id: 'vert', name: 'Prumo', desc: 'Formas verticais ×2 nas Bolas', cost: 6, icon: '↕', arch: 'Posição' },
  { id: 'diag', name: 'Esquadro', desc: 'Diagonais +30 Bolas', cost: 5, icon: '⤢', arch: 'Posição' },
  { id: 'sym', name: 'Dobro de ×', desc: 'Cada × multiplica por 1 a mais', cost: 8, icon: '×', arch: 'Símbolo' },
  { id: 'plus', name: 'Soma dupla', desc: 'Cada + soma o dobro', cost: 6, icon: '+', arch: 'Cor' },
  { id: 'mult', name: 'Impulso', desc: '+1 de Xis em toda forma', cost: 7, icon: '▲', arch: 'Geral' },
  { id: 'tee', name: 'T turbo', desc: 'O T multiplica por 2 a mais', cost: 5, icon: 'T', arch: 'Número' },
  { id: 'mv', name: 'Fôlego', desc: '+2 jogadas por fase', cost: 6, icon: '▶', arch: 'Regra' },
  { id: 'dc', name: 'Reserva', desc: '+2 descartes por fase', cost: 4, icon: '↻', arch: 'Regra' },
  { id: 'big', name: 'Mapa 4×4', desc: 'Tabuleiro 4×4 a partir da próxima fase', cost: 12, icon: '▦', arch: 'Regra' },
];
// Arquétipos (MECANICAS §2.3). TEACHING = os que ensinam uma interação (1ª loja sempre tem um).
export const ARCH = { Cor: '#e43b44', Símbolo: '#0099db', Número: '#63c74d', Posição: '#feae34', Cascata: '#b55088', Regra: '#8b9bb4', Geral: '#8b9bb4' };
export const TEACHING = ['Posição', 'Cascata'];
export const modById = id => MODS.find(m => m.id === id);
