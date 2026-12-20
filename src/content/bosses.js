// Velhas dos Desafios (menu DESAFIOS DA VELHA). O efeito de cada id está em engine/run.js, board.js e score.js.
import { t } from '../i18n.js';
// name/rule são getters: o texto vem do dicionário (content/lang)
const B = (id, icon) => ({ id, icon, get name() { return t(`boss.${id}.name`); }, get rule() { return t(`boss.${id}.rule`); } });
export const BOSSES = [B('gelo', '❄'), B('reta', '―'), B('eclipse', '◑'), B('pressa', '»'), B('ladra', '$'), B('desbotada', '◌')];
export const RISCA = B('risca', '#'); // a Velha final: não entra no sorteio do mapa, por isso fica fora de BOSSES
export const VELHAS = [...BOSSES, RISCA];
export const bossById = id => VELHAS.find(b => b.id === id);
