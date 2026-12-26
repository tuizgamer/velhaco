# Mapa do VELHACO v2: onde mexer

Leia antes de procurar código. Caminhos a partir da raiz do repo. Cada ligação foi conferida no código (imports, `ir(...)`, registro em `src/main.js`). Se um caminho mudar, corrija esta página junto.

Regras de uso:
- Tela nova ou mudança de fluxo: `src/telas/rota.js` + `src/main.js`.
- Texto: sempre nos 3 idiomas (`pt.json`, `en.json`, `es.json`).
- Número de equilíbrio: `src/content/`. Regra: `src/engine/`. Nunca `Math.random` nem data no engine.

## 1. Fluxo das telas

`src/main.js` monta o registro `criarRota({...})` (linha 58). `rota.js` chama `telas[nome](el, params, ir)`. Uma tela nunca importa outra: pede a próxima com `ir('nome', params)`. O botão com `data-a="nome"` cai no `ir(d.a, {})` genérico (menu, fim), então o nome do botão tem que ser o nome da tela.

```mermaid
flowchart TD
  main["main.js: 1ª tela"] -->|1ª visita da sessão| titulo
  main -->|já visto| menu
  main -->|não visto| abertura
  main -->|?semente= ?velha= ?baralho=| partida

  titulo -->|ir| menu
  titulo -->|ir| abertura
  abertura -->|volta, apagar, giz| caderno
  abertura -->|tutorial pendente| partida
  abertura -->|ok| menu
  opcoes -->|Tutorial| partida
  opcoes -->|Meu progresso| progresso
  opcoes -->|Sobre o jogo| sobre
  opcoes -->|voltar| menu
  progresso -->|voltar| opcoes
  sobre -->|Rever a Abertura| abertura
  sobre -->|voltar| opcoes
  ajuda -->|voltar| menu
  ajuda -->|tutorial| partida

  menu -->|Jogar| baralhos
  menu -->|Continuar| ondeVai
  menu -->|Tutorial| partida
  menu -->|Desafios| desafios
  menu -->|Armazém| armazem
  menu -->|Caderno| caderno
  menu -->|Regras| ajuda
  menu -->|Recompensa| recompensa
  menu -->|Opções| opcoes

  baralhos -->|Jogar| ondeVai
  baralhos -->|Coleção| mesa
  baralhos -->|Armazém| armazem
  baralhos -->|Desafios| desafios
  desafios -->|JOGAR, modo = id da Velha| baralhos
  desafios -->|voltar| menu
  armazem -->|Montar| mesa
  armazem -->|voltar| menu
  armazem -->|voltar, se veio de lá: guarda modo e degrau| baralhos
  mesa -->|voltar: armazem ou baralhos| armazem
  recompensa -->|concluir| menu
  recompensa -->|vitória sobre Dona Risca| final

  partida -->|prox| ondeVai
  partida -->|Caminho, só ver| mapa
  partida -->|botão Menu| menu
  partida -->|fim de partida| fim
  mapa -->|fase atual| ondeVai
  mapa -->|sair| menu
  mascate -->|próxima rodada| ondeVai
  mascate -->|Salvar e sair| menu
  evento -->|escolha feita| ondeVai

  fim -->|Jogar de novo, derrota| partida
  fim -->|Jogar de novo, Velha vencida| baralhos
  fim -->|Dona Risca vencida| final
  fim -->|Recompensa pendente| recompensa
  fim -->|Menu| menu
  caderno -->|final| final
  caderno -->|voltar| menu
  final -->|abertura com final: true| abertura

  ondeVai{{"ondeVai(run.phase) em telas/base.js: play=partida, shop=mascate, map=mapa, event=evento, lost/victory=fim"}}
```

Nota: `ondeVai` aparece como nó único para não repetir arestas. Ele é a função que escolhe a tela da fase da partida.

## 2. Por tela

Os CSS entram em `src/main.js` (linhas 1-21, `girar.css` por último), na ordem dos imports; `ui.css` entra por `menu.css` (`@import`). Os comentários de cada CSS dizem "depois de X": a ordem importa.

Peças abaixo são as de `src/pecas/` que a tela importa.

