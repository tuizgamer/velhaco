// Trapaças do Mascate. O efeito de cada id está em engine/score.js e engine/run.js.
import { RARITY_BASE, PRICE_STEP } from './rules.js';
const M = (id, name, icon, arch, rarity, desc) => ({ id, name, icon, arch, rarity, desc, base: RARITY_BASE[rarity] });
export const MODS = [
  M('vert', 'Prumo', '↕', 'Posição', 'comum', 'Formas verticais ×2 nas Bolas'),
  M('diag', 'Esquadro', '⤢', 'Posição', 'comum', 'Diagonais +30 Bolas'),
  M('sym', 'Dobro de ×', '×', 'Símbolo', 'comum', 'Cada × multiplica por 1 a mais'),
  M('plus', 'Soma dupla', '+', 'Cor', 'comum', 'Cada + soma o dobro'),
  M('mult', 'Impulso', '▲', 'Geral', 'incomum', '+1 de Xis em toda forma'),
  M('tee', 'T turbo', 'T', 'Número', 'comum', 'O T multiplica por 2 a mais'),
  M('mv', 'Fôlego', '▶', 'Regra', 'comum', '+2 jogadas por fase'),
  M('dc', 'Reserva', '↻', 'Regra', 'comum', '+2 descartes por fase'),
  M('big', 'Mapa 4×4', '▦', 'Regra', 'incomum', 'Tabuleiro 4×4 a partir da próxima fase'),
];
// Arquétipos (MECANICAS §2.3). TEACHING = os que ensinam uma interação (1ª loja sempre tem um).
export const ARCH = { Cor: '#e43b44', Símbolo: '#0099db', Número: '#63c74d', Posição: '#feae34', Cascata: '#b55088', Regra: '#8b9bb4', Geral: '#8b9bb4' };
export const TEACHING = ['Posição', 'Cascata'];
export const modById = id => MODS.find(m => m.id === id);
// Preço no Mascate da fase `fase` (1 a 8): base com inflação de 20 % por fase, arredondado.
export const priceOf = (mod, fase) => Math.round(mod.base * (1 + PRICE_STEP * (fase - 1)));
