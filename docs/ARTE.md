# Arte das cartas: decisões e prompts

## Decidido em 12/12/2026: cores automáticas no jogo todo

As artes ficam com as cores que o Gemini usar: não há paleta fixa (a paleta duel saiu).
- A conversão é feita no PixelGrid (web), no modo automático, sem paleta.
- Os fundos e símbolos cinza das cartas do baralho base continuam sendo pintados pelo jogo, com a mistura no CSS.
- As 4 cores do jogo (vermelho, amarelo, verde e azul) ficam como estão.

---

## Regras de todas as gerações

- **Cores:** livres, as que o Gemini usar.
- **Grade:** a carta tem exatamente 96 × 128 pixels de arte (retrato) ou 96 × 96 (quadrada). Cada pixel de arte ocupa 18 × 18 px, então a imagem tem 1728 × 2304 px (retrato) ou 1728 × 1728 px (quadrada).
- **Uma cor por célula:** cada célula da grade é uma única cor sólida.
- **Camadas:** cada peça é desenhada na tela da carta inteira, já na posição final, com o resto transparente. Assim todas as camadas se empilham sem ajuste.
- **Sem texto nem número na arte:** o jogo escreve por cima.
- **Conversão:** PixelGrid (`C:\dev\pixel-grid`, também em https://pixel-grid.pages.dev), no modo automático e sem paleta. Confira se o 1x saiu com 96 × 128 (ou 96 × 96). Se sair diferente, gere de novo. O xadrez falso que a IA pinta no lugar da transparência é removido sozinho.

Posições fixas, em pixels de arte a partir do canto superior esquerdo (retrato / quadrada):
- Caixa do número (vazia, o jogo escreve): x 4–15, y 4–15; espelho em x 80–91, y 112–123 / y 80–91.
- Símbolo pequeno ou ícone: x 5–14, y 19–28; espelho girado 180° em x 81–90, y 99–108 / y 67–76.

---

## Prompts (copie o bloco inteiro)

### Baralho base: fundo da carta (gere duas vezes: retrato e quadrado)

Usa 5 cinzas neutros: é uma peça de trabalho que o jogo pinta.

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

Cada carta da Fauna é feita de 4 camadas, de baixo para cima: **habitat → animal → borda → ícone de dieta**. Em cada prompt você troca só a primeira linha em maiúsculas (`HABITAT:`, `ANIMAL:`, `BORDER:` ou `DIET:`) e a linha `FORMAT:` (portrait ou square).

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

Glows are made with dithering, never with gradients.

THE CELESTIAL BODY IS THE ART: one full-bleed space scene, the body as the clear subject, with depth (distant stars, nebula), lit by the card's star type. No inner box or window behind it.

THE BORDER IS THE STAR TYPE, 4 art pixels thick, one dominant hue, subtle texture only:
red dwarf = deep red with plasma filaments · yellow star = golden yellow with corona rays · blue giant = bright blue with crystalline streaks · white star with aurora = green with aurora ribbons.

CORNER TABS: the border widens into an L-shaped tab in the top-left and bottom-right corners (the bottom-right one rotated 180°). The tabs are solid border, not holes. Positions in art pixels from the top-left:
- Number box, left EMPTY in flat border color (the game draws the number): x 4–15, y 4–15, and x 80–91, y 112–123.
- Body icon, 10 x 10, right below the number box: x 5–14, y 19–28, and rotated 180° at x 81–90, y 99–108.
- Body icons: star = four-point sparkle · planet = sphere with a ring · moon = crescent · comet = small head with a tail.
- The scene never covers the tabs.
```
