# Menu v2: por que ficou abaixo do mock, e o que fazer

## Perguntas (responda com número e letra, ou "ok" para as recomendações)

**1. Caminho**
- **A. (recomendado) Uma cena única, sem texto, e o código por cima.**
  - Pedir ao Gemini a mesma imagem do mock, sem nenhum texto: páginas só com a pauta, etiquetas e abinhas vazias. O prompt está abaixo.
  - O jogo mostra essa cena como fundo de um palco 16:9.
  - O código escreve os textos (nos 3 idiomas), o sublinhado, o foco, o saldo e as telas de dentro, todos nas posições da cena.
  - Só ficam como camadas separadas o que se mexe: a chama e o halo, e depois o piscar do corvo.
- B. Usar o mock exatamente como está, com o código só pondo áreas clicáveis por cima.
  - Não serve: o texto vem dentro da imagem (sem inglês e espanhol), o "SAIR" fica, e o hover e as telas de dentro não teriam onde ser desenhados.
- C. Manter as peças separadas, mas ampliar tudo (escala 2×), refazer a montagem e acrescentar luz e vinheta por código.
  - Fica mais perto do mock, mas nunca igual: as peças foram geradas separadas e em densidades diferentes.

**2. Nitidez da cena**
O mock não tem grade de pixel de verdade: o pixel dele mede cerca de 3,6 px na imagem, abaixo dos 7 px que o PixelGrid acerta com segurança.
- **A. (recomendado)** Mostrar a cena com escala livre, para caber na tela (com suavização na redução). É o mesmo visual do mock de que você gostou. Os textos do código continuam em pixel nítido.
  - Isso abre uma exceção à regra "escala inteira" do CLAUDE.md, só para a cena de fundo.
- B. Converter a cena no PixelGrid para uma grade de 960 × 540 e mostrar em escala inteira (2× em 1080p, 4× em 4K). Fica nítida, mas com o risco de a conversão estragar detalhes finos.

**3. Telas de dentro e virada de página**
- **A. (recomendado)** As telas de dentro são desenhadas sobre as páginas vazias da própria cena. A virada usa um recorte da página da cena, para manter a mesma densidade.
- B. Manter as peças D/E atuais (página, verso, sombra) para a virada.

## Diagnóstico (comparando a captura do CI com o mock)

1. **Proporção dos objetos.** No mock, o corvo tem cerca de 20% da largura da tela, a lamparina 15%, o JOGAR uns 45 px de altura e a moldura do baú 4%. No jogo: corvo 9%, lamparina 9%, JOGAR 24 px, moldura 2,6%. O livro tem a mesma largura nos dois, mas tudo em volta encolheu. Daí o aspecto vazio.
2. **Luz.** O mock tem a luz quente da lamparina na madeira, uma vinheta escura nas bordas e sombra sob o livro. O jogo tem luz chapada.
3. **O livro.** No mock ele tem volume: páginas empilhadas, curva na dobra, cantos dourados. O 9-slice dá um retângulo plano.
4. **Composição.** O mock é uma cena só, desenhada de uma vez; as peças combinam em cor, luz e densidade. As nossas foram geradas separadas, com densidades de 5,8 a 9 px por pixel de arte.
5. **Texto.** O mock usa letras grandes, de tinta, centralizadas. O jogo usa a Fusion em 3×, alinhada à esquerda.

## Prompt da cena limpa (anexar o mock `velhaco_design_menuprincipal_v2.jpeg`)

```text
Edit the attached image. Keep EVERYTHING exactly the same — the chest, the wood, the crow, the lantern, the coins, the bag, the chalk doodles, the book, the pencil, the dice, the lighting, the colors, the composition and the size of every object — with only these changes:
- Remove ALL text and letters. The left page is blank paper with only the ruled lines (no title, no VELHACO, no menu words, no ink doodles around the title).
- The three paper labels on the right page are empty (no words, no icons inside them).
- The small tabs on the book's edge are empty (no question marks, no symbols).
- Remove the leather strap clasps' text if any. No letters or numbers anywhere in the image.
Same 16:9 size, same pixel art style.
```

## Cena limpa recebida (12/12/2026)
`Downloads\VELHACO\menu\M1_cena_limpa_desktop.jpg` (2688 × 1512).

## Prompt da cena do celular, 9:16 (anexar `M1_cena_limpa_desktop.jpg`)

