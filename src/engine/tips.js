// Explica a derrota (PRD L6): quanto faltou e uma dica concreta tirada do estado da partida. Função pura.
import { isFull } from './board.js';
import { t } from '../i18n.js';

export function defeatTip(run) {
  const miss = Math.max(0, run.target - run.score);
  let tip;
  if (run.moves > 0 && isFull(run.board)) tip = t('tip.full');
  else if (run.disc > 0) tip = run.disc > 1 ? t('tip.disc', { n: run.disc }) : t('tip.disc1');
  else if (run.coins > 0 && !run.mods.length) tip = t('tip.coins', { n: run.coins });
  else if (run.best <= 3) tip = t('tip.small');
  else tip = t('tip.casc');
  return { miss, tip };
}
