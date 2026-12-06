// Ficha de apresentação de cada baralho (MECANICAS §6.4): o que olhar na carta para achar Família, Tipo e Valor
// e como cada um entra na conta. Os textos (nome do baralho, onde olhar, conta) ficam em content/lang: deck.<id>.*.
// Um baralho temático novo traz a sua própria ficha, com o mesmo formato.
export const DECKS = {
  inicial: {
    sample: { c: 'R', s: 'b', n: 7 },
    attrs: [
      { nome: 'Família', sinal: '+' },
      { nome: 'Tipo', sinal: '×' },
      { nome: 'Valor', sinal: '=' },
    ],
  },
};
