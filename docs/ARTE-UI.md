# Arte da interface: estilo "baú e caderno"

Referências: as duas telas finais (o menu com o caderno aberto e a partida com o tabuleiro a giz) e a carta do tigre. Elas ficam em `referencias-design/`, fora do git.

## Status (12/12/2026)

As perguntas 1 a 3 abaixo foram respondidas com a opção recomendada:
- virada de página falsa, feita pelo código;
- Fusion Bold Pixel e Fusion Pixel;
- em 1080p, 1 pixel de arte = 1 pixel da tela.

**Próximo passo:** as folhas A, C a L estão prontas e o menu do computador está sendo montado com elas (ver [MENU.md](MENU.md)). Falta a folha B (mesa escura): por enquanto é uma cor chapada.

## Perguntas respondidas

**1. A animação de virar a página.**
Uma página que gira em 3D (CSS) distorce os pixels, e um sprite gerado por IA não cabe (a página tem cerca de 480 × 640 pixels de arte).
- **A. (recomendado)** Virada "falsa", feita pelo código.
  - A página encolhe na horizontal em 6 passos de pixel inteiro até virar uma linha, mostra o verso e abre do outro lado.
  - Uma faixa de sombra acompanha o movimento.
  - O texto some durante a virada e aparece na página nova.
  - Dura cerca de 300 ms, com som de papel.
  - Com "Animação: 0×" nas configurações, a troca é instantânea.
  - Peças necessárias: só o verso da página e a faixa de sombra.
- B. Desenhar à mão uma página menor dobrando, com 4 a 6 quadros, por cima da página real. Fica mais bonito e dá muito mais trabalho.

**2. Qual fonte?**
As duas são OFL-1.1 (uso comercial e embutir no jogo permitidos) e cobrem o português.
- **Fusion Bold Pixel** (TakWolf): 8, 10 e 12 px, nas versões proporcional e monoespaçada, em negrito.
- **Poxiao Pixel** (DWNfonts): só 12 px e só monoespaçada, feita para chinês.
- **Recomendado:**
  - Fusion Bold Pixel 12 px para títulos e botões.
  - Fusion Pixel (a versão normal, do mesmo autor e com as mesmas medidas) para texto corrido.
  - A Poxiao só entra se passar no teste de "5/S" e "Z/2" melhor que a Fusion.
  - Os arquivos são baixados da fonte original (GitHub e itch.io) e servidos pelo próprio site, não pelo fontpixel.com, por causa da CSP.
  - Antes, conferir no `OFL.txt` original se há "Reserved Font Name". Se houver, converter o formato obriga a trocar o nome.
- Nenhuma das duas é manuscrita. O ar de "escrito à mão" do caderno fica com o logo (que é arte), os rabiscos e o sublinhado.

**3. Tamanho da carta na tela.**
- **Recomendado:** um pixel de arte é um pixel da tela num monitor de 1080p. A carta de 180 × 240 fica do tamanho da carta do mock da partida.
- Veja a regra de escala abaixo.

---

## Decisões (respostas de 12/12/2026)

1. **Densidade única, a das cartas.** A carta em pé tem **180 × 240 pixels de arte**. A carta do tabuleiro tem 180 × 180. Tudo o mais (menu, baú, livro, corvo) é desenhado nessa mesma densidade.
2. **Nesta rodada não entram cartas**: só o menu e os objetos de fora das cartas.
3. **Todo texto que muda com o idioma é escrito pelo jogo**, com a fonte. Na arte só vai o logo.
4. **Itens agrupados são aceitos:** várias peças numa folha, ou símbolos dentro de adesivos e selos.
   - Quando o símbolo pode trocar, a base do adesivo vem vazia e os símbolos vêm à parte.
   - Quando a combinação é fixa, ela pode vir pronta.
5. **O menu é um livro que vira as páginas.** O item escolhido abre a página dele. A animação está na pergunta 1.
6. **As fontes estão em avaliação** (pergunta 2).
7. **Animações:** a IA gera a pose. Quadros pequenos são editados à mão. Movimento e revelação são feitos pelo código, em passos de pixel inteiro.