```text
Using the attached image as the style and object reference, draw the SAME scene recomposed for a PORTRAIT phone screen, 9:16 (1512 x 2688). Same pixel art style, same pixel size, same colors, same warm lantern lighting with a dark vignette at the edges. NO text, NO letters, NO numbers, NO symbols anywhere.

COMPOSITION, from top to bottom:
- The same steel-and-brass chest frame around the whole image, the same dark wood planks inside it (planks run horizontally).
- TOP (top 8% of the image): only wood and the frame — keep it empty (phone notch area).
- The crow, the same character, smaller (about 30% of the image width), perched on the top edge of the notebook page, at the top-left.
- The lantern, smaller (about 15% of the width), on the wood at the top-right, glowing.
- CENTER: ONE single notebook page seen from above, large: about 80% of the image width and 60% of its height, centered. It is the same old cream ruled paper as the reference, with the book's red leather cover and brass corner visible just around its edges. The upper two-thirds of the page are BLANK ruled paper (text will be added later). In the lower third of the page: three EMPTY torn paper labels stacked vertically, centered, like the reference labels, nothing written or drawn in them.
- On the right edge of the page: four small EMPTY paper index tabs sticking out, stacked vertically.
- The green ribbon bookmark hanging from the bottom of the page.
- BOTTOM (below the page, above the bottom frame): the cloth coin bag and the two coins on the left, the chalk tic-tac-toe on the right, drawn on the wood. Keep the bottom 6% of the image free of important details (phone home bar).
- No pencil, no dice, no ink doodles on the page.
```

## Tela da partida (recebida em 12/12/2026, ainda não implementada)
Referência: `Downloads\VELHACO\menu\M2_ref_jogo.jpg`. Cena limpa v1: `M2_cena_jogo_v1.jpg` (descartada).

Problemas da cena limpa v1:
- Ainda tem texto em português pintado: VELHACO, BOLAS, XIS, JOGADAS, DESCARTES, TOSTÕES e os símbolos ○ × ★ $. Em inglês e espanhol ficaria errado, e o código não alinha números a palavras pintadas.
- A lamparina e o suporte de madeira sumiram.
- O carimbo JOGAR e o saco DESCARTAR sumiram. Como são botões, devem vir **como peças separadas** (sem texto), para o código mostrar estado (apertado, desativado).
- A grade a giz e os 5 selos vazios estão bons e podem ficar na cena.

Prompt para a nova cena limpa (anexar `M2_ref_jogo.jpg`):
```text
Edit the attached image. Keep EVERYTHING exactly the same — the chest frame, the wood, the crow, the open notebook, the hanging lantern with its wooden post, the chalk tic-tac-toe grid, the deck of cards, the lighting, the colors, the composition and the size of every object — with only these changes:
- Remove ALL text, letters, numbers and symbols: the notebook pages are blank ruled paper (no VELHACO, no labels, no circles, no x marks, no stars, no lines drawn by hand).
- Remove all the cards: the chalk tic-tac-toe grid is empty, and there are no cards at the bottom (just wood there).
- The five bottle caps at the top become five EMPTY chalk-drawn wavy circles.
- Remove the wooden stamp and the cloth sack (they will be separate pieces); wood in their place.
- Remove the number next to the deck.
Same 16:9 size, same pixel art style.
```

Cena limpa recebida: `Downloads\VELHACO\menu\M2_cena_jogo_limpa.jpeg` (a versão com a grade a giz inteira; a de grade cortada ficou como `M2_cena_jogo_limpav0.jpeg`).

Peças prontas (recortadas, sem magenta, reduzidas a 52% para a escala da cena): `N1_carimbo.png` (317 × 353), `N2_carimbo_apertado.png`, `N3_saco.png`, `N4_saco_aberto.png`. Prévia: `M2_previa_pecas.jpg` (carimbo em x 2250, y 740; saco em x 1880, y 1110, entre a grade e o baralho).

### Peças separadas: carimbo e saco (folha 16:9; anexar `M2_ref_jogo.jpg` e `M2_cena_jogo_limpa.jpeg`)
Gerar 16:9. Converter só para remover o fundo magenta (o `recorte.py` limpa a franja rosada). Elas vão por cima da cena, então precisam da mesma escala da referência.

```text
Using the two attached images as the style reference (same painted pixel art, same outline, same warm lantern light coming from the upper left, same scale as the objects in the first image), draw a SPRITE SHEET of 4 separate game pieces on a flat solid #ff00ff magenta background. No text, no letters, no numbers, no symbols anywhere. No shadows on the background, no checkerboard, nothing touching the edges.

Image 16:9 (2688 x 1512), split into 4 equal quarters; one piece centered in each quarter, each piece about 300 x 330 px (the same size as the stamp and the sack in the first image):
1. TOP-LEFT — WOODEN STAMP, resting: the same rubber stamp as in the first image (rounded wooden handle with two brass studs, rectangular wooden block), seen from the same angle, standing upright. The side of the block that faced the viewer is PLAIN WOOD, completely blank (no engraving, no letters).
2. TOP-RIGHT — WOODEN STAMP, pressed: the same stamp pushed down: the handle lower and slightly squashed toward the block, the block wider at the bottom as if pressing on the table, with a small dark ink edge at the base. Same blank front.
3. BOTTOM-LEFT — CLOTH SACK, closed: the same burlap sack as in the first image, tied at the top with a rope, standing. The front of the sack is PLAIN burlap, completely blank (no painted word, no stencil).
4. BOTTOM-RIGHT — CLOTH SACK, open: the same sack with the rope loose and the mouth open wide, slightly slumped, the dark inside visible. Same blank front.

Each piece has a 1px dark outline and its own small contact shadow drawn as part of the piece (a thin dark ellipse right under it, solid pixels, no soft blur).
```

