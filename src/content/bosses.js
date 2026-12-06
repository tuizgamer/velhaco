// Velhas dos Desafios (menu DESAFIOS DA VELHA). O efeito de cada id está em engine/run.js, board.js e score.js.
import { t } from '../i18n.js';
// name/rule são getters: o texto vem do dicionário (content/lang)
const B = (id, icon) => ({ id, icon, get name() { return t(`boss.${id}.name`); }, get rule() { return t(`boss.${id}.rule`); } });
export const BOSSES = [B('gelo', '❄'), B('reta', '―'), B('eclipse', '◑'), B('pressa', '»'), B('ladra', '$'), B('desbotada', '◌')];
export const bossById = id => BOSSES.find(b => b.id === id);