---

## Densidade e escala

- **Referência:** monitor de 1920 × 1080 → **palco de 1920 × 1080 pixels de arte** (1 para 1).
- **Regra do jogo:** cada pixel de arte ocupa k pixels físicos da tela, sempre com k inteiro.
  - Tela deitada: k = altura física ÷ 1080, arredondado para baixo, no mínimo 1.
  - Tela em pé: k = largura física ÷ 540, arredondado para baixo, no mínimo 1. Assim os 3 × 180 do tabuleiro sempre cabem na largura.

| Tela | k | Palco (pixels de arte) |
|---|---|---|
| 1366 × 768 | 1 | 1366 × 768 |
| 1920 × 1080 | 1 | 1920 × 1080 |
| 2560 × 1440 | 1 | 2560 × 1440 |
| 3840 × 2160 | 2 | 1920 × 1080 |
| Celular 1080 a 1290 px físicos de largura | 2 | cerca de 540–645 × 1200–1400 |
| iPhone 11 (828 px físicos) | 1 | 828 × 1792 |

- O palco muda de tamanho e **a montagem se adapta**: a disposição muda, as peças não. A sobra de tela é preenchida com os fundos que se repetem.
- **O que isso significa:** nessa densidade, o pixel é bem menor que no mock do menu (lá ele mede cerca de 2,6 pixels nossos). O menu vai ter o mesmo nível de detalhe da carta do tigre.

## Limite da geração

O Gemini entrega no máximo cerca de 2688 px no lado maior. O PixelGrid acerta a grade com segurança a partir de **7 px por pixel de arte** (no bench, 7,2 e 9,6 acertaram). Então **uma peça gerada tem no máximo cerca de 380 pixels de arte no lado maior**. Tudo o que é maior (livro, baú, fundo) é montado com 9-slice e partes que se repetem.

Telas de geração (tamanhos que o Gemini já entregou):

| Formato | Imagem | Grade (`--target`) | px por pixel de arte |
|---|---|---|---|
| 16:9 | 2688 × 1512 | 384 × 216 | 7 |
| 9:16 | 1512 × 2688 | 216 × 384 | 7 |
| 3:4 | 1728 × 2304 | 240 × 320 | 7,2 |
| 3:4 (cartas) | 1728 × 2304 | 180 × 240 | 9,6 |
| 4:3 | 2304 × 1728 | 320 × 240 | 7,2 |

Antes de usar o formato quadrado, conferir o tamanho real que o Gemini entrega.

**Conversão (decidido em 12/12/2026):** o PixelGrid na web, no **modo automático**, **sem paleta**: as cores ficam as que o Gemini usou.
- A grade da tabela serve só para guiar o prompt. O Gemini escolhe a própria grade: o corvo saiu com 8,96 px por pixel de arte, não com os 7,2 pedidos. O automático acha essa grade.
- Por isso a densidade varia um pouco de uma peça para outra. Isso é aceito.
- Opções que continuam valendo: remover o fundo chapado, quando a folha tiver um, e `--frames Nx1` para animação.

---

## Menu principal: peças (em pixels de arte, no palco de referência)

