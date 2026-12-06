// Tutorial guiado: cartas fixas e passos. go = [id da carta, casa], end = pede ENCERRAR,
// ds = pede descarte, give = cartas que entram na mão, fin = último passo.
const K = (c, s, n, id) => ({ c, s, n, id });
const KA = (c, a, id) => ({ c, a, id });

export const TUTORIAL_RUN = {
  deck: [K('B', 'd', 1, 'y'), K('B', 'd', 7, 'x')],
  hand: [K('R', 'a', 5, 'a'), K('R', 'b', 2, 'b'), K('R', 'c', 4, 'c'), K('B', 'b', 3, 'd'), K('G', 'b', 4, 'e')],
  board: Array(9).fill(null),
  moves: 20, disc: 1, target: 250, tutorial: true,
};

export const TUTORIAL = [
  { t: '<b>Esta é uma partida de treino.</b> Cada carta tem <b>Família</b>, <b>Tipo</b> (● ▲ ■ ◆) e <b>Valor</b>. Toque na carta que pisca e depois na casa que pisca.', go: ['a', 6] },
  { t: 'Você joga até <b>2 cartas por jogada</b>. Coloque a próxima ao lado.', go: ['b', 7] },
  { t: '<b>Soma (+).</b> Uma forma precisa de cartas iguais em uma coisa: mesma Família, mesmo Tipo ou mesmo Valor. Mesma <b>Família</b> = <b>+</b> (soma o Valor). Complete a linha vermelha.', go: ['c', 8] },
  { t: '<b>Linha pronta!</b> A prévia mostra a conta. Ela só pontua quando você toca em <b>✔ ENCERRAR</b>.', end: 1 },
  { t: '<b>Multiplicação (×).</b> Mesmo <b>Tipo</b> = <b>×</b>: multiplica pelo Valor da carta. Comece uma nova linha.', give: [K('Y', 'b', 5, 'f')], go: ['d', 6] },
  { t: 'Mais uma carta com o mesmo Tipo (▲).', go: ['e', 7] },
  { t: 'Feche a linha. Famílias diferentes também dão Xis extra (Trio ×2).', go: ['f', 8] },
  { t: 'Veja a conta na prévia e encerre a jogada.', end: 1 },
  { t: '<b>Forma T.</b> Vamos montar uma: primeiro 3 cartas em linha na horizontal.', give: [K('G', 'a', 2, 'g'), K('G', 'c', 6, 'h'), K('G', 'b', 3, 'i'), K('G', 'a', 6, 'j')], go: ['g', 6] },
  { t: 'Segunda carta da linha.', go: ['h', 7] },
  { t: 'Terceira carta. Antes de pontuar, vamos transformar a linha em T.', go: ['i', 8] },
  { t: 'Uma carta <b>em cima do meio</b> forma o T e <b>multiplica</b> o total pelo Valor dela. Ela também precisa ser da mesma Família (Verde). Mesmo Valor = <b>=</b> (+10).', go: ['j', 4] },
  { t: '<b>Cartas de ação.</b> <b>Pular</b> não conta como uma das 2 cartas da jogada. Coloque-a no canto.', give: [KA('R', 'skip', 'k')], go: ['k', 0] },
  { t: '<b>+2</b> compra 2 cartas na hora.', give: [KA('G', 'p2', 'l')], go: ['l', 1] },
  { t: '<b>Coringa</b>: escolha a Família no seletor e depois toque na casa.', give: [KA('W', 'wild', 'm')], go: ['m', 2] },
  { t: '<b>Limpar</b> remove uma carta do tabuleiro (ela some e não ocupa casa). Remova a carta do canto.', give: [KA('W', 'clear', 'n')], go: ['n', 0] },
  { t: '<b>Descartar</b> troca a carta selecionada por outra (tem limite por fase). Selecione uma carta e toque em <b>↻</b>.', ds: 1 },
  { t: '<b>Treino completo!</b> Você chegou perto da meta. Em cada fase a meta sobe, e entre as fases você visita o <b>Mascate</b> para comprar <b>Trapaças</b> permanentes.', fin: 1 },
];
