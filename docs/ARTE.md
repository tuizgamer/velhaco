# Arte das cartas: decisões e prompts

## Perguntas para decidir (11/12/2026)

**1. A paleta duel (256 cores) e as cartas pintadas pelo jogo.**
O jogo pinta os fundos e símbolos cinza na cor de cada carta (mistura `hard-light` no CSS). Essa conta precisa de cinzas neutros, e a paleta não tem nenhum: o cinza do meio (#808080) fica a 18 de distância da cor mais próxima (#73737f, azulada). As cores que a mistura produz na tela também ficam fora da paleta.
- **A. (recomendado) Pintar antes, no script.** Você continua gerando só as peças cinza. O `fix.py` gera as 4 cores de cada peça e encaixa o resultado na paleta. No jogo, cada carta usa a imagem já colorida (40 arquivos minúsculos, uns 20 KB no total). Todas as cores na tela ficam dentro da paleta.
- B. Manter a mistura no CSS, como no teste. Menos arquivos, mas as cores das cartas ficam fora da paleta.

**2. As 4 cores do jogo (vermelho, amarelo, verde, azul) passam para cores da paleta?**
Hoje nenhuma delas está na paleta (a mais próxima de cada uma fica a uma distância de 30 a 42). Sugestão das mais próximas: vermelho #d94a69, amarelo #ffbc4e, verde #7fbd39, azul #24aed6.
- **Recomendado: sim**, num PR separado, conferido pelas capturas de tela. As cores mudam no jogo inteiro (HUD, botões, tabuleiro).

---

## Regras de todas as gerações

- **Paleta:** só as 256 cores da paleta duel. Nos prompts coloridos, troque `[PALETA]` pela linha da seção abaixo (copie a linha inteira). O `fix.py` ainda encaixa cada pixel na cor mais próxima dela.
- **Grade:** a carta tem exatamente 96 × 128 pixels de arte (retrato) ou 96 × 96 (quadrada). Cada pixel de arte ocupa 18 × 18 px, então a imagem tem 1728 × 2304 px (retrato) ou 1728 × 1728 px (quadrada).
- **Uma cor por célula:** cada célula da grade é uma única cor sólida.
- **Camadas:** cada peça é desenhada na tela da carta inteira, já na posição final, com o resto transparente. Assim todas as camadas se empilham sem ajuste.
- **Sem texto nem número na arte:** o jogo escreve por cima.
- **Conversão:** `pixelgrid <pasta> -o <saída> --preset velhaco-card` (ou `--preset velhaco-square` para as quadradas). O preset usa a célula 18, a tela inteira e a paleta duel, e marca erro se o arquivo não sair com 96 × 128 (ou 96 × 96). Nesse caso, gere de novo. O xadrez falso que a IA pinta no lugar da transparência é removido sozinho. Ferramenta: `C:\dev\pixel-grid` (substitui o `fix.py`).

Posições fixas, em pixels de arte a partir do canto superior esquerdo (retrato / quadrada):
- Caixa do número (vazia, o jogo escreve): x 4–15, y 4–15; espelho em x 80–91, y 112–123 / y 80–91.
- Símbolo pequeno ou ícone: x 5–14, y 19–28; espelho girado 180° em x 81–90, y 99–108 / y 67–76.

## Paleta (copie a linha inteira no lugar de `[PALETA]`)

```text
#000000, #222323, #434549, #626871, #828b98, #a6aeba, #cdd2da, #f5f7fa, #625d54, #857565, #9e8c79, #aea189, #bbafa4, #ccc3b1, #eadbc9, #fff3d6, #583126, #733d3b, #885041, #9a624c, #ad6e51, #d58d6b, #fbaa84, #ffce7f, #002735, #003850, #004d5e, #0b667f, #006f89, #328ca7, #24aed6, #88d6ff, #662b29, #94363a, #b64d46, #cd5e46, #e37840, #f99b4e, #ffbc4e, #ffe949, #282b4a, #3a4568, #615f84, #7a7799, #8690b2, #96b2d9, #c7d6ff, #c6ecff, #002219, #003221, #174a1b, #225918, #2f690c, #518822, #7da42d, #a6cc34, #181f2f, #23324d, #25466b, #366b8a, #318eb8, #41b2e3, #52d2ff, #74f5fd, #1a332c, #2f3f38, #385140, #325c40, #417455, #498960, #55b67d, #91daa1, #5e0711, #82211d, #b63c35, #e45c5f, #ff7676, #ff9ba8, #ffbbc7, #ffdbff, #2d3136, #48474d, #5b5c69, #73737f, #848795, #abaebe, #bac7db, #ebf0f6, #3b303c, #5a3c45, #8a5258, #ae6b60, #c7826c, #d89f75, #ecc581, #fffaab, #31222a, #4a353c, #5e4646, #725a51, #7e6c54, #9e8a6e, #c0a588, #ddbf9a, #2e1026, #49283d, #663659, #975475, #b96d91, #c178aa, #db99bf, #f8c6da, #002e49, #004051, #005162, #006b6d, #008279, #00a087, #00bfa3, #00deda, #453125, #614a3c, #7e6144, #997951, #b29062, #cca96e, #e8cb82, #fbeaa3, #5f0926, #6e2434, #904647, #a76057, #bd7d64, #ce9770, #edb67c, #edd493, #323558, #4a5280, #64659d, #7877c1, #8e8ce2, #9c9bef, #b8aeff, #dcd4ff, #431729, #712b3b, #9f3b52, #d94a69, #f85d80, #ff7daf, #ffa6c5, #ffcdff, #49251c, #633432, #7c4b47, #98595a, #ac6f6e, #c17e7a, #d28d7a, #e59a7c, #202900, #2f4f08, #495d00, #617308, #7c831e, #969a26, #b4aa33, #d0cc32, #622a00, #753b09, #854f12, #9e6520, #ba882e, #d1aa39, #e8d24b, #fff64f, #26233d, #3b3855, #56506f, #75686e, #917a7b, #b39783, #cfaf8e, #fedfb1, #1d2c43, #2e3d47, #394d3c, #4c5f33, #58712c, #6b842d, #789e24, #7fbd39, #372423, #53393a, #784c49, #945d4f, #a96d58, #bf7e63, #d79374, #f4a380, #2d4b47, #47655a, #5b7b69, #71957d, #87ae8e, #8ac196, #a9d1c1, #e0faeb, #001b40, #03315f, #07487c, #105da2, #1476c0, #4097ea, #55b1f1, #6dccff, #554769, #765d73, #977488, #b98c93, #d5a39a, #ebbd9d, #ffd59b, #fdf786, #1d1d21, #3c3151, #584a7f, #7964ba, #9585f1, #a996ec, #baabf7, #d1bdfe, #262450, #28335d, #2d3d72, #3d5083, #5165ae, #5274c5, #6c82c4, #8393c3, #492129, #5e414a, #77535b, #91606a, #ad7984, #b58b94, #d4aeaa, #ffe2cf, #721c03, #9c3327, #bf5a3e, #e98627, #ffb108, #ffcf05, #fff02b, #f7f4bf
```

---

## Prompts (copie o bloco inteiro)

### Baralho base: fundo da carta (gere duas vezes: retrato e quadrado)

Usa os 5 cinzas neutros, uma exceção à paleta (ver pergunta 1): é uma peça de trabalho que o jogo pinta.

```text
Pixel art game asset for an original card game: a playing card BACKGROUND in NEUTRAL GRAYSCALE (it will be tinted later). Strict pixel art: no anti-aliasing, no blur, no gradients, no text, no numbers, no symbols. Light from the top-left. Transparent background outside the card.

EXACT GRID — the most important rule:
- The card is a grid of exactly 96 x 128 art pixels (portrait) — or 96 x 96 art pixels (square).
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The image is exactly 1728 x 2304 px (portrait) — or 1728 x 1728 px (square).
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color, edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use EXACTLY these 5 grays and nothing else:
#262626 outline · #595959 shadow · #808080 base (becomes the card color) · #a6a6a6 light · #e6e6e6 shine

DRAW:
- The whole card filled flat with #808080, 1px #262626 outline, slightly rounded corners.
- A thin #a6a6a6 inner border line, inset 3 art pixels, with small L-shaped corner brackets in the 4 corners.
- A 1-pixel checkerboard dither: #e6e6e6 in the top-right corner, #595959 in the bottom-left corner.

KEEP FLAT #808080 (the game draws on top of these areas), positions in art pixels from the top-left:
- Number boxes: x 4–15, y 4–15, and x 80–91, y 112–123 (square: y 80–91).
- Small symbol areas: x 5–14, y 19–28, and x 81–90, y 99–108 (square: y 67–76).
- The center of the card.
```

### Baralho base: símbolo grande (gere 4 vezes; troque só a palavra depois de SHAPE: circle, triangle, square, diamond)

```text
Pixel art game asset for an original card game: one BIG CARD SYMBOL in NEUTRAL GRAYSCALE (it will be tinted later). Strict pixel art: no anti-aliasing, no blur, no gradients, no text, no numbers. Light from the top-left. Transparent background.

SHAPE: circle

EXACT GRID — the most important rule:
- The canvas is the full card: a grid of exactly 96 x 128 art pixels.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The image is exactly 1728 x 2304 px. Everything except the symbol is transparent.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use EXACTLY these 5 grays and nothing else:
#262626 outline · #595959 shadow · #808080 base · #a6a6a6 light face · #e6e6e6 shine

DRAW:
- Only the symbol, centered on the canvas, about 52 art pixels wide.
- A raised bevelled tile: face #a6a6a6, 1–2 px bevel in #808080 and #595959, 1px #262626 outline, one small #e6e6e6 shine at the top-left.
- Keep a flat, calm #a6a6a6 area of 24 x 24 art pixels in the middle of the symbol: the game draws the big number there.
```

### Baralho base: símbolo de canto (gere 4 vezes; troque só a palavra depois de SHAPE)

```text
Pixel art game asset for an original card game: the SMALL CORNER SYMBOLS of a card, in NEUTRAL GRAYSCALE (they will be tinted later). Strict pixel art: no anti-aliasing, no blur, no gradients, no text, no numbers. Light from the top-left. Transparent background.

SHAPE: circle

EXACT GRID — the most important rule:
- The canvas is the full card: a grid of exactly 96 x 128 art pixels.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The image is exactly 1728 x 2304 px. Everything except the two symbols is transparent.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use EXACTLY these 5 grays and nothing else:
#262626 outline · #595959 shadow · #808080 base · #a6a6a6 light face · #e6e6e6 shine

DRAW, positions in art pixels from the top-left:
- One small symbol, 10 x 10 art pixels, at x 5–14, y 19–28.
- The same symbol rotated 180°, at x 81–90, y 99–108.
- Simple bevel: face #a6a6a6, shadow #595959, 1px #262626 outline, one #e6e6e6 shine pixel.
```

### Fauna: camadas

Cada carta da Fauna é feita de 4 camadas, de baixo para cima: **habitat → animal → borda → ícone de dieta**. Em cada prompt você troca só a primeira linha em maiúsculas (`HABITAT:`, `ANIMAL:`, `BORDER:` ou `DIET:`) e a linha `FORMAT:` (portrait ou square), e cola a paleta no lugar de `[PALETA]`.

Tabela das 16 cartas (habitat × dieta):
- Floresta: anta (herbívoro), onça-pintada num galho (carnívoro), quati (onívoro), tamanduá-bandeira (insetívoro)
- Oceano: peixe-boi (herbívoro), tubarão (carnívoro), caranguejo nas pedras (onívoro), peixe-arqueiro no mangue (insetívoro)
- Deserto: camelo (herbívoro), cascavel (carnívoro), feneco (onívoro), lagarto-diabo-espinhoso (insetívoro)
- Montanha/vulcão: lhama (herbívoro), puma numa encosta (carnívoro), urso (onívoro), morcego numa caverna iluminada por lava (insetívoro)

#### Fauna: habitat (gere 4 vezes por formato: forest, ocean, desert, mountain volcano)

```text
Pixel art BACKGROUND SCENE layer for an original card game, theme: wildlife habitats. Strict pixel art: no anti-aliasing, no blur, no gradients. No text, no letters, no numbers. No animals, no people, no characters: only the landscape.

HABITAT: forest
FORMAT: portrait

EXACT GRID — the most important rule:
- FORMAT portrait: the canvas is the full card, a grid of exactly 96 x 128 art pixels, image exactly 1728 x 2304 px.
- FORMAT square: the canvas is the full card, a grid of exactly 96 x 96 art pixels, image exactly 1728 x 1728 px.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use ONLY these colors, no other color: [PALETA]

DRAW:
- The landscape fills the WHOLE canvas edge to edge, no border, no frame, no inner box (a separate border layer goes on top).
- Light from the top-left. Depth: sky or canopy far away, simple shapes in the distance, more detail in the foreground.
- Ground line at y 112 (portrait) or y 84 (square), in art pixels from the top: an animal will stand there, so keep the area above it, from x 16 to x 79, calm and not busy.
- Underwater habitats: the same calm area, with the sea floor at the ground line.
```

#### Fauna: animal (gere 16 vezes por formato; troque o nome do animal)

```text
Pixel art CHARACTER layer for an original card game, theme: wildlife. Friendly, ages 13+, no gore. Strict pixel art: no anti-aliasing, no blur, no gradients. No text, no letters, no numbers. Transparent background.

ANIMAL: tapir
FORMAT: portrait

EXACT GRID — the most important rule:
- FORMAT portrait: the canvas is the full card, a grid of exactly 96 x 128 art pixels, image exactly 1728 x 2304 px.
- FORMAT square: the canvas is the full card, a grid of exactly 96 x 96 art pixels, image exactly 1728 x 1728 px.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use ONLY these colors, no other color:  [PALETA]

DRAW:
- Only the animal, whole, facing right, clearly readable, 1px dark outline, light from the top-left. Nothing else: no ground, no plants, no shadow, no frame. Everything except the animal is fully transparent, background, and a png image.
- Position, in art pixels from the top-left: the animal stays inside x 16–79. Portrait: inside y 24–112, feet touching y 112. Square: inside y 12–84, feet touching y 84.
- Flying, swimming or climbing animals: centered in the same area, without touching the bottom line.
```

#### Fauna: borda (gere 4 vezes por formato: forest, ocean, desert, mountain volcano)

```text
Pixel art CARD FRAME layer for an original card game, theme: wildlife habitats. Strict pixel art: no anti-aliasing, no blur, no gradients. No text, no letters, no numbers. Transparent center.

BORDER: forest
FORMAT: portrait

EXACT GRID — the most important rule:
- FORMAT portrait: the canvas is the full card, a grid of exactly 96 x 128 art pixels, image exactly 1728 x 2304 px.
- FORMAT square: the canvas is the full card, a grid of exactly 96 x 96 art pixels, image exactly 1728 x 1728 px.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use ONLY these colors, no other color: [PALETA]

STYLE BY HABITAT, one dominant hue, subtle texture only:
forest = green with vine and leaf texture · ocean = blue with wave texture · desert = sandy yellow with sandstone texture · mountain volcano = red with basalt and lava-crack texture.

DRAW, positions in art pixels from the top-left:
- A frame 4 art pixels thick around the whole card, 1px dark outer outline, slightly rounded outer corners. Everything inside the frame is fully transparent (a scene goes behind it).
- Corner tabs: the frame widens into an L-shaped tab in the top-left corner covering x 4–15, y 4–28, and the same tab rotated 180° in the bottom-right corner covering x 80–91, y 99–123 (square: y 67–91). The tabs are solid frame, not holes.
- Number box, left EMPTY in flat frame color (the game draws the number): x 4–15, y 4–15, and x 80–91, y 112–123 (square: y 80–91).
- Icon spot, left EMPTY in flat frame color (an icon goes on top): x 5–14, y 19–28, and x 81–90, y 99–108 (square: y 67–76).
```

#### Fauna: ícone de dieta (gere 4 vezes por formato: herbivore, carnivore, omnivore, insectivore)

```text
Pixel art ICON layer for an original card game, theme: wildlife diets. Strict pixel art: no anti-aliasing, no blur, no gradients. No text, no letters, no numbers. Transparent background.

DIET: herbivore
FORMAT: portrait

EXACT GRID — the most important rule:
- FORMAT portrait: the canvas is the full card, a grid of exactly 96 x 128 art pixels, image exactly 1728 x 2304 px.
- FORMAT square: the canvas is the full card, a grid of exactly 96 x 96 art pixels, image exactly 1728 x 1728 px.
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color (or fully transparent), edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use ONLY these colors, no other color: [PALETA]

ICONS: herbivore = grass sprout · carnivore = two fangs · omnivore = sprout + fang · insectivore = beetle.

DRAW, positions in art pixels from the top-left:
- One icon, 10 x 10 art pixels, at x 5–14, y 19–28.
- The same icon rotated 180°, at x 81–90, y 99–108 (square: y 67–76).
- Light colors with a 1px dark outline, so it reads on any frame color. Everything else is fully transparent.
```

### Espaço: carta completa (gere 16 vezes; troque só a linha CARD)

Tabela das 16 cartas (tipo de estrela × corpo):
- Anã vermelha: a própria anã com pequenas erupções (estrela), planeta rochoso meio iluminado de vermelho (planeta), lua com crateras em luz vermelha (lua), cometa de cauda avermelhada (cometa)
- Estrela amarela: sol amarelo com coroa larga (estrela), gigante gasoso com anéis (planeta), lua cinza nascendo na borda de um planeta (lua), cometa de cauda dourada (cometa)
- Gigante azul: gigante azul enchendo a carta (estrela), planeta de gelo (planeta), lua gelada com gêiseres (lua), cometa rápido de cauda azul (cometa)
- Estrela branca com aurora: estrela branca numa nebulosa verde (estrela), planeta envolto em auroras verdes (planeta), lua com brilho de aurora no horizonte (lua), cometa verde (cometa)

```text
Pixel art trading card for an original card game, theme: outer space. No text, no letters, no numbers anywhere. No real spacecraft, logos or flags.

CARD: red dwarf · star · the red dwarf itself with small flares

EXACT GRID — the most important rule:
- The card is a grid of exactly 96 x 128 art pixels (portrait).
- Every art pixel is exactly 18 x 18 image pixels, aligned to the grid from the top-left corner.
- The image is exactly 1728 x 2304 px.
- The final image MUST SNAP TO THE GRID: every grid cell is ONE single solid color, edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

PALETTE — use ONLY these colors, no other color: [PALETA]. Glows are made with dithering, never with gradients.

THE CELESTIAL BODY IS THE ART: one full-bleed space scene, the body as the clear subject, with depth (distant stars, nebula), lit by the card's star type. No inner box or window behind it.

THE BORDER IS THE STAR TYPE, 4 art pixels thick, one dominant hue, subtle texture only:
red dwarf = deep red with plasma filaments · yellow star = golden yellow with corona rays · blue giant = bright blue with crystalline streaks · white star with aurora = green with aurora ribbons.

CORNER TABS: the border widens into an L-shaped tab in the top-left and bottom-right corners (the bottom-right one rotated 180°). The tabs are solid border, not holes. Positions in art pixels from the top-left:
- Number box, left EMPTY in flat border color (the game draws the number): x 4–15, y 4–15, and x 80–91, y 112–123.
- Body icon, 10 x 10, right below the number box: x 5–14, y 19–28, and rotated 180° at x 81–90, y 99–108.
- Body icons: star = four-point sparkle · planet = sphere with a ring · moon = crescent · comet = small head with a tail.
- The scene never covers the tabs.
```