| # | Peça | Tamanho | Como é feita | Formato de geração |
|---|---|---|---|---|
| 1 | Mesa escura fora do baú | 256 × 256 | se repete | 4:3 |
| 2 | Tampo de madeira (2 tábuas) | 320 × 215 (pronta) | se repete nos 4 lados | 16:9, a folha inteira é a peça |
| 3 | Canto do baú com cantoneira dourada | 160 × 160 | canto do 9-slice | 4:3 (os 4 cantos na mesma folha) |
| 4 | Borda de metal rebitada | 64 de espessura × 128 de comprimento | se repete; horizontal e vertical | 16:9 |
| 5 | Fecho de couro | 96 × 80 | enfeite | 16:9 (folha de enfeites) |
| 6 | Página (esquerda, direita, página única) | cantos de 48 × 48 | 9-slice; miolo de papel de 128 × 128 com pauta a cada 24 px (a altura da linha da fonte) | 4:3 |
| 7 | Verso da página e faixa de sombra | 128 × 128 e 32 × 128 | se repetem, para a virada | 4:3 |
| 8 | Capa do livro (aparece embaixo das páginas) | cantos de 32 × 32 | 9-slice | 4:3 |
| 9 | Dobra central | 64 × 128 | se repete na vertical | 4:3 |
| 10 | Fita marcadora | 32 × 96 | enfeite | folha de enfeites |
| 11 | Etiqueta de papel rasgado | cantos de 24 × 24 | 9-slice | 4:3 |
| 12 | Abinha lateral do livro | 48 × 64 | estados normal e trancada | folha de enfeites |
| 13 | Sublinhado rabiscado | 16 de altura, pontas de 32 | 3-slice; o código revela em passos | 16:9 |
| 14 | Logo VELHACO manuscrito com rabiscos | cerca de 360 × 90 | o único texto na arte | 16:9 |
| 15 | Corvo com gola de bobo e carta no bico | cerca de 300 × 240 | mais o quadro de olho fechado, editado à mão | 4:3 |
| 16 | Lamparina | cerca de 200 × 360 | a chama vem separada, de 48 × 64, com 4 quadros (16:9 em `--frames 4x1`); o halo em pontilhado vem separado | 9:16 |
| 17 | Enfeites: moedas, saco de pano, lápis, dados, desenhos do caderno, giz na madeira (jogo da velha, X, O) | de 48 a 180 | folhas agrupadas | 16:9 |
| 18 | Ícones das etiquetas: dados, grade, cartas, livro, "?" | 48 × 48 | em adesivos ou rabiscados | 16:9 |

O tamanho exato de cada peça é fechado quando a primeira tela for montada.

---

## Prompts do menu

**Como usar:** cada mensagem ao Gemini leva o **CABEÇALHO** e depois o **bloco da folha**. Pedir a proporção certa no Gemini (16:9, 4:3 ou 9:16) ajuda.

**Depois de gerar:**
1. Converta no PixelGrid (web), no modo automático, sem paleta. Nas folhas com fundo magenta, use a opção de remover o fundo.
2. Confira a prévia ampliada. Sobra magenta em buracos fechados e alguns pixels rosados no contorno: o script de recorte vai limpar isso.
3. Me mande o 1x. Eu recorto as peças.
4. **Toda peça que se repete passa pelo script de emenda.** O Gemini não faz emenda de verdade, mesmo quando o prompt pede.

