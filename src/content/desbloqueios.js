// Desbloqueio de Trapaças (docs/E4.md, seção T). Os marcos ficam aqui para ajustar sem mexer em regra.
// MODS_LOCK: true = só as iniciais + as abertas por marco; false = todas liberadas (chave de admin; no E5 vira valor do servidor).
export const MODS_LOCK = true;
// ctx = { run, win, bosses }: o estado da partida que terminou (win = vitória) e quantas Velhas o jogador já venceu.
// Quem não está aqui já nasce liberada (16 de 25). A dica de cada uma é a chave de texto unl.<id>.
const sh = (c, k) => c.run.st?.sh?.[k] | 0;
const normalWin = c => c.win && !c.run.boss;
export const MOD_LOCKS = {
  mono: c => (c.run.st?.mono | 0) > 0,
  eco: c => c.bosses >= 1,
  trio: c => sh(c, 'Contraste') > 0,
  torre: c => (c.run.st?.casc | 0) >= 3,
  repete: c => (c.run.st?.casc | 0) >= 4,
  // docs/E4.md pede uma Linha de 5, mas o tabuleiro vai no máximo a 4×4 (e é esta Trapaça que o amplia): vale uma forma de 4 cartas
  big: c => (c.run.best | 0) >= 4,
  reembolso: c => normalWin(c) && c.run.deckId === 'mono',
  chao: c => c.run.deckId === 'num' && (c.run.blind | 0) >= 4, // fase 5 (blind conta de 0)
  cofre: c => (c.run.st?.maxc | 0) >= 20,
};
