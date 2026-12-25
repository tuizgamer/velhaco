// Economia da coleção: TODOS os números ajustáveis num lugar só (balancear = editar aqui).
// No E5 o servidor (SpacetimeDB) pode sobrescrever estes valores dentro de limites seguros; até lá valem os do cliente.
export const ECO = {
  SLOTS: 6,          // espaços de carta especial por baralho
  MAX_COPIES: 2,     // cópias iguais da mesma especial no mesmo baralho
  SWAP_FEE: 1,       // T$ por troca de espaço (colocar ou tirar)
  DECK_PRICE: { mono: 50, num: 50, fauna: 100, espaco: 100 }, // baralhos à venda no Baralheiro (T$)
  CARD_PRICE: { ouro: 15, vidro: 15, pedra: 8 }, // preço base das especiais no Ourives (T$)
  PRICE_STEP_COPY: 0.25, // +25 % do preço base por cópia que o jogador já comprou
  OURIVES_STOCK: 3,  // cartas na vitrine do Ourives
  OURIVES_DAILY: 3,  // compras por dia
  BACK_PRICE: { // versos de carta do Tipógrafo (só enfeite, T$), na ordem da lista; os baralhos já vêm com o seu
    noite: 40, bandeirinhas: 40, catavento: 40, fuxico: 40, calcadao: 40,
    chita: 60, caju: 60, piao: 60, losango: 60,
    cordel: 80, tampinhas: 80, sanfona: 80, lampiao: 80,
    carrossel: 100, boi: 100, carranca: 100,
    azulejo: 150, pitaco: 150,
  },
  FIELD_PRICE: { lousa: 150, pano: 200, cordel: 250, caju: 200, barco: 200, quintal: 200 }, // campos da partida no Tipógrafo (só enfeite, T$; PRD, decisões 35 e 38)
  FUSE: { ouro: 'ouro+', vidro: 'vidro+' }, // o que se funde em quê (Pedra não funde)
  FUSE_VALUE: 3,     // valor de uma fusão no Brechó, em cartas base
  BRECHO_PCT: 0.2,   // o Brechó paga 20 % do preço base
  FUSE_N: 3,         // cartas iguais que viram 1 versão +
  CAOS_UNLOCK_BOSSES: 3, // Velhas vencidas para liberar o baralho Caos
  REWARD_N: 3,       // opções na recompensa da 1ª vitória sobre uma Velha
  REWARD_W: { ouro: 3, vidro: 3, pedra: 3, 'ouro+': 1, 'vidro+': 1 }, // pesos: fusões são mais raras
  GIFT: { deck: 'inicial', slots: ['ouro', 'ouro', 'vidro', 'vidro', 'pedra'], cards: { ouro: 2, vidro: 2, pedra: 1 } }, // presente inicial (mantém o jogo de hoje)
};