As peças prontas ficam em `Downloads\VELHACO\menu\`, fora do git.

### Peças prontas

**A, madeira:** `A_madeira_tile.png`, com 320 × 215. Prévia 3×3 em `A_madeira_tile_previa_3x3.png`.
- O script `emenda_madeira.py`, na mesma pasta, fez três coisas:
  - **Na altura:** remontou as tábuas assim: tábua 1, fresta, tábua 2, fresta. As bordas de cima e de baixo da folha original eram uma fresta quebrada. Agora a emenda cai entre a fresta e a tábua.
  - **Brilho:** igualou o claro e o escuro ao longo de cada tábua. O Gemini tinha pintado uma mancha de luz à esquerda, que apareceria em toda repetição.
  - **Na largura:** costurou a borda direita com a esquerda por um caminho de menor diferença. Nada é repetido nem misturado: cada pixel vem do original.
- **Resultado:**
  - Na largura, a costura destoa 5,0, contra 4,4 de dois pixels vizinhos quaisquer: não dá para ver.
  - Na altura, a emenda é a borda entre a fresta e a tábua, que já é uma borda no original.
  - A peça perdeu 64 colunas: as 64 da direita foram costuradas com as 64 da esquerda.

**C, baú:** as peças estão prontas e a prévia montada está em `C_previa_bau.png`.

| Peça | Arquivo | Tamanho |
|---|---|---|
| Canto (cantoneira de latão e início dos braços) | `C1_canto.png` | 50 × 50 |
| Borda horizontal | `C2_borda_h.png` | 64 × 50 |
| Borda vertical | `C3_borda_v.png` | 50 × 64 |
| Placa de metal larga, horizontal | `C4_placa_h.png` | 99 × 52 |
| Placa de metal larga, vertical | `C5_placa_v.png` | 48 × 104 |
| Fecho de couro | `C6_fecho.png` | 75 × 68 |

- As duas bordas emendam: a diferença na emenda é menor que a de dois pixels vizinhos quaisquer.
- Os outros 3 cantos são `C1_canto.png` espelhado.

**O que aconteceu:** o canto saiu com uma faixa fina, de 25 px e uma fileira de rebites. As bordas soltas (peças 2 e 3) saíram largas, de 52 px, com duas fileiras de rebites e um rebite grande. **Elas não encaixam no canto.**
- **Solução:** as bordas foram cortadas de dentro dos braços do próprio canto. O encaixe fica garantido.
- As placas largas viram outra peça: servem para a barra do HUD da partida.

**Lição para as próximas folhas com 9-slice:** pedir **só o canto, com braços longos**, e tirar as bordas de dentro dele. O Gemini não acerta o encaixe entre peças separadas.

**A moldura ficou mais fina que no mock:** 25 px, contra uns 65 px. Para engrossar, gere de novo só o canto, pedindo "the steel band is 60 art pixels thick".

**Scripts** (em `Downloads\VELHACO\menu\`):
- `recorte.py`: recorta as peças da folha pelas caixas e apaga o rosa do fundo magenta (o do contorno e o dos buracos fechados).
- `emenda.py`: faz uma faixa emendar com ela mesma, na largura ou na altura.
- `emenda_madeira.py`: o caso específico da folha A.

**D e E, livro:** peças prontas. A prévia montada é `DE_previa.png`: a capa, a página por cima, a etiqueta esticada e a abinha.

| Peça | Arquivo | Como usar |
|---|---|---|
| Página | `D1_pagina_9s20.png` (112 × 112) | 9-slice com bordas de 20. Os 4 cantos vêm do original. A página direita é esta espelhada. |
| Dobra central | `D2_dobra.png` (59 × 72) | repete na altura |
| Fita | `D3_fita.png` (26 × 124) | enfeite |
| Capa | `E1_capa_9s33-24.png` (121 × 112) | 9-slice: 33 à esquerda (lombada e cantoneira), 24 nos outros lados |
| Sombra da virada | `E2_sombra.png` (33 × 72) | repete na altura |
| Verso da página | `E3_verso.png` (72 × 72) | repete nos dois sentidos |
| Etiqueta | `E4_etiqueta_3s21-16.png` (90 × 64) | 3 partes na largura: 21 de ponta com alfinete, o meio repete, 16 de ponta |
| Abinha | `E5_abinha.png` (42 × 64) | enfeite; o "?" e o cadeado vão por cima |

- **Pauta:** o Gemini desenhou uma linha a cada 10 px. O texto usa 24 de altura, então cada linha de texto cortaria 2 ou 3 linhas da pauta. **Refiz o miolo com uma linha a cada 24**, usando o papel do próprio original. As bordas da página ficaram com 20, e não 22, para não pegar as pontas da pauta antiga.
- **Densidade:** D e E saíram com cerca de 5,8 px por pixel de arte; A, com 7; o corvo, com 9. Em 1 para 1, o pixel do corvo fica cerca de 1,6 vez maior que o do livro.
- Scripts: `nove_fatias.py` monta o 9-slice e a prévia; `folhas_DE.py` corta as duas folhas.

**H e I, lamparina e chama:** peças prontas. Prévia animada em `HI_previa.gif` (8 quadros por segundo).

| Peça | Arquivo | Como usar |
|---|---|---|
| Lamparina | `H_lamparina.png` (170 × 360) | o magenta dos buracos (argola, vãos e respiros) foi apagado |
| Chama | `I_chama_4q.png` (144 × 72) | 4 quadros de 36 × 72. A base fica no fundo do quadro, e o centro da base no meio. |
| Grade da frente | `H_lamparina_frente.png` (170 × 360) | só os arames de latão que passam na frente da chama |

- **Ordem das camadas:** lamparina, chama, grade da frente.
- **Posição da chama:** o topo do pavio fica em (85, 231) na lamparina. O quadro da chama é posto com o centro da base em x 85 e a base em y 233, 2 px abaixo do topo do pavio, para cobrir a ponta.
- **Tamanho:** a chama ficou com uns 58 px de altura, cerca de 1/3 do vidro. Ficou bom sem ampliar nem reduzir.
- **Ainda falta:** o halo de luz em volta, feito por script.
- Script: `folhas_HI.py`. O `recorte.py` agora apaga primeiro o magenta dos buracos fechados e depois a franja rosada do contorno, porque antes sobrava franja em volta dos buracos.

**J e K, enfeites e rabiscos:** peças prontas, só recortadas e limpas. Script: `folhas_JK.py`.
- **J:** `J1_saco`, `J2_moeda_ouro`, `J3_moeda_prata`, `J4_dado_5`, `J5_dado_3`, `J6_lapis`.
- **K:** `K1_giz_velha`, `K2_giz_x`, `K3_giz_o` (giz, para a madeira) e `K4_tinta_cartas`, `K5_tinta_grafico`, `K6_tinta_check` (tinta azul, para o papel).
- Na folha K, o magenta tinha vazado: virou um brilho rosa em volta do giz e preencheu o miolo dos O e das cartas. O `recorte.py` agora também reconhece rosa claro e roxo, que são as misturas do magenta.
- A tinta azul quase some sobre a madeira escura. Ela é para ser usada sobre o papel do caderno.

**F e L, logo, sublinhados e ícones:** peças prontas, recortadas e limpas. Script: `folhas_FL.py`.
- **F:** `F1_logo` (385 × 91, com os rabiscos), `F2_sublinhado_azul`, `F3_sublinhado_verde`, `F4_sublinhado_vermelho` (375 × 24 cada).
- **L:** `L1_dados`, `L2_grade`, `L3_cartas`, `L4_livro`, `L5_interrogacao`, `L6_cadeado` (de 60 a 100 px) e `L7_adesivo` (114 × 114, vazio).
- **Miolo dos ícones:** o Gemini pintou o miolo com magenta e hachura. Depois da limpeza, os ícones ficaram só com o contorno a tinta e o miolo transparente, e o papel aparece por dentro.
- **Fechadura:** sobrava roxo dentro do buraco da fechadura. O `recorte.py` agora troca o rosa preso por dentro pela cor mais escura ao redor.
- **Tamanho dos ícones:** saíram com 60 a 100 px, e não com os 48 do prompt. Isso é bom para as etiquetas, mas grande para a abinha (42 × 64). Na abinha, o "?" e o cadeado ficam com a fonte ou num ícone menor.
- **Sublinhado:** é uma peça inteira, de 375 px, e não emenda (a onda não se repete). O jogo revela a linha da esquerda para a direita e para no fim da palavra. Numa palavra curta, a ponta fina da direita fica de fora.
- O logo manuscrito substitui o "Logo A" no jogo todo (CLAUDE.md atualizado em 12/12/2026).

**A2, tábuas variadas (opcional, depois da C):** mais peças de tábua, para a madeira não repetir igual.
- Referência: uma foto de tábuas gastas, onde cada tábua tem um desgaste diferente.
- Cada tábua vira uma peça que se repete só na largura, e o jogo empilha tábuas diferentes, desencontradas.
- Prompt (anexe a foto de referência junto):
```text
CANVAS: 16:9, a grid of 384 x 216 art pixels.
TWO SEPARATE HORIZONTAL WOOD PLANKS, each one runs across the whole width of the canvas (no plank ends visible):
- plank 1 from y 4 to y 104, plank 2 from y 111 to y 211; a dark gap between and around them.
- Same dark brown wood as before. Use the attached photo ONLY as reference for wear, not for color: the two planks are NOT alike — one more worn, scratched and cracked, with a knot; the other smoother with fine grain and a small stain.
- Even lighting along each plank (no light spot), no nails.
```
O script de emenda depois acha as frestas sozinho e faz cada tábua emendar na largura.

**G, corvo:** é o 1x do modo automático, com 257 × 193 e 8,96 px por pixel de arte. Sobram pixels rosados no contorno; o script de recorte apaga.

### CABEÇALHO (vai em toda folha)

```text
Pixel art game asset sheet for an original card game. Style: cozy tabletop at night — dark brown wood, riveted blue-gray steel bands, brass corner brackets, an old cream paper notebook, warm lantern light. Same detail level as a 180 x 240 pixel art trading card: fine, detailed pixel art, not chunky.
Strict pixel art: no anti-aliasing, no blur, no gradients (use dithering), objects have a 1px dark outline, light comes from the top-left. No text, no letters, no numbers, unless a piece asks for it.
Every grid cell is ONE solid color, edge to edge. No cell may contain two colors, a gradient, noise or a soft edge.

