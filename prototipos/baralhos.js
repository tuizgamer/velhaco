// Protótipo local (não vai para o jogo): 3 cartas de exemplo por baralho inicial, com o CSS real das cartas.
import '../src/style.css';
import './proto.css';

const COR = { R: 'Vermelho', Y: 'Amarelo', G: 'Verde', B: 'Azul', W: 'Coringa' };
const ACT = { skip: ['Pular', '<i class="art px-chev"></i>'], wild: ['Coringa', '<i class="pa pa-star"></i>'], clear: ['Limpar', '<i class="pa pa-broom"></i>'] };
// mesma marcação de cardEl() em src/main.js (versão da mão)
function card(c) {
  const a = c.a, k = a && a !== 'p2' ? a : c.s, big = a === 'p2' ? '+2' : String(c.n);
  const ty = a === 'p2' ? '<i class="ty t2">+2</i>' : `<i class="ty"><i class="mn mn-${k}"></i></i>`;
  const win = `<span class="wn">${a && a !== 'p2' ? ACT[a][1] : `<b class="nm" data-n="${big}">${big}</b>`}</span>`;
  const name = a && a !== 'p2' ? ACT[a][0] : COR[c.c];
  return `<div class="pc"><div class="card k${c.c} a-${a || 'n'}">${ty}${a ? '' : `<i class="vl">${c.n}</i>`}${win}<span class="fm">${name}${a === 'p2' ? '' : `<i class="mn mn-${k}"></i>`}</span></div></div>`;
}

const DECKS = [
  {
    id: 'ini', nome: 'Inicial', estilo: 'Feira (o de hoje)', selo: 'V', regra: '4 Famílias, 4 Tipos, Valores 0–9 e cartas de ação. O baralho de hoje.',
    destrava: 'Já vem',
    cartas: [
      [{ c: 'R', s: 'b', n: 7 }, 'Carta comum: Família, Tipo e Valor.'],
      [{ c: 'Y', a: 'p2' }, '+2: compra 2 cartas.'],
      [{ c: 'W', a: 'wild' }, 'Coringa: vira a Família que você escolher.'],
    ],
  },
  {
    id: 'mono', nome: 'Monocromo', estilo: 'Xilogravura de cordel: papel, tinta preta e hachuras', selo: '◐', regra: 'Só 2 Famílias (Vermelho e Azul). Forma de uma Família só vale Xis ×4 (no Inicial é ×3).',
    destrava: 'Armazém (Baralheiro)',
    cartas: [
      [{ c: 'R', s: 'c', n: 4 }, 'Vermelho: metade do baralho.'],
      [{ c: 'R', s: 'a', n: 4 }, 'Mesma Família e mesmo Valor: liga duas vezes.'],
      [{ c: 'B', s: 'd', n: 9 }, 'Azul: a outra metade.'],
    ],
  },
  {
    id: 'num', nome: 'Numerólogo', estilo: 'Caderno quadriculado: régua, papel milimetrado e número a caneta', selo: '#', regra: 'Sem cartas de ação: só números. O laço de Valor (=) soma +15 (no Inicial é +10).',
    destrava: 'Armazém (Baralheiro)',
    cartas: [
      [{ c: 'Y', s: 'a', n: 5 }, 'Valor 5…'],
      [{ c: 'G', s: 'c', n: 5 }, '…liga com outro 5 de qualquer Família.'],
      [{ c: 'B', s: 'b', n: 0 }, 'Mais cartas de cada Valor: Linhas de Valor ficam comuns.'],
    ],
  },
  {
    id: 'caos', nome: 'Caos', estilo: 'Azulejo quebrado: bordas rachadas, janela torta e número tremido', selo: '?', regra: 'O dobro de Coringas e de Limpar. Metas +15 %.',
    destrava: 'Vencer 3 Velhas',
    cartas: [
      [{ c: 'W', a: 'wild' }, '6 Coringas no baralho (o Inicial tem 3).'],
      [{ c: 'W', a: 'clear' }, '6 Limpar: tira uma carta do tabuleiro.'],
      [{ c: 'G', s: 'd', n: 6 }, 'Cartas comuns em menor número.'],
    ],
  },
];

document.getElementById('pp').innerHTML = `<h1>Baralhos iniciais: 3 cartas de exemplo</h1><p class="pp-nt">Protótipo de baixa fidelidade. As cartas usam o desenho real do jogo; cada baralho tem moldura, janela, número e verso próprios; Família, Tipo e Valor ficam sempre no mesmo lugar.</p>` +
  `<section class="pp-dp pp-cmp"><div class="pp-tx"><h2>A mesma carta (Vermelho ▲ 7) nos 4 baralhos</h2></div><div class="pp-cs">${DECKS.map(d => `<figure class="d-${d.id}"><div class="pp-cw">${card({ c: 'R', s: 'b', n: 7 })}</div><figcaption>${d.nome}</figcaption></figure>`).join('')}</div></section>` +
  DECKS.map(d => `<section class="pp-dp d-${d.id}"><div class="pp-vs">${d.id === 'ini' ? '<img src="/brand/VERSO-1.png" alt="">' : '<div class="pp-verso"></div>'}</div><div class="pp-tx"><h2>${d.nome}</h2><p class="pp-es">Visual: ${d.estilo}</p><p>${d.regra}</p><p class="pp-dt">Destrava: ${d.destrava}</p></div>` +
    `<div class="pp-cs">${d.cartas.map(([c, l]) => `<figure><div class="pp-cw">${card(c)}</div><figcaption>${l}</figcaption></figure>`).join('')}</div></section>`).join('');
