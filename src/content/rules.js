// Regras e números do jogo. Balancear = editar este arquivo (o servidor usa o mesmo).
export const CARD_ART_PX = true; // cartas numeradas com arte em pixel art pintada pelo CSS (false = visual antigo)
export const COLORS = ['R', 'Y', 'G', 'B'];
export const SYMBOLS = ['a', 'b', 'c', 'd'];
export const ACTION_CARDS = { skip: ['⏭'], p2: ['+2'], wild: ['★'], clear: ['✕'] }; // o nome exibido vem do dicionário: act.<id>

export const TARGETS = [90, 270, 580, 1080, 1800, 2900, 4500, 6700]; // meta acumulada de cada fase
export const VELHA_FINAL = 0.5; // a Velha da fase 8 nunca é pulada: a meta dela é no mínimo os pontos da chegada + esta parte do degrau da fase 8
export const MOVES = 12;         // jogadas por fase (1 carta na mesa = 1 jogada; Pular é de graça)
export const MV_EXTRA = 4;       // jogadas a mais com a Trapaça Fôlego
export const MOVES_PER_COIN = 2; // jogadas que sobram para render T$1
export const DISCARDS = 3;       // descartes por fase
export const HAND_SIZE = 5;
export const HAND_MAX = 8;       // limite da mão com +2
export const SHOP_OFFERS = 3;
export const BLIND_REWARD = 4;   // Tostões (T$) por fase vencida (+ T$1 a cada 2 jogadas que sobraram + juros)
export const SKIP_BONUS = 5;     // T$ a mais por fase pulada, além do prêmio dela
// Mascate (MECANICAS §2.2)
export const PRICE_STEP = 0.2;   // inflação: preço = round(base × (1 + 0,2 × (fase − 1)))
export const REROLL_BASE = 1;    // 1º rerrolar custa T$1, +T$1 a cada vez na mesma visita
export const INTEREST_EVERY = 5; // juros: +T$1 para cada T$5 guardados no fim da fase...
export const INTEREST_CAP = 3;   // ...até +T$3
export const RARITY_BASE = { comum: 4, incomum: 6, raro: 9 }; // preço base (antes da inflação)
// Acabamentos (MECANICAS §2.4): chance de cada oferta do Mascate sair com um, em % (soma 100).
// Base é o normal; Prisma é raríssimo. O acabamento aumenta o preço (FINISHES em content/mods.js).
export const FINISH_ODDS = { base: 84, brilho: 10, holo: 5, prisma: 1 };
// Moldes (nível por forma, por partida): [Bolas, Xis] por nível. Linha de 3/4/5 contam como Linha.
export const MOLDES = ['Linha', 'T', 'Quadrado', 'Z'];
export const MOLDE_BONUS = { Linha: [10, 1], T: [15, 1], Quadrado: [15, 1], Z: [20, 2] };
export const ALINHA = { bolas: 30, moedas: 1 }; // Alinhamento do baralho Espaço: Bolas a mais; T$ quando também é Contraste
export const CADEIA = { bolas: 30 }; // Cadeia alimentar do baralho Fauna: Bolas além do Valor das presas
export const MOLDE_BASE = 3;     // preço do Molde no Mascate (antes da inflação)
export const MAX_MODS = 5;       // espaços de Trapaça
export const RARITIES = ['comum', 'incomum', 'raro'];
// peso do sorteio de raridade na vitrine: fases 1–3 e da fase 4 em diante (MECANICAS §2.3)
export const RARITY_W = { early: { comum: 70, incomum: 25, raro: 5 }, late: { comum: 60, incomum: 30, raro: 10 } };
export const INTEREST_CAP_AGIO = 5; // teto de juros com a Trapaça Agiota
