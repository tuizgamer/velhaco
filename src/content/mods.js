// Trapaças do Mascate. O efeito de cada id está em engine/score.js e engine/run.js.
// Os efeitos valem na ORDEM em que o jogador comprou as Trapaças (reordenar fica para depois).
import { RARITY_BASE, PRICE_STEP } from './rules.js';
const M = (id, name, icon, arch, rarity, desc) => ({ id, name, icon, arch, rarity, desc, base: RARITY_BASE[rarity] });
export const MODS = [
  // Família (+)
  M('plus', 'Soma dupla', '+', 'Família', 'comum', 'Cada + soma o dobro'),
  M('arco', 'Arlequim', '◐', 'Família', 'incomum', '+2 de Xis por Família diferente na forma'),
  M('mono', 'Clã fechado', '♛', 'Família', 'raro', 'Forma de uma Família só: Xis ×2'),
  // Tipo (×)
  M('sym', 'Dobro de ×', '×', 'Tipo', 'comum', 'Cada × multiplica por 1 a mais'),
  M('zero', 'Zero à esquerda', '0', 'Tipo', 'incomum', 'O Valor 0 multiplica por ×2 em vez de ×1'),
  M('eco', 'Bis', '≈', 'Tipo', 'raro', 'O primeiro × de cada forma vale duas vezes'),
  // Valor (=)
  M('igual', 'Cartas marcadas', '=', 'Valor', 'comum', 'Cada = soma +15 em vez de +10'),
  M('tee', 'T turbo', 'T', 'Valor', 'incomum', 'O T multiplica por 2 a mais'),
  M('trio', 'Gêmeos', '≡', 'Valor', 'raro', 'Todos os Valores da forma iguais: Bolas ×3'),
  // Posição
  M('vert', 'Prumo', '↕', 'Posição', 'comum', 'Formas verticais ×2 nas Bolas'),
  M('diag', 'Esquadro', '⤢', 'Posição', 'comum', 'Diagonais +30 Bolas'),
  M('centro', 'Rei do meio', '◎', 'Posição', 'incomum', 'Forma que passa pelo centro: Bolas ×2'),
  // Cascata
  M('casc', 'Efeito dominó', '↯', 'Cascata', 'comum', '+1 de Xis por nível de cascata'),
  M('cofre', 'Cofrinho', '¢', 'Cascata', 'incomum', 'Cada cascata rende T$1'),
  M('repete', 'Reprise', '⟲', 'Cascata', 'raro', 'Da cascata 3 em diante, a forma pontua duas vezes'),
  // Economia
  M('bolso', 'Bolso fundo', '$', 'Economia', 'comum', 'Cada jogada que sobrou rende T$1 a mais'),
  M('agio', 'Agiota', '%', 'Economia', 'incomum', 'Juros de até T$5 em vez de T$3'),
  M('reembolso', 'Troca de mãos', '⇄', 'Economia', 'raro', 'Ao vender uma Trapaça, você recebe o preço cheio'),
  // Regra e Geral
  M('mv', 'Fôlego', '▶', 'Regra', 'comum', '+2 jogadas por fase'),
  M('dc', 'Reserva', '↻', 'Regra', 'incomum', '+2 descartes por fase'),
  M('big', 'Mapa 4×4', '▦', 'Regra', 'raro', 'Tabuleiro 4×4 a partir da próxima fase (não pode ser vendido)'),
  M('mult', 'Impulso', '▲', 'Geral', 'incomum', '+1 de Xis em toda forma'),
];
// Arquétipos (MECANICAS §2.3). TEACHING = os que ensinam uma interação (1ª loja sempre tem um).
export const ARCH = { Família: '#e43b44', Tipo: '#0099db', Valor: '#63c74d', Posição: '#feae34', Cascata: '#b55088', Economia: '#2ce8f4', Regra: '#8b9bb4', Geral: '#8b9bb4' };
export const TEACHING = ['Posição', 'Cascata'];
// Raridade: nome em texto (para quem não distingue cores) + cor da etiqueta
export const RARITY = { comum: { name: 'COMUM', color: '#8b9bb4' }, incomum: { name: 'INCOMUM', color: '#63c74d' }, raro: { name: 'RARO', color: '#b55088' } };
// Acabamentos: efeito aplicado uma vez por forma pontuada (engine/score.js). cost = extra no preço (T$).
export const FINISHES = {
  base: { name: 'Base', cost: 0, desc: '' },
  brilho: { name: 'Brilho', cost: 2, desc: '+30 Bolas por forma' },
  holo: { name: 'Holo', cost: 3, desc: '+5 Xis por forma' },
  prisma: { name: 'Prisma', cost: 5, desc: 'Xis ×1,5 por forma' },
};
export const modById = id => MODS.find(m => m.id === id);
// Preço no Mascate da fase `fase` (1 a 8): base com inflação de 20 % por fase, arredondado.
export const priceOf = (mod, fase) => Math.round(mod.base * (1 + PRICE_STEP * (fase - 1)));