```

### A. Tampo de madeira (fundo que se repete) — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.

THE WHOLE CANVAS IS ONE SEAMLESS TILE (no background color, no frame):
- Two horizontal dark wood planks, each 108 art pixels tall, with a thin dark gap between them and on the top edge.
- Subtle wood grain, a few small knots and scratches, nothing big or unique that would stand out when repeated.
- Seamless: the left edge continues the right edge, and the top edge continues the bottom edge.
- Even lighting across the whole tile (no vignette, no light spot).
```
PixelGrid: `pixelgrid A.png -o out`

### B. Mesa escura fora do baú (fundo que se repete) — 4:3

```text
CANVAS: the image is exactly 2304 x 1728 px, a grid of 320 x 240 art pixels, every art pixel exactly 7.2 x 7.2 image pixels, aligned to the top-left corner.

THE WHOLE CANVAS IS ONE SEAMLESS TILE (no background color, no frame):
- A very dark blue-gray floor or tablecloth in shadow, low contrast, soft dithered texture.
- Seamless: the left edge continues the right edge, and the top edge continues the bottom edge.
- Even lighting, nothing that stands out when repeated.
```
PixelGrid: `pixelgrid B.png -o out`

### C. Baú: canto, bordas e fecho — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece fills its box and stays inside it:
1. TOP-LEFT CORNER of a wooden chest frame — box x 8–167, y 8–167. A riveted blue-gray steel band, 64 art pixels thick, runs along the top side and the left side of the box; a big brass L-shaped corner bracket with 3 round rivets sits on the corner. The inner part (bottom-right of the box, inside the band) is #ff00ff.
2. HORIZONTAL STEEL BAND segment — box x 184–311, y 8–71 (128 x 64): the same band as piece 1, with one rivet in the middle. Seamless: its left edge continues its right edge.
3. VERTICAL STEEL BAND segment — box x 184–247, y 80–207 (64 x 128): the same band, vertical, one rivet in the middle. Seamless: its top edge continues its bottom edge.
4. LEATHER CLASP — box x 264–359, y 96–175 (96 x 80): a brown leather strap with a small steel buckle, seen from the front.
```
PixelGrid: `pixelgrid C.png -o out --remove-background`
Os outros 3 cantos são o canto 1 espelhado.

### D. Página do livro, dobra e fita — 4:3

```text
CANVAS: the image is exactly 2304 x 1728 px, a grid of 320 x 240 art pixels, every art pixel exactly 7.2 x 7.2 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece fills its box and stays inside it:
1. LEFT NOTEBOOK PAGE — box x 8–231, y 8–231 (224 x 224). Old cream paper seen from above, slightly worn edges and small stains only in the outer 48 art pixels. The middle area (x 56–183, y 56–183) is plain paper with thin pale-blue horizontal ruled lines every 24 art pixels, perfectly even, nothing else in it. The right side of the page is the inner side, slightly darker.
2. BOOK GUTTER — box x 248–311, y 8–135 (64 x 128): the shadowed fold in the middle of an open book, vertical. Seamless: its top edge continues its bottom edge.
3. RIBBON BOOKMARK — box x 264–295, y 144–235 (32 x 92): a green fabric ribbon hanging down, with a V-cut end.
```
PixelGrid: `pixelgrid D.png -o out --remove-background`
A página direita é a esquerda espelhada.

### E. Capa, verso da página, sombra, etiqueta e abinha — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece fills its box and stays inside it:
1. BOOK COVER — box x 8–167, y 8–167: dark red leather book cover with small brass corner caps inside the outer 32 art pixels; the rest is plain leather.
2. PAGE SHADOW BAND — box x 176–207, y 8–135 (32 x 128): a vertical band of soft shadow made of dithering, darkest on the left, fading to the right. Seamless: top continues bottom.
3. BACK OF A PAGE — box x 216–343, y 8–135 (128 x 128): plain cream paper, a little darker than the front of the page, no lines. Seamless in both directions.
4. TORN PAPER LABEL — box x 216–311, y 144–207 (96 x 64): a cream paper tag with torn edges and a small pin, the torn detail only in the outer 24 art pixels, the middle flat and empty.
5. SIDE TAB — box x 320–367, y 144–207 (48 x 64): a small cream paper index tab that sticks out of a book's edge, empty.
```
PixelGrid: `pixelgrid E.png -o out --remove-background`