```mermaid
flowchart LR
  subgraph telas
    titulo & abertura & menu & opcoes & progresso & sobre & ajuda
    baralhos & mesa & armazem & desafios & caderno & recompensa
    mapa & evento & partida & mascate & fim
  end
  quadro["pecas/quadro.js: quadro, botao, abas"]
  ui["pecas/ui.js: placa, folheto, tampa, botaoQ, botaoPerg, seta"]
  amostra["pecas/amostra.js: leque, bandeja, especial"]
  carta["pecas/carta.js + casa, contador, plaquinha, faixa"]
  mesaP["pecas/mesa.js: gralha, carimbo, caixote"]
  quadros["pecas/quadros.js: pausa, regras, baralho, extrato, confirma"]
  oferta["pecas/oferta.js + tampinha.js"]
  base["telas/base.js: ligar, criarPausa, botaoTela"]
  abertura & menu & ajuda & baralhos & mesa & armazem & desafios & caderno & recompensa & mapa & evento & fim --> quadro
  menu & baralhos & fim & partida & mascate --> ui
  baralhos & armazem & recompensa & caderno & partida --> amostra
  partida & caderno --> carta
  partida --> mesaP
  partida & mascate --> quadros
  partida & mascate & menu & fim & evento & mapa & recompensa & caderno & armazem & baralhos & mesa & opcoes & progresso & sobre & ajuda & desafios --> base
  mascate --> oferta
```

| Tela (`src/telas/`) | CSS (`src/estilo/`) | Textos (prefixo em `pt.json`) | Arte (`src/arte/`) |
|---|---|---|---|
| `titulo.js` | `titulo.css` | `tt.` | `mesa/titulo-pc`, `titulo-celular` |
| `abertura.js` (História, 4 quadros) | `abertura.css`, `parede.css` | `ab.`, `fin.` | `ui/gr-1..4` (gravuras), `livro-aberto`, `fo-feira-cel`; `mesa/final-1..4` (`ferramentas/recortar-parede.py`) |
| `menu.js` (folhetos de cordel no barbante) | `menu.css`, `ui.css` | `m.`, `aria.`, `rw.` | `mesa/parede-*`, `logo`, `gralha-fio`; `ui/fo-*`, `feira`, `feira-cel`, `prendedor`, `tinta-botao*` (`ferramentas/recortar-titulo-menu.py` e, para a capa sem gravura, `recortar-parede.py`; para o Pitaco, `recortar-pitaco.py`) |
| `opcoes.js` (Som, Jogo, Mais) | `opcoes.css`, `parede.css` | `op.`, `cfg.`, `m.opt`, `tc.`, `pa.dicas` | `ui/pino-som`, `risco-duplo`, `seta-fina`, `tinta-botao`, `troca-*`, `tampa-voltar` |
| `progresso.js` (copiar, trazer e apagar; `meta/copia.js`) | `opcoes.css` | `pr.`, `op.prog`, `dk.conf.` | `ui/tinta-botao*` |
| `sobre.js` (Abertura, instalar, créditos, versão do `package.json`) | `opcoes.css` | `sb.`, `op.` | `ui/seta-fina` |
| `ajuda.js` (Regras na parede) | `regras.css`, `opcoes.css`, `loja.css` (abas), `tutorial.css` (Aprender), `caderno.css` (mini tabuleiro `.mt`) | `aj.`, `aria.` | (só CSS) |
| `baralhos.js` (Escolha do baralho) | `escolha.css`, `parede.css`, `baralhos.css` (arte dos baralhos), `armazem.css` (leque), `perto.css` (Ver de perto) | `dk.`, `lad.`, `inf.`, `m.`, `vp.` | `ui/capa-*`, `cadeado-barbante`, `folha-parede`, `corda-*`, `seta-creme`, `tampa-voltar`; `cartas/*` (`ferramentas/recortar-parede.py`) |
| `mesa.js` (Mesa de montagem) | `loja.css`, `parede.css`; peças `pecas/loja.js` | `mt.`, `arm.`, `dk.`, `hint.`, `falta.` | `ui/slot-vazio`, `fo-feira`, `moeda`, `risco-duplo`, `tinta-botao` |
| `armazem.js` | `loja.css`, `parede.css`; peças `pecas/loja.js`; `armazem.css` (só `.balcao` das outras telas, versos e leque), `perto.css` | `arm.`, `falta.`, `vp.` | `ui/aba2-ic-*`, `fo-feira`, `capa-*`, `tinta-botao`; `mesa/campo-mini`, `mesa/cadeado`; `cartas/verso-*` |
| `desafios.js` (Desafios da Velha, uma por página) | `desafios.css`, `abertura.css` (folheto e livreto), `escolha.css` (topo, setas, bolinhas) | `ds.`, `boss.` | `ui/gv-*`, `selo-*` (símbolo gravado: `ferramentas/gravar-selos.py`, a partir de `selo-cera`), `livro-aberto` (`ferramentas/recortar-parede.py`) |
| `caderno.js` (Caderno: História, Números, Conquistas, Compêndio) | `caderno.css`, `opcoes.css` (topo e barbante), `desafios.css` (lacre) | `nb.`, `s.`, `ach.`, `hist.`, `cp.`, `cf.`, `arm.pg.` | `ui/cad-*` (`ferramentas/recortar-caderno.py`), `mesa/velha-*`, `ui/gv-*` |
| `recompensa.js` | `recompensa.css`, `opcoes.css` | `rw.` | `cartas/*` (as 3 opções), `gv-*` e `selo-*` da Velha |
| `mapa.js` (Caminho da Feira) | `mapa-rua.css` (celular em pé e computador), `feira.css` | `mp.`, `in.`, `aria.` | `mesa/mapa-rua-cel`, `mapa-rua-pc`, `marca-banco`, `marca-tesouro`; `ui/mp-*` |
| `evento.js` (Banco, praça) | `feira.css`, `barraca.css` (em pé), `barraca-pc.css` (computador) | `ev.` | `mesa/pessoa-*` |
| `partida.js` (partida em blocos) | `partida.css`, `campo.css`, `campo-giz.css` (computador e celular em pé), `campo-pc.css`, `campo-pe.css`, `campo-risca.css`, `campo-loja.css`, `pecas.css`, `mesa.css`, `ver-baralho.css` (folha do monte; `engine/baralho.js`) | `pt.`, `vb.`, `msg.`, `hud.`, `aria.`, `tut.` | `mesa/rua-pc`, `rua-celular`, `risca-*`, `mesa/*` (carimbo, gralha, maos-*); `ui/gralha-pe`, `saco-pc`, `monte-pc`; `cartas/*` |
| `mascate.js` (Mascate) | `cavalete.css` (celular em pé e computador) | `shop.`, `ms.`, `mod.` | `mesa/mascate-cel`, `mascate-pc`, `cavalete`, `tampas`; `ui/ms-*` |
| `fim.js` (vitória e derrota) | `fim.css` (celular em faixas; computador no palco da barraca); a folha é `folha-rua.css` com as linhas e o total do Extrato | `end.`, `fm.`, `live.`, `rw.`, `fin.` | `mesa/fim-{derrota,vitoria}-{cel,pc}` |
| `base.js` (quadros Pausa e Regras) | `folha-rua.css` (`.folha-rua`); `tela.css` (moldura) | `pa.`, `rg.`, `tc.` | Pausa: `ui/folha-rua-*`, `furo-rua*`, `troca-*`, `tinta-botao*`, `ic-*` a tinta |

