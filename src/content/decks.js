// Baralhos (MECANICAS §1.7, §6.4, docs/E3.md). Cada um traz:
//  comp  = composição das cartas comuns (cols = Famílias; rep = cartas numeradas por Família×Tipo; skip/p2 = por Família; wild/clear = Coringas e Limpar; extra = numeradas a mais)
//  rules = o que o engine lê: monoX (Xis de forma de 1 Família só), eq (bônus do laço de Valor), tgt (multiplicador das metas)
//  e a ficha de apresentação (sample/attrs); os textos (nome, onde olhar, conta) ficam em content/lang: deck.<id>.*.
// Os 4 primeiros têm 62 cartas comuns (sem contar as especiais).
const ATTRS = [
  { nome: 'Família', sinal: '+' },
  { nome: 'Tipo', sinal: '×' },
  { nome: 'Valor', sinal: '=' },
];
const R = { monoX: 3, eq: 10, tgt: 1 };
export const DECKS = {
  inicial: {
    sample: { c: 'R', s: 'b', n: 7 }, attrs: ATTRS,
    comp: { cols: ['R', 'Y', 'G', 'B'], rep: 3, skip: 1, p2: 1, wild: 3, clear: 3, extra: 0 },
    rules: R,
  },
  mono: { // só Vermelho e Azul; forma de uma Família só vale Xis 4
    sample: { c: 'R', s: 'c', n: 4 }, attrs: ATTRS,
    comp: { cols: ['R', 'B'], rep: 6, skip: 2, p2: 2, wild: 3, clear: 3, extra: 0 },
    rules: { ...R, monoX: 4 },
  },
  num: { // sem cartas de ação; laço de Valor +15
    sample: { c: 'Y', s: 'a', n: 5 }, attrs: ATTRS.map(a => (a.nome === 'Valor' ? { ...a, own: 1 } : a)), // own: texto da conta próprio do baralho
    comp: { cols: ['R', 'Y', 'G', 'B'], rep: 3, skip: 0, p2: 0, wild: 0, clear: 0, extra: 14 },
    rules: { ...R, eq: 15 },
  },
  caos: { // o dobro de Coringas e Limpar; metas +15 %
    sample: { c: 'G', s: 'd', n: 6 }, attrs: ATTRS,
    comp: { cols: ['R', 'Y', 'G', 'B'], rep: 2, skip: 1, p2: 1, wild: 6, clear: 6, extra: 10 },
    rules: { ...R, tgt: 1.15 },
  },
  fauna: { // 54 cartas fixas (PRD §20.1): cada Valor aparece uma vez em cada Família, com a dieta do animal no lugar do Tipo
    sample: { c: 'G', s: 'b', n: 8 }, attrs: ATTRS,
    // a = herbívoro, b = carnívoro, c = onívoro, d = insetívoro; a posição é o Valor
    comp: { cols: ['R', 'Y', 'G', 'B'], fixas: { G: 'bdacbdacbd', B: 'acbdacbdac', Y: 'dbcadbcadb', R: 'cadbcadbca' }, rep: 0, skip: 1, p2: 1, wild: 2, clear: 2, pedra: 2, extra: 0 },
    rules: { ...R, cadeia: 1 }, // carnívoro come o herbívoro menor encostado nele, na mesma forma
  },
  espaco: { // 54 cartas fixas (PRD §20.1), com o astro no lugar do Tipo e a massa no Valor
    sample: { c: 'Y', s: 'b', n: 7 }, attrs: ATTRS,
    // a = estrela, b = planeta, c = lua, d = cometa; a posição é o Valor
    comp: { cols: ['R', 'Y', 'G', 'B'], fixas: { G: 'bdbaddcabc', B: 'cccdbabdaa', Y: 'aadbccdbdb', R: 'dbacabaccd' }, rep: 0, skip: 1, p2: 1, wild: 2, clear: 2, pedra: 2, extra: 0 },
    rules: { ...R, orbita: 1 }, // estrela, planeta e lua em fila formam o Alinhamento
  },
  fe: { // 54 cartas fixas (PRD §20.1), presente da 1ª vitória: cada Valor tem um santo, uma luz, uma igreja e uma festa
    sample: { c: 'B', s: 'b', n: 6 }, attrs: ATTRS,
    // a = santo, b = luz, c = igreja, d = festa; a posição é o Valor
    comp: { cols: ['R', 'Y', 'G', 'B'], fixas: { G: 'bdacbdacbd', B: 'acbdacbdac', Y: 'dbcadbcadb', R: 'cadbcadbca' }, rep: 0, skip: 1, p2: 1, wild: 2, clear: 2, pedra: 2, extra: 0 },
    rules: { ...R, tgt: 1.15, vela: 1 }, // a carta de luz fica no tabuleiro na 1ª vez que pontua
  },
};
export const DECK_IDS = Object.keys(DECKS);
