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

## Montagem (pixels de arte, palco de referência 1920 × 1080)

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

## Notas de implementação (12/12/2026)

Ainda não vistas no navegador (só `pnpm build`); conferir nas capturas do CI.

- **Escala:** `escala()` em `src/main.js` define `--px` (= k ÷ dpr), `--n` (blocos de 72 da página, de 6 a 8, pela altura) e `--bt` (topo do livro) em `:root`, e a classe `folga` quando o palco tem 1700 pixels de arte ou mais (só então aparecem lamparina, saco, moedas, giz e o saldo a giz; sem ela o saldo fica numa linha da página esquerda). Em 1366 × 768, n = 6 (página 472 × 472).
- **Quando vale:** `LIVRO = matchMedia('(min-width:900px) and (min-aspect-ratio:4/3)')`, checado a cada `showScr`. Em tela em pé o HTML antigo continua; o CSS novo é escopado em `#scr.livro`. A tela `intro` (antes da partida) nunca usa o livro.
- **Abinhas:** o nome acessível é `IR PARA {n}` (chave `m.go`), para não colidir com os botões JOGAR/ARMAZÉM/OPÇÕES do conteúdo; a inicial fica `aria-hidden`. Deck e Desafios contam como seção Jogar; Mesa como Armazém.
- **Etiqueta do título:** a E4 só tem 64 de altura e o logo tem 91; a etiqueta do título usa as 3 fatias a 2× (128 de altura). Capa fechada = 529 de largura (página + as bordas da capa).
- **Etiquetas do menu:** o ícone (até 103 de largura) fica à esquerda da etiqueta, fora dela.
- **Virada:** duas folhas (`.fl` na página direita encolhe até a dobra; `.fl2` com o verso E3 e a faixa E2 abre sobre a esquerda), cada uma em `steps(3)`; `transform` volta a `none` no fim. No título, a capa inteira encolhe. Sem virada com "Animação: 0×" ou `prefers-reduced-motion`.
- **Telas de dentro:** o conteúdo ocupa as duas páginas em `.cont` (rolagem interna), então o texto passa por cima da dobra. O papel é feito por CSS: `--creme`, `--apagado` e `--ouro` são redefinidos em `#scr.livro` (e restaurados em cartas e `button.dkt`). Não foi feita a conferência de pauta por tela.
- **Sublinhado F2–F4:** a imagem é cortada ao centro na largura da palavra (sem escalar).
- **Testes e2e:** `getByRole(..., { name: 'JOGAR', exact: true })`, por causa das abinhas; o fluxo do desktop passa por JOGAR antes de NOVA PARTIDA.