Fontes: `src/estilo/fontes.css` (Fraunces, Nunito, Zilla Slab; Scapholene em `--letra-giz`, o que é escrito a giz na partida, sem modificar o arquivo; arquivos em `src/fontes/`).

## 3. Camadas

Dependências só descem. `engine` não importa tela, peça nem meta.

```mermaid
flowchart BT
  content["src/content/: números, textos de dados"]
  i18n["src/i18n.js + content/lang/*.json"]
  engine["src/engine/: regras puras (run.js apply, score, board, rng)"]
  meta["src/meta/: perfil.js (único que grava), colecao, armazem, conquistas, numeros"]
  som["src/som/: efeitos.js (snd), musica.js (syncMusic)"]
  pecas["src/pecas/: HTML puro, todo valor passa por esc"]
  telas["src/telas/: uma por tela, base.js, rota.js"]
  main["src/main.js: registro, música por tela"]

  engine --> content
  engine --> i18n
  content --> i18n
  meta --> engine
  meta --> content
  som --> meta
  pecas --> i18n
  pecas --> content
  pecas --> engine
  telas --> pecas
  telas --> meta
  telas --> engine
  telas --> som
  telas --> i18n
  main --> telas
  main --> som
  main --> meta
```

Pontos conferidos:
- `src/content/` só importa `i18n.js` e outros arquivos de `content/` (dados). `ladeira.js` e `mods.js` importam `rules.js` e `i18n.js`.
- `src/meta/perfil.js` é o único que grava no `localStorage` do jogo (`gravar`, `ler`); a exceção é trazer e apagar o progresso (`meta/copia.js`). `som/efeitos.js` lê e grava volume pelo perfil.
- Música: `main.js` função `tocar` escolhe o tema pela tela (`partida` = play, `fim` = nenhum, `mascate`/`mesa`/`recompensa` = shop, demais = feira). `som/musica.js` toca.

## 4. Quero mudar X: abra Y

