# Menu "baú e caderno"

Referência: `Downloads\VELHACO\website_v2\design reference\velhaco_design_menuprincipal_v2.jpeg` (fora do git).
Peças: `public/ui/` (cópia das peças prontas de `Downloads\VELHACO\menu\`, ver [ARTE-UI.md](ARTE-UI.md)). As folhas e os scripts ficam fora do git.

## Decisões (12/12/2026)

Todas com a opção recomendada, menos o celular, que fica para depois. **Esta entrega é só para computador (tela deitada).** Em tela em pé, o jogo continua com o menu de hoje.

1. **Página esquerda:** logo, depois JOGAR, ARMAZÉM e OPÇÕES.
   - JOGAR vira a página e mostra Continuar (se houver), Nova partida, Feira sem fim (com cadeado) e Desafios da velha.
   - OPÇÕES junta Configurações e Tutorial.
   - SAIR não existe: no navegador não há o que fechar.
   - A recompensa pendente aparece como uma linha a mais, só quando existe.
2. **Página direita:** as etiquetas Números, Conquistas e Compêndio, que são as abas do Caderno. Clicar vira a página e abre a aba. O botão CADERNO sai do menu.
3. **Abinhas na borda do livro:** navegação, uma por seção (Jogar, Armazém, Opções, Caderno). Levam direto a outra seção de qualquer página. Uma seção ainda não visitada mostra "?".
4. **Telas de dentro** (Jogar, Armazém, Caderno, Desafios, Opções, Baralho, Mesa): abrem dentro do livro, com a virada de página. Nesta entrega usam o HTML de hoje com estilo de papel: texto em tinta, e os botões viram texto sublinhado. O redesenho de cada uma fica para depois.
5. **Título:** o livro fechado (capa) com o logo numa etiqueta. Um toque abre o livro, o que também libera o som.
6. **Celular:** depois.
7. **Fonte:** Fusion Pixel 12 px (texto) e Fusion Bold Pixel 12 px (títulos e itens), v2026.11.10, OFL-1.1, reduzidas ao latim: `public/fonts/fusion-pixel-12.woff2` e `fusion-bold-pixel-12.woff2`. Só em tamanhos múltiplos de 12 pixels de arte. Nesta entrega, só nas telas do livro.
8. **Saldo (T$):** escrito a giz na madeira, ao lado das moedas e do saco.
9. **Itens:** JOGAR verde, ARMAZÉM vermelho-tijolo, OPÇÕES azul. O sublinhado da mesma cor (F2 a F4) é revelado da esquerda para a direita no hover e no foco do teclado.
10. **Lamparina:** a chama anima a 8 quadros por segundo, e com "Animação: 0×" para no quadro 1. Halo em pontilhado (`H_halo.png`, feito por script).

## Versão 2 (12/12/2026): cena pintada com o código por cima

A montagem com peças soltas (v1, abaixo) ficou abaixo do mock: objetos pequenos demais, sem luz, livro plano e peças que não combinam. Decidido:
- **Uma cena única sem texto** (`public/ui/cena-menu.webp`, feita de `Downloads\VELHACO\menu\M1_cena_limpa_desktop.jpg`, 2688 × 1512) é o fundo de um palco 16:9 que cabe na tela. O que sobra fica escuro.
- **Escala livre só para a cena** (exceção à regra de escala inteira, registrada no CLAUDE.md). Os textos do código usam a fonte pixel em múltiplos inteiros.
- **O código escreve tudo por cima, nas posições da cena** (em pixels da imagem de 2688 × 1512):
  - página esquerda, área útil x 740–1290, y 440–1220 (pauta a cada ~43 px);
  - página direita, área útil x 1340–1900, y 400–1230;
  - etiquetas: 1 x 1650–1993, y 455–663 · 2 x 1650–1993, y 690–795 · 3 x 1650–1993, y 820–1025;
  - abinhas: x 2010–2090; 1 y 482–668 (alta, só enfeite) · 2 y 695–795 · 3 y 820–915 · 4 y 935–1030 · 5 y 1055–1145;
  - saldo a giz: abaixo do saco, a partir de x 250, y 870;
  - brilho da lamparina: centro em (2296, 438).
- **Telas de dentro:** a página esquerda (em branco na cena) recebe o nome da seção e o conteúdo de hoje, com as medidas de celular e rolagem. A página direita mantém as etiquetas do Caderno (a cena tem rabiscos ali, que não podem ficar sob o texto).
- **Virada de página:** feita com um recorte da página direita da própria cena.
- **Título:** a mesma cena, com o logo e "toque para começar" na página esquerda. O livro fechado precisa de outra cena (fica para depois).
- **Lamparina:** a chama já vem pintada; o código só faz o brilho tremer (parado com Animação 0×).
- **Celular:** cena em pé à parte (prompt em `docs/MENU-v2-decisoes.md`, que vira histórico quando a cena chegar).

## Montagem v1 (substituída pela versão 2)

- **Escala:** k = max(1, ⌊altura física da tela ÷ 1080⌋). Um pixel de arte mede k ÷ devicePixelRatio px de CSS. Tudo é medido em pixels de arte, e as imagens usam vizinho mais próximo.
- **Fora do baú:** cor chapada escura (a folha B não foi gerada).
- **Baú:** moldura em volta da tela. Cantos `C1_canto` (50 × 50; os outros 3 são ele espelhado), bordas `C2_borda_h` e `C3_borda_v` repetidas, dois fechos `C6_fecho` na borda de baixo. Dentro, a madeira `A_madeira_tile` (320 × 215) repetida.
- **Livro aberto** no centro: capa `E1_capa` (9-slice: 33 à esquerda e 24 nos outros lados), duas páginas `D1_pagina` (9-slice com bordas de 20; a direita é espelhada), dobra `D2_dobra` no meio repetida na altura, e a fita `D3_fita` pendurada embaixo.
  - Página: 472 × 616 (= 20 + 72·n + 20, para o miolo repetir inteiro). Num palco mais baixo, a página perde blocos de 72.
  - **Pauta:** no miolo, a linha fica na última fileira de cada bloco de 24 (y = 20 + 24·m − 1 dentro da página). O texto se apoia nela.
- **Página esquerda:** `F1_logo` (385 × 91) no topo. Os itens em Fusion Bold com 36 de altura (3×) e 48 de entrelinha (2 linhas de pauta).
- **Página direita:** 3 etiquetas `E4_etiqueta` (3-slice: 21, meio que repete, 16), com o título em tinta e um ícone a tinta ao lado: `L1_dados` (Números), `K6_tinta_check` (Conquistas), `L4_livro` (Compêndio). Rabiscos: `K4_tinta_cartas`, `K5_tinta_grafico`. Em cima da página: `J6_lapis` e os dados `J4`/`J5`.
- **Abinhas** `E5_abinha` (42 × 64) saindo da borda direita do livro, empilhadas.
- **Corvo** `G_corvo` (176 × 178) pousado na borda de cima da página esquerda.
- **Lamparina** à direita do livro, em camadas: halo, `H_lamparina`, chama (`I_chama_4q`, 4 quadros de 36 × 72, centro da base em (85, 233) da lamparina), `H_lamparina_frente`.
- **Mesa:** moedas `J2`/`J3` e o saco `J1` à esquerda com o saldo a giz; giz `K1` (jogo da velha), `K2` (X) e `K3` (O) espalhados. Os enfeites saem quando não há espaço, nunca cobrem o livro.
- **Virada de página:** a página encolhe na horizontal em 6 passos até virar uma linha, aparece o verso (`E3_verso`) com a sombra (`E2_sombra`) e abre do outro lado. Cerca de 300 ms. O texto some na virada. Som de papel. Com "Animação: 0×", a troca é instantânea.

## Notas de implementação (versão 2, 12/12/2026)

Ainda não vistas no navegador (só `pnpm build`); conferir nas capturas do CI.

- **Palco:** `#scr.livro` contém um só `.stg` 16:9 centralizado, com a cena de fundo (sem `image-rendering: pixelated`). `escala()` em `src/main.js` define `--s` (px de CSS por px da cena), `--fu` e `--fb` (fontes em pixel físico inteiro; títulos 12 × `--fu`, texto 12 × `--fb`). Todas as posições são classes em `src/style.css`, em `calc(N*var(--s))`.
- **Quando vale:** `LIVRO = matchMedia('(min-width:900px) and (min-aspect-ratio:4/3)')`, checado a cada `showScr`. Em tela em pé o HTML antigo continua; o CSS é escopado em `#scr.livro`. A tela `intro` nunca usa o livro.
- **Abinhas:** botões transparentes sobre as abinhas 2 a 5 da cena (a 1 é enfeite). Nome acessível `IR PARA {n}` (chave `m.go`); a inicial (ou "?") é `aria-hidden`. Deck e Desafios contam como Jogar; Mesa como Armazém.
- **Telas de dentro:** o nome (tirado do `h2.lg` da tela, que fica escondido) e o saldo vão na página esquerda; o HTML da tela vai em `.cont`, na página direita, com rolagem. O papel é feito por CSS (`--creme`, `--apagado`, `--ouro` redefinidos; restaurados em cartas e `button.dkt`).
- **Virada:** `.fl` é um recorte da página direita da cena e encolhe em `scaleX` com `steps(6)` (~300 ms / velocidade) enquanto o resto do palco fica invisível; depois a tela nova é desenhada. Sem virada com "Animação: 0×" ou `prefers-reduced-motion`. Como o recorte é igual ao fundo, o efeito é o texto sumir e a borda sombreada recolher.
- **Brilho da lamparina:** `.glw`, gradiente radial com `mix-blend-mode: screen`, tremor em `steps`; parado com `body.anim0` e `prefers-reduced-motion`.
- **Sublinhado F2 a F4:** a imagem é centralizada e cortada na largura da palavra (sem escalar).
- **Testes e2e:** `getByRole(..., { name: 'JOGAR', exact: true })`, por causa das abinhas; o fluxo do desktop passa por JOGAR antes de NOVA PARTIDA.