### F. Logo e sublinhados — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece stays inside its box:
1. LOGO — box x 12–371, y 12–101: the word VELHACO, hand-lettered in dark blue ink like a title written in a notebook, bold and readable, with small ink doodles around it: two small x marks on the left, a small circle and a small triangle on the right, and a curved underline stroke.
2. INK UNDERLINE 1 — box x 16–367, y 120–135 (352 x 16): one hand-drawn ink underline stroke in dark blue, slightly wavy, thick in the middle, thin at both ends.
3. INK UNDERLINE 2 — box x 16–367, y 150–165: the same, in dark green.
4. INK UNDERLINE 3 — box x 16–367, y 180–195: the same, in dark red-brown.
```
PixelGrid: `pixelgrid F.png -o out --remove-background`

### G. Corvo — 4:3

```text
CANVAS: the image is exactly 2304 x 1728 px, a grid of 320 x 240 art pixels, every art pixel exactly 7.2 x 7.2 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the piece. No shadows on the background, no checkerboard.

PIECE — the mascot, standing, three-quarter view facing right, box x 10–309, y 8–231 (it fills the box height, feet touching y 231):
A clever black crow with glossy blue-black feathers, wearing a small cream jester collar with little brass bells, holding a small blank playing card in its beak. Friendly and sly, not scary. Light from the top-left with a soft blue rim light.
```
PixelGrid: `pixelgrid G.png -o out --remove-background`
O quadro de olho fechado é editado à mão a partir deste.

### H. Lamparina sem chama — 9:16

```text
CANVAS: the image is exactly 1512 x 2688 px, a grid of 216 x 384 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the piece. No shadows on the background, no checkerboard.

