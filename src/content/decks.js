// Ficha de apresentação de cada baralho (MECANICAS §6.4): o que olhar na carta para achar Família, Tipo e Valor
// e como cada um entra na conta. Um baralho temático novo traz a sua própria ficha, com o mesmo formato.
export const DECKS = {
  inicial: {
    name: 'Baralho Inicial',
    sample: { c: 'R', s: 'b', n: 7 },
    attrs: [
      { nome: 'Família', onde: 'a cor da moldura', ex: 'Vermelho, Amarelo, Verde, Azul', sinal: '+', conta: 'soma o Valor da carta' },
      { nome: 'Tipo', onde: 'o símbolo pequeno: ● ▲ ■ ◆', ex: 'círculo, triângulo, quadrado, losango', sinal: '×', conta: 'multiplica pelo Valor da carta' },
      { nome: 'Valor', onde: 'o número grande', ex: '0 a 9', sinal: '=', conta: 'dá +10' },
    ],
  },
};