| Quero mudar | Abra |
|---|---|
| Texto de botão ou título | `src/content/lang/pt.json`, `en.json`, `es.json` (mesma chave nos 3). A tela chama `t('chave')` em `src/telas/<tela>.js` |
| Acrescentar idioma | `src/content/lang/` + uma linha em `src/content/lang/index.js`; guia em `docs/TRADUCAO.md` |
| Volume das Opções (pincelada com bolinha) | `src/pecas/ui.js` função `barraSom`; `.va` em `src/estilo/opcoes.css` |
| Folha das Opções, Meu progresso e Sobre (moldura e letra que encolhe até caber) | `folhaParede`, `ligarParede` em `src/telas/base.js`; `src/estilo/opcoes.css` |
| Vibração, tela acesa e animação escolhida nas Opções | `vibrar` em `src/som/efeitos.js`; `manterAcesa` e `aplicarMov` em `src/telas/base.js` |
| Código de progresso (o que entra nele) | `src/meta/copia.js`; `tests/copia.test.js` |
| Botão de couro (sai do jogo tela a tela: decisão 25; no papel, use `botaoTinta`) | `src/pecas/ui.js` função `placa`; estilo `src/estilo/ui.css` (`.ui-placa`) |
| Tela na parede do menu: tábuas com lampião, barbante e folha pendurada | `src/estilo/parede.css` (`.tela.parede`, `.corda`, `.folha-pend`); prendedor `.prende` em `ui.css`; peças de `ferramentas/recortar-parede.py` |
| Botão de pergaminho (secundário, com ícone) | `src/pecas/ui.js` função `botaoPerg`; `src/estilo/ui.css` (`.ui-perg`) |
| Folheto de cordel do menu | `src/pecas/ui.js` função `folheto` (o som `folha` ao passar por cima fica em `menu.js`); `ui.css` (`.ui-folheto`; canto que levanta: `.fo-folha`); posição em `menu.css` |
| Menu DEV (só no site de teste): "ir para" cada tela com partida pronta, os tempos de cada animação (tabela `src/telas/tempos.js`: animação nova entra lá), "Animações sempre" (ignora o movimento reduzido do aparelho, `semMovimento` em `base.js`), apagar tudo | `src/dev.js` (`TELAS`, `OPCOES`) |
| Tela que escurece na troca (Título → menu, menu → jogo) | `src/telas/base.js` função `esmaecer`; câmera que entra na gravura: `aproximar` em `menu.js`; piscada e bico do Pitaco: `titulo.css` |
| Tampinha redonda (Opções, som, tela cheia) | `src/pecas/ui.js` função `tampa`; `ui.css` (`.ui-tampa`) |
| Botão quadrado com ícone (☰ e ? da partida) | `src/pecas/ui.js` função `botaoQ`; `ui.css` (`.ui-bq`) |
| Botão comum de bloco cinza | `src/pecas/quadro.js` função `botao`; `src/estilo/base.css` (`.bt`) |
| Moldura, cabeçalho e rodapé da tela | `src/pecas/quadro.js` função `quadro`; `src/estilo/tela.css` |
| Setas e folhetos do seletor de baralho | `src/pecas/ui.js` função `seta`; `src/telas/baralhos.js`; deslizar e bolinhas em `src/telas/deslizar.js`; `src/estilo/escolha.css`; arte `src/arte/ui/capa-*`, `seta-creme` |
| Armazém e Mesa: produto na grade, folheto do escolhido, "Faltam T$" | `src/pecas/loja.js`, `src/estilo/loja.css` |
| Ver de perto (tocar na arte do folheto abre as cartas do baralho ou o verso grande) | peça `quadroPerto` em `src/pecas/quadros.js`; lista `todasDe` em `src/pecas/amostra.js`; janela `verDePerto` em `src/telas/base.js`; `src/estilo/perto.css` e a lupa `src/arte/ui/lupa.svg`; o botão da arte é `perto` em `painel` (`loja.js`) |
| Recompensa à espera no bico do Pitaco (menu) | `button.pitaco` em `src/telas/menu.js` e `src/estilo/menu.css` |
| Layout da partida no celular em pé | `src/estilo/campo-pe.css` |
| Fim da partida: a cena pintada é o fundo (pedra, # e Pitaco colados na imagem vazia), título a giz na pedra e o resto numa folha de papel (botão de tinta e links); só o miolo (subtítulo, dica, linhas) rola; o total é `p.guardou + p.coins` | `src/estilo/fim.css`, `src/telas/fim.js`; recorte `ferramentas/recortar-fim.py` |
| Giz (um tom, três forças: `--giz`, `--giz80`, `--giz50`, `--sombra-giz`) | `:root` em `src/estilo/base.css` |
| Saldo fora da partida e da rua (plaquinha com a moeda e só o número) | `.saldo` em `src/estilo/tela.css`; cada tela só muda `--t` e a posição. Mascate, mapa e barracas têm a moeda solta |
| Mínimo de 18px no computador | no bloco de computador do CSS de cada tela (comentário "nenhum texto abaixo de 18px") |
| Chão da rua e topo a giz (partida, em pé) | `src/estilo/rua.css` |
| A mesa da Dona Risca no celular em pé (classe `.partida.risca`): só o que muda do chão da rua; o topo é preso pela largura | `src/estilo/campo-risca.css`; camadas `mesa/risca-topo`, `risca-pano`, `risca-renda`, recorte `ferramentas/recortar-risca.py [pasta das imagens]` |
| O chão de cada Velha (computador e celular em pé) e o objeto solto dela (`.obj`); a tela diz qual em `data-chao` (Velha, `risca` ou `premio`) | `src/estilo/campo-velhas.css`; arte `mesa/chao-*` e `obj-*`; recorte `ferramentas/recortar-velhas.py [pasta das imagens]`. Tampinhas talhadas: `ui/furo-relevo` (mesmo recorte). Chaleira do gelo, que se mexe ao toque: `mesa/chaleira` (9 quadros, `ferramentas/recortar-chaleira.py`) e o clique em `partida.js`. Os outros objetos: corpo parado `mesa/obj-*` e efeito `mesa/fx-*` (7 quadros, no `::after`), recorte `ferramentas/recortar-objetos.py`; tempo `objeto` em `tempos.js` |
| Lousinha do placar (moldura, grão do giz) | `campo-giz.css` (`.quadro .lousinha`), medidas em `campo-pc.css` e `campo-pe.css`; arte `ui/lousinha` e `ui/giz-grao`, de `ferramentas/lousinha.py` |
| Prêmio "Campo da Dona Risca" (conquista `risca`): sombra no computador, mesa preta no celular, só nas fases sem Velha | `colecao.campo` em `src/meta/colecao.js`; `equipField` em `src/meta/armazem.js`; linha do Tipógrafo em `src/telas/armazem.js` (miniatura `mesa/campo-mini`); aviso `end.field` em `src/telas/fim.js`; `tests/campo.test.js` |
| Campos à venda no Tipógrafo (lousa, pano, cordel, caju, barco e quintal; PRD, decisões 35 e 38), só nas fases sem Velha | preços `ECO.FIELD_PRICE` em `src/content/economy.js`; `campos` e `temCampo` em `src/meta/colecao.js`; `buyField` e `equipField` em `src/meta/armazem.js`; classe `.comprado` e `data-chao` em `partida.js`; estilo `src/estilo/campo-loja.css`; arte `mesa/chao-<campo>-*`, `obj-*`, `fx-*` (15 quadros, tempo `campo` em `tempos.js`), `campo-mini-*`, `lampioes-*`, `corda-pano-*`, `risco-cordel-*`, `linha-<campo>-*` e `ui/tampa-<campo>`; em caju, barco e quintal o corpo do objeto fica no `::before` e se mexe sozinho; recorte `ferramentas/recortar-campos.py`; `tests/campo.test.js` |
| Mascate: a gralha com as ofertas penduradas e o cavalete, cada item em fração da cena (o cavalete estica no celular alto) | `src/estilo/cavalete.css`; arte `mesa/mascate-*`, `mesa/cavalete`, `ui/ms-*`; oferta em `src/pecas/oferta.js`; lousa (nome e descrição), rerrolar, etiqueta de confirmar e seguir em `src/telas/mascate.js`; recorte `ferramentas/recortar-mascate-rua.py` |
| Caminho da Feira: a cena pintada, com cada peça em fração dela (em pé a faixa das pedras estica no celular alto; no computador o palco é o da barraca); estados dos pratos (carimbo, gralha, próxima, Velha, lampião) | `src/estilo/mapa-rua.css`; arte `mesa/mapa-rua-cel` e `mapa-rua-pc`, `ui/mp-*` (e `ms-menu`, `moeda`); textos, classes e centro dos pratos em `src/telas/mapa.js`; recorte `ferramentas/recortar-mapa-rua.py` |
| Partida a giz: o que celular em pé e computador têm igual (letra de giz, trilho, riscos, ícones) | `src/estilo/campo-giz.css` |
| Evento e Banco como barraca de feira, em pé (textos e áreas de toque sobre o fundo pintado) | `src/estilo/barraca.css`; arte `mesa/barraca.webp` e `mesa/pessoa-*` |
| A mesma barraca no computador (palco 16:9 que estica até 10%; ☰ no lugar da seta; ferramentas na parede só na Ourives) | `src/estilo/barraca-pc.css`; arte `mesa/barraca-pc.webp`, `ui/ev-tabua*`, `ui/ev-ferr-*`, `ui/ms-menu`, `ui/moeda` |
| Aviso "Vire o celular" (celular deitado: o jogo só existe em pé) | `#girar` em `index.html`; `src/girar.js` (inert no jogo, texto `girar.t`); `src/estilo/girar.css`; trava em tela cheia e no app instalado: `travarEmPe` (só celular: menor lado abaixo de 600 px; o tablet gira à vontade, por isso o manifest é `any`) |
| iPad e tablets (PRD, decisão 39) | o que vale para várias telas (cena até a borda, folha da Pausa): `src/estilo/tablet.css`, sempre o último estilo; arte `mesa/tb-*`, por `ferramentas/recortar-tablets.py`; o ajuste de uma tela mora no fim do arquivo dela, em `(max-aspect-ratio: 1/1) and (min-width: 600px)` (em pé) ou `(hover: none) and (min-width: 900px)…` (deitado); testes `e2e/tablet-papel.spec.js` e `tablet-rua.spec.js`; todo `:hover` dentro de `@media (hover: hover)`, vigiado por `tests/mouse.test.js` |
| Layout da partida no computador | `src/estilo/campo-pc.css` |
| Animações fora da partida (carta que vira, letra carimbada, compra que voa) | `leva` em `recompensa.js` e `.css`; `novas` em `src/telas/caderno.js` (chave `velhaco.letras`) e `caderno.css`; `voar` em `src/telas/mascate.js`; `comMov` em `base.js` diz se podem rodar |
| Pitaco do menu: ave na frente, rabo e bico de baixo atrás da carta e do barbante | `mesa/gralha-fio.webp` e `gralha-tras.webp`, por `ferramentas/recortar-pitaco.py`; faixa do barbante em `--fio` (`menu.css`) |
| Pitaco em camadas (menu e partida no computador): piscar, abrir o rabo e pular | `pitaco` e `mexer` em `src/pecas/mesa.js`; `mesa/gralha-olho.webp` e `gralha-rabo.webp` (tiras de 16 quadros, `ferramentas/recortar-pitaco.py`); `menu.css` (`.no-rabo`, `.no-olho`) e `campo-pc.css` (`.pula`). A regra da jogada grande está em `partida.js`, na chamada de `gralha` |
| Giz no caminho do mapa | `RUA` (pontos por onde a rua passa, um conjunto por desenho) e `trecho` em `src/telas/mapa.js`; `mapa-rua.css` (`.rua svg`). Mudou a pintura, mudam os pontos |
| Chama do lampião, barbante e folhetos ao vento | `.chama` e `.corda` em `parede.css`; `vento` em `menu.css` |
| A conta da jogada em ordem, o giz que corta a forma e o lacre da Velha vencida | `src/estilo/corte.css`; `src/telas/corte.js` (o risco); `contar` e `tocar` em `src/telas/partida.js`; `entra` em `src/telas/recompensa.js`; tempos `pontos`, `fecha` e `lacre` |
| Extrato do computador (forma e pontos das últimas jogadas) | `REC.log` (`{ p, ks }`) e `.registro` em `src/telas/partida.js`; textos `pt.ext.*`; estilo em `campo-pc.css` |
| Descartes na pedra do saco (número à esquerda, riscos à direita) | `.cont.desc` em `campo-giz.css`; lugar em `campo-pe.css`, `campo-pc.css` e `campo-risca.css`; `.qt` só dá o número ao nome do botão |
| Largura e coluna da partida | `src/estilo/partida.css` |
| Quadros de Pausa (☰) e Regras (?) | conteúdo `src/pecas/quadros.js`; comportamento `criarPausa` em `src/telas/base.js`; estilo: `src/estilo/folha-rua.css` (folha de papel, furos por máscara; Pausa, Regras e Extrato da fase; peças `troca`, `linhaAcao`, `etiquetaLig`, `botaoTinta` em `ui.js`). Os avisos ("Abandonar a partida?" e "As regras mudaram") usam a mesma folha, com o fundo mais escuro (`.aviso`) |
| Arte da Pausa (folha, ícones e botão a tinta, interruptor) e a moeda (`ui/moeda.webp`, uma só em todas as telas; também dentro de `ui/saldo.webp`) | `ferramentas/recortar-folha-rua.py [pasta das imagens]`, rodado depois do `recortar-ui.py` |
| Símbolos de Bola e Xis (nos textos e na conta) | `src/pecas/simbolos.js` (`bola`, `xis`, `comSimbolos`); claro ou escuro pelas variáveis `--bola`/`--xis` em `src/estilo/ui.css`; arte `ui/bola*`, `ui/xis*`, seção no fim de `ferramentas/recortar-folha-rua.py` |
| Pontuação, formas, ligações, gravidade | `src/engine/score.js`, `src/engine/board.js`; ações em `src/engine/run.js` |
| **Buff, nerf ou baralho novo** | leia `docs/MECANICAS.md` (ordem da conta, o que cruza com o quê, listas de conferência); meça com `ferramentas/medir.js` |
| Aviso de partida salva em outra versão | `fecharPartidaAntiga` em `src/meta/perfil.js`; `avisarVersao` em `src/main.js`; `quadroVersao` em `src/pecas/quadros.js` |
| Número de equilíbrio (meta, preço, custo) | `src/content/rules.js` (partida), `economy.js` (coleção e Armazém), `ladeira.js` (degraus e Feira sem fim) |
| Efeito de uma Velha (chefe) | dados `src/content/bosses.js`; efeito em `src/engine/run.js`, `board.js`, `score.js` |
| Qual Trapaça agiu (tampinha maior, etiqueta, anel) | `ag` de `scoreShape` e dos quadros (`junta` em `src/engine/score.js`), `run.gains.bolso`/`agio`; estado `ag` em `src/telas/partida.js`; `src/pecas/tampinha.js`; estilo no fim de `src/estilo/pecas.css` (`.val`, `.raios`), posição em `campo-pc.css` e `campo-pe.css` |
| Tampinha azul dos Moldes na partida (PRD, decisão 44) | `tampaMoldes` em `src/pecas/tampinha.js`; lista `balaoMoldes` em `src/pecas/quadros.js`; `comMolde` em `src/telas/partida.js`; lugar em `--mx`/`--my` (`campo-pe.css`, `campo-pc.css`, cordel em `campo-loja.css`); arte `mesa/tampa-molde`, por `ferramentas/azular-molde.py` |
| Trapaça do Mascate (texto, preço, efeito) | dados `src/content/mods.js`; efeito em `src/engine/score.js` e `run.js`; oferta em `src/pecas/oferta.js` |
| Evento do Caminho da Feira | dados `src/content/events.js`; efeito em `src/engine/run.js` (`EV`); tela `src/telas/evento.js` |
| Conquistas e prêmios | `src/content/conquistas.js`; verificação `src/meta/conquistas.js`; tela `src/telas/caderno.js` |
| Passivas (1 por partida; PRD, decisão 37) | números e conquista que abre: `src/content/passivas.js`; efeitos em `src/engine/run.js` (`passiva`, `rerollCost`); escolhida em `colecao.passiva` (`pickPassiva`); linha e lista em `src/telas/baralhos.js`; Pausa em `quadros.js`; aviso em `fim.js`; textos `pas.*`; `tests/passivas.test.js` |
| Desbloqueio de Trapaça ou baralho | `src/content/desbloqueios.js`; `src/meta/colecao.js` |
| Compra, venda e fusão no Armazém | regra `src/meta/armazem.js`; tela `src/telas/armazem.js`; preços `src/content/economy.js` |
| Música de uma tela | `src/main.js` função `tocar`; faixas e volume em `src/som/musica.js` |
| Efeito sonoro (clique, ponto, vitória) | `src/som/efeitos.js` tabela `SFX` (volume, variações e camadas de cada som) e `folha`; a tela chama `snd('chave')`. Em `ligar` (`src/telas/base.js`) o toque comum só soa se a ação não tocou nada. Volumes medidos: PRD §15.9; para ouvir todos: menu DEV |
| Voz do Pitaco | `VOZES` e `falar` em `src/som/efeitos.js`; volume próprio `velhaco.vol.voz` (barra em `src/telas/opcoes.js`) |
| Presente da 1ª vitória (baralho Fé, verso Cálice e campo Igreja; PRD, decisão 43) | `presente` e `levarPresente` em `src/meta/colecao.js`; `temPresente` e `travaFe` em `src/meta/perfil.js`; o Pitaco em `src/telas/menu.js`; tela `montarPresente` em `src/telas/recompensa.js`; campo `fe` em `campo-loja.css`; Vela acesa em `src/engine/run.js` e `tests/vela.test.js` |
| Arte de carta | `ferramentas/recortar-cartas.py` (Fauna em alta: `recortar-fauna.py`; ações e símbolos do Espaço: `recortar-espaco.py [pasta das imagens]`; versos: `recortar-versos.py [pasta das imagens]`; tudo do Fé, campo e verso também: `recortar-fe.py`) gera `src/arte/cartas/`; estilo `src/estilo/pecas.css` e `baralhos.css` |
| Verso de carta novo | arte em `ferramentas/recortar-versos.py`, classe `.vs-<id>` em `src/estilo/armazem.css`, preço em `ECO.BACK_PRICE` (`src/content/economy.js`), nome `arm.t.<id>` nos 3 idiomas. O verso de um baralho usa o id do baralho. Prêmio da Dona Risca (1 entre 3): `rewardChoices` em `src/meta/armazem.js` |
| Arte de peça de interface (placa, ícones) | `ferramentas/recortar-ui.py` gera `src/arte/ui/` |
| Arte do chão da rua (fundos do celular e do computador, cova, saco, monte, gralha pousada) e da barraca dos eventos (fundo, ✓, moeda de giz do preço, carta dourada, seta; no computador, fundo, tábuas e ferramentas) | `ferramentas/recortar-rua.py` |
| Arte da mesa, gralha, madeira | `ferramentas/recortar-mesa.py` gera `src/arte/mesa/`; tira a pauta do caderno: `ferramentas/sem-pauta.py` |
| Falas e poses da gralha | `src/pecas/mesa.js` função `gralha` (com 3º argumento vira o bilhete do treino: progresso, fala, Voltar, Pular capítulo e SEGUIR; estilo `.bilhete` em `tutorial.css`, posição em `campo-pc.css`, `campo-pe.css` e `mesa.css`); falas do tutorial `tut.<n>` |
| Tutorial (cartas e passos) | `src/content/tutorial.js`; condução `lecionar` em `src/telas/partida.js`; lousa `src/pecas/lousa.js` e `src/estilo/tutorial.css` (cena pintada `src/arte/mesa/lousa-cel.webp` e `lousa-pc.webp`, geradas por `ferramentas/recortar-lousa.py`); progresso `avanco` (função `trilha` da `lousa.js`, também no bilhete); lista dos capítulos na aba Aprender de `ajuda.js` |
| Dica quando perde | `src/engine/tips.js` |
| O que é salvo e como | `src/meta/perfil.js` (único lugar que grava) |
| Sorteio ou embaralhar | `src/engine/rng.js`, `run.js`; mudou sorteio ou pontuação: suba `ENGINE_VERSION` em `src/engine/run.js` |
| Nova tela | `src/telas/<nome>.js` com `montar(el, params, ir)`; registro no objeto de `criarRota` em `src/main.js`; `ir('<nome>')` na tela que leva a ela |
| Título e Abertura | `src/telas/titulo.js`, `abertura.js`; `src/estilo/titulo.css`, `abertura.css`; arte `src/arte/ui/gr-*`, `src/arte/mesa/titulo-*`, `logo-sem-o`, `pitaco-o*` |
| Botão de tela cheia | `src/telas/base.js` funções `botaoTela`, `agirTela`; no canto do Título, da Abertura e da lousa: `.no-canto` em `tela.css`. Folha aberta (Pausa, Regras) volta ao topo com `reerguer` |
| Mãos da Velha (desenho) | arte `src/arte/mesa/maos-*` e medidas em `src/estilo/maos.css` (as duas mãos no layout de madeira); no computador, uma mão só na borda de cima (`.maos` em `campo-pc.css`, `--f` e `--tit` por Velha e idioma); no celular em pé, nenhuma |
| Cor e hachura das cartas (famílias R, Y, G, B) | `src/pecas/carta.js`; `src/estilo/pecas.css` |
| Galeria de peças (só dev) | `src/galeria.js` e `galeria.html` |
| Partida de teste pelo endereço | `src/main.js` linha 60 (`?semente=&velha=&baralho=`) |
| Para onde a partida vai depois de uma ação | `ondeVai` em `src/telas/base.js` (lê `run.phase`) |
| Servidor SpacetimeDB | `server/` (só após o lançamento) |

## 5. Armadilhas

- Botão com `data-a` sem `ir` próprio cai no `ir(d.a, {})` de `menu.js` e `fim.js`: o nome tem que ser o da tela registrada.
- `ondeVai` devolve nome de tela pela fase: se criar uma fase nova, acrescente-a ali.
- CSS é global (todos importados em `main.js`): regra nova pode vazar para outra tela. Confira a ordem (`depois de ...` nos comentários).
- Comentário em `src/engine/index.js` cita `src/ui`, pasta que não existe: as telas estão em `src/telas/`.
