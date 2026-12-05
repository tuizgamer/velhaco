// Explica a derrota (PRD L6): quanto faltou e uma dica concreta tirada do estado da partida. Função pura.
import { isFull } from './board.js';

export function defeatTip(run) {
  const miss = Math.max(0, run.target - run.score);
  let tip;
  if (run.moves > 0 && isFull(run.board)) tip = 'O tabuleiro encheu e travou. Use uma carta Limpar ou desfaça casas antes de lotar.';
  else if (run.disc > 0) tip = `Sobraram ${run.disc} descarte${run.disc > 1 ? 's' : ''}. Troque cartas sem ligação para montar formas maiores.`;
  else if (run.coins > 0 && !run.mods.length) tip = `Você ficou com T$${run.coins} e nenhuma Trapaça. Gaste no Mascate: elas multiplicam os pontos.`;
  else if (run.best <= 3) tip = 'Sua maior forma teve só 3 cartas. Uma Linha de 4 ou um Quadrado rende bem mais.';
  else tip = 'Faça cascatas: uma forma que some pode derrubar cartas e formar outra, com Xis maior.';
  return { miss, tip };
}