PIECE — box x 8–207, y 8–375 (200 x 368), the lantern fills the box height:
An old brass oil lantern with a top ring handle, a glass chimney and a round fuel base. The flame is NOT drawn: the wick is visible and unlit, and the glass is clear and empty, so a flame can be added on top later. The glass reflects a little warm light.
```
PixelGrid: `pixelgrid H.png -o out --remove-background`
O vão da alça é um buraco fechado: o recorte apaga o magenta que sobrar ali.

### I. Chama da lamparina, 4 quadros — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the flames. No glow on the background.

ANIMATION SHEET — 4 frames side by side; the canvas is split into 4 equal columns, each 96 art pixels wide (x 0–95, 96–191, 192–287, 288–383):
In each column, one small oil-lamp flame, 48 x 64 art pixels, centered horizontally in its column, its bottom on y 140 in every frame. Bright yellow-white core, orange edges, 1px darker outline. The 4 frames are the same flame flickering: frame 1 straight, frame 2 leaning a little left, frame 3 taller and thinner, frame 4 leaning a little right. Same size and same colors in all frames.
```
PixelGrid: `pixelgrid I.png -o out --remove-background --frames 4x1`
O halo da lamparina é feito por script (pontilhado em anéis), não pela IA: um brilho gradual sobre fundo magenta sairia sujo.

