// Economia da coleção: TODOS os números ajustáveis num lugar só (balancear = editar aqui).
// No E5 o servidor (SpacetimeDB) pode sobrescrever estes valores dentro de limites seguros; até lá valem os do cliente.
export const ECO = {
  SLOTS: 6,          // espaços de carta especial por baralho
  MAX_COPIES: 2,     // cópias iguais da mesma especial no mesmo baralho
  SWAP_FEE: 1,       // T$ por troca de espaço (colocar ou tirar)
  DECK_PRICE: { mono: 60, num: 60 },          // baralhos à venda no Baralheiro (T$)
  CARD_PRICE: { ouro: 15, vidro: 15, pedra: 8 }, // preço base das especiais no Ourives (T$)
  PRICE_STEP_COPY: 0.25, // +25 % do preço base por cópia que o jogador já comprou
  OURIVES_STOCK: 3,  // cartas na vitrine do Ourives
  OURIVES_DAILY: 3,  // compras por dia
  BRECHO_PCT: 0.2,   // o Brechó paga 20 % do preço base
  FUSE_N: 3,         // cartas iguais que viram 1 versão +
  CAOS_UNLOCK_BOSSES: 3, // Velhas vencidas para liberar o baralho Caos
  GIFT: { deck: 'inicial', slots: ['ouro', 'ouro', 'vidro', 'vidro', 'pedra'], cards: { ouro: 2, vidro: 2, pedra: 1 } }, // presente inicial (mantém o jogo de hoje)
};
