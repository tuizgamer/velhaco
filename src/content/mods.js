// Trapaças do Mascate. O efeito de cada id está em engine/score.js e engine/run.js.
// Os efeitos valem na ORDEM da bandeja: a da compra, ou a que o jogador fizer no Mascate (ação order).
import { RARITY_BASE, PRICE_STEP } from './rules.js';
import { t } from '../i18n.js';
// name/desc são getters: o texto vem do dicionário (content/lang) e segue o idioma ativo. Chave interna = id.
// glyph = sem sprite pixel: a UI mostra o ícone em texto
const M = (id, icon, arch, rarity, glyph) => ({ id, glyph, get name() { return t(`mod.${id}.name`); }, icon, arch, rarity, get desc() { return t(`mod.${id}.desc`); }, base: RARITY_BASE[rarity] });
export const MODS = [
  // Família (+)
  M('plus', '+', 'Família', 'comum'),
  M('arco', '◐', 'Família', 'incomum'),
  M('mono', '♛', 'Família', 'raro'),
  // Tipo (×)
  M('sym', '×', 'Tipo', 'comum'),
  M('zero', '0', 'Tipo', 'incomum'),
  M('eco', '≈', 'Tipo', 'raro'),
  // Valor (=)
  M('igual', '=', 'Valor', 'comum'),
  M('tee', 'T', 'Valor', 'incomum'),
  M('trio', '≡', 'Valor', 'raro'),
  // Posição
  M('vert', '↕', 'Posição', 'comum'),
  M('diag', '⤢', 'Posição', 'comum'),
  M('centro', '◎', 'Posição', 'incomum'),
  M('canto', '◤', 'Posição', 'comum', 1),
  M('chao', '▁', 'Posição', 'incomum', 1),
  M('torre', '▔', 'Posição', 'raro', 1),
  // Cascata
  M('casc', '↯', 'Cascata', 'comum'),
  M('cofre', '¢', 'Cascata', 'incomum'),
  M('repete', '⟲', 'Cascata', 'raro'),
  // Economia
  M('bolso', '$', 'Economia', 'comum'),
  M('agio', '%', 'Economia', 'incomum'),
  M('reembolso', '⇄', 'Economia', 'raro'),
  // Regra e Geral
  M('mv', '▶', 'Regra', 'comum'),
  M('dc', '↻', 'Regra', 'incomum'),
  M('big', '▦', 'Regra', 'raro'),
  M('mult', '▲', 'Geral', 'incomum'),
];
// Arquétipos (MECANICAS §2.3). TEACHING = os que ensinam uma interação (1ª loja sempre tem um).
export const ARCH = { Família: '#e43b44', Tipo: '#0099db', Valor: '#63c74d', Posição: '#feae34', Cascata: '#b55088', Economia: '#2ce8f4', Regra: '#8b9bb4', Geral: '#8b9bb4' };
export const TEACHING = ['Posição', 'Cascata'];
// Raridade: nome em texto (para quem não distingue cores) + cor da etiqueta
const rar = (k, color) => ({ get name() { return t('rar.' + k); }, color });
export const RARITY = { comum: rar('comum', '#8b9bb4'), incomum: rar('incomum', '#63c74d'), raro: rar('raro', '#b55088') };
// Acabamentos: efeito aplicado uma vez por forma pontuada (engine/score.js). cost = extra no preço (T$).
const fin = (k, cost) => ({ get name() { return t(`fin.${k}.name`); }, cost, get desc() { return t(`fin.${k}.desc`); } });
export const FINISHES = { base: fin('base', 0), brilho: fin('brilho', 2), holo: fin('holo', 3), prisma: fin('prisma', 8) };
export const modById = id => MODS.find(m => m.id === id);
// Preço no Mascate da fase `fase` (1 a 8): base com inflação de 20 % por fase, arredondado.
export const priceOf = (mod, fase) => Math.round(mod.base * (1 + PRICE_STEP * (fase - 1)));