### J. Enfeites da mesa — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece stays inside its box, seen from above at a slight angle:
1. CLOTH COIN BAG — box x 8–147, y 8–167: a small burlap pouch tied with a rope, slightly open.
2. GOLD COIN — box x 160–207, y 8–55: a round old gold coin with a simple star stamp.
3. SILVER COIN — box x 216–263, y 8–55: the same coin in silver.
4. DIE 1 — box x 280–335, y 8–63: an old ivory die showing five pips.
5. DIE 2 — box x 280–335, y 72–127: the same die, turned, showing three pips.
6. PENCIL — box x 160–359, y 140–195: a yellow wooden pencil lying diagonally, sharpened tip, pink eraser.
```
PixelGrid: `pixelgrid J.png -o out --remove-background`

### K. Giz e rabiscos — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

PIECES — positions in art pixels from the top-left; each piece stays inside its box:
1. CHALK TIC-TAC-TOE — box x 8–167, y 8–167: a tic-tac-toe grid drawn with white chalk, rough strokes, with two X and two O marks in it.
2. CHALK X — box x 184–223, y 8–47: one X drawn in white chalk.
3. CHALK O — box x 232–271, y 8–47: one O drawn in white chalk.
4. INK DOODLE: CARDS — box x 184–247, y 64–127: two playing cards sketched in dark blue ink, no symbols, no letters.
5. INK DOODLE: CHART — box x 256–319, y 64–127: a small line chart sketched in dark blue ink, two arrows for the axes.
6. INK DOODLE: CHECKBOX — box x 328–375, y 64–111: a small square box with a check mark, dark blue ink.
Chalk and ink strokes are solid pixels, never semi-transparent.
```
PixelGrid: `pixelgrid K.png -o out --remove-background`

### L. Ícones e adesivo — 16:9

```text
CANVAS: the image is exactly 2688 x 1512 px, a grid of 384 x 216 art pixels, every art pixel exactly 7 x 7 image pixels, aligned to the top-left corner.
BACKGROUND: one flat solid color #ff00ff everywhere outside the pieces. No shadows on the background, no checkerboard.

ROW 1 — six icons, each 48 x 48 art pixels, drawn in dark blue ink on nothing (no paper behind), at y 8–55 and x 8–55, 72–119, 136–183, 200–247, 264–311, 328–375:
1. two dice · 2. a tic-tac-toe grid · 3. two playing cards · 4. a closed book · 5. a question mark drawn as a hook and a dot (a symbol, not a letter) · 6. a small padlock.
ROW 2 — at x 8–71, y 80–143: one EMPTY round sticker, 64 x 64, cream paper with a white die-cut border and a tiny shadow edge, nothing drawn in it.
```
PixelGrid: `pixelgrid L.png -o out --remove-background`

### Frases extras, para outras peças
- **Peça que se repete:** "seamless tile: the left edge continues the right edge and the top continues the bottom".
- **9-slice:** "the corner art stays inside the outer N art pixels; the edges between corners are plain and repeatable; the center is flat".
- **Camada sobre outra peça:** "drawn on its own, aligned to the same box as piece N".

## Fonte: teste de cada candidata

Teste: `5S Z2 0O 1lI ÃÕÇ ação Configurações 1.234 ×8 T$14`, no tamanho de origem e em 2×.

Critérios:
- O "5" não pode parecer "S", nem o "Z" parecer "2". Esse é o problema da fonte atual.
- Todos os acentos do português.
- Usada só em múltiplos inteiros do tamanho de origem.
- O pixel da fonte deve ter um tamanho inteiro em pixels de arte: com uma fonte de 12 px em 2×, a linha tem 24, a mesma medida da pauta do caderno.
