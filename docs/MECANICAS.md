# Mecânicas: estudo e proposta para o VELHACO

> **Regra de marca (vale para todo este documento):** nomes de outros jogos, editoras, obras e personagens aparecem aqui **só como referência de mecânica**. Nada disso entra no jogo, no código, nas artes ou na divulgação. As propostas usam nomes próprios.

Versão 0.1 · 05/12/2026 · Fonte da pesquisa: balatrowiki.org (versão 1.0.1o do jogo de referência), lida em 05/12/2026.

---

## 1. Como funciona o jogo de referência (resumo com números)

### 1.1 Estrutura da partida
- Cada **Ante** tem 3 rodadas: pequena, grande e **chefe**. O Ante 8 termina a partida (modo infinito depois).
- Meta da rodada = base do Ante × 1 (pequena), × 1,5 (grande), × 2 (chefe). Base: 300 → 800 → … → 5.000 (Ante 4) → 50.000 (Ante 8). Cresce de forma **exponencial**.
- Pontos = **Fichas × Mult**. Cada mão de pôquer tem um valor base (Par 10×2, Trinca 30×3, Flush 35×4, Quadra 60×7…), e só as cartas que formam a mão pontuam.

### 1.2 Ordem da conta (é ela que cria a profundidade)
1. Efeito do chefe.
2. Cartas jogadas, **da esquerda para a direita**. Para cada carta: fichas base → melhoria → selo → edição → efeitos "ao pontuar" dos coringas → re-disparos.
3. Cartas que ficaram na mão (efeitos "segurada", por exemplo Aço ×1,5).
4. Coringas da esquerda para a direita (+fichas e +Mult primeiro, ×Mult por último quando a edição é Prisma).

Consequência: **+Mult antes de ×Mult vale mais**. Exemplo da wiki: 40 × ((4+4)×2) = 640, mas 40 × ((4×2)+4) = 480. O jogador reorganiza os coringas, e isso é uma decisão real.

### 1.3 Loja
| Item | Regra |
|---|---|
| Vitrine | 2 cartas aleatórias + 2 pacotes + 1 vale (melhoria permanente). Vales sobem para 3–4 espaços |
| Sorteio da vitrine | Coringa 71 % · Tarô 14 % · Planeta 14 % |
| Preços | Coringa Comum $1–6, Incomum $4–8, Raro $7–10. Tarô/Planeta $3. Pacote $4/$6/$8. Vale $10 |
| Vender | metade do preço de compra (mín. $1) |
| Rerrolar | começa em $5 e sobe $1 a cada vez; volta a $5 na próxima loja |
| Juros | $1 para cada $5 guardados, até $5 por rodada (guardar $25 é o ideal) |
| Ganho por rodada | $3 / $4 / $5 (pequena/grande/chefe) + $1 por mão que sobrou |
| Inflação por Ante | **não existe**. O preço depende só do tipo, da edição e de descontos |

Pode comprar **quantas coisas quiser**. O que limita é o dinheiro e os 5 espaços de coringa.

### 1.4 Coringas (os "modificadores" deles)
- 150 no total. **Raridade:** Comum 70 %, Incomum 25 %, Raro 5 %. Os Lendários (5) só saem de uma carta rara dentro de pacotes (0,3 %).
- **5 espaços.** Para pegar um novo com tudo cheio, é preciso vender um.
- Famílias de efeito:

| Família | Exemplo (ideia) |
|---|---|
| +Fichas | +50 fichas se a mão tiver um par |
| +Mult | +4 Mult sempre; +20 Mult se jogar 3 cartas ou menos |
| ×Mult | ×3 se todas as cartas na mão forem pretas |
| Cresce com o tempo | +1 Mult a cada mão seguida sem figura (zera se falhar) |
| Decai com o tempo | +100 fichas, −5 a cada mão jogada |
| Economia | +$3 de valor de venda por rodada; $2 por descarte não usado |
| Re-disparo | as cartas 2 a 5 pontuam duas vezes |
| Muda a regra | +3 mãos, mas perde todos os descartes; todas as cartas pontuam |

### 1.5 Edições, melhorias e selos (os efeitos do anexo)
**Edições** (em coringas e cartas; uma por item):
| Edição | Efeito | Chance na loja | Preço extra |
|---|---|---|---|
| Base | nada | ~96 % | — |
| Foil | +50 fichas | ~2 % | +$2 |
| Holográfica | +10 Mult | ~1,4 % | +$3 |
| Policromática | ×1,5 Mult | ~0,3 % | +$5 |
| Negativa | +1 espaço de coringa | ~0,3 % | +$5 |

**Melhorias** (só em cartas; uma por carta): Bônus +30 fichas · Mult +4 · Curinga (vale qualquer naipe) · Vidro ×2 Mult, mas quebra 1 vez em 4 · Aço ×1,5 enquanto está na mão · Pedra +50 fichas, sem naipe nem número · Ouro +$3 se ficar na mão no fim · Sorte 1 em 5 dá +20 Mult, 1 em 15 dá $20.

**Selos** (um por carta): Ouro $3 ao pontuar · Vermelho pontua de novo · Azul cria um Planeta · Roxo cria um Tarô ao descartar.

Uma carta pode ter **ao mesmo tempo** 1 melhoria + 1 edição + 1 selo. Aplicar outra do mesmo tipo substitui a anterior.

### 1.6 Consumíveis
- **Planetas (12):** sobem o nível de uma mão. Ex.: Flush +2 Mult e +15 fichas por nível, sem limite. É o caminho de "escolher uma mão e investir nela".
- **Tarôs (22):** mudam cartas (aplicam melhoria, trocam naipe, destroem) ou dão dinheiro.
- **Espectrais (18):** fortes com custo alto. Ex.: adiciona selo; cria um Raro, mas zera o dinheiro; destrói todos os outros coringas.
- 2 espaços para consumíveis.

### 1.7 Baralhos iniciais (15)
Cada um muda **uma regra**:
- **Números:** +1 descarte, +1 mão, +$10, ou +1 coringa e −1 mão.
- **Economia:** $2 por mão que sobrou, mas sem juros.
- **Composição:** sem figuras; só 2 naipes; naipes e números aleatórios.
- **Conta:** fichas e Mult são igualados, mas a meta dobra.

Além deles, **8 níveis de dificuldade** que se acumulam: sem dinheiro na rodada pequena, meta cresce mais rápido, coringas "eternos" (não se vendem), "perecíveis" (morrem em 5 rodadas), "alugados" ($3 por rodada).

### 1.8 Chefes (exemplos de regra que muda)
- Descarta 2 cartas aleatórias a cada mão.
- Só 1 mão na rodada.
- Começa com 0 descartes.
- Não pode repetir o tipo de mão.
- Só pode jogar um tipo de mão.
- Figuras não contam.
- Perde $1 por carta jogada.
- Fichas e Mult base pela metade.
- Final: embaralha e vira os coringas; desliga um coringa aleatório a cada mão.

### 1.9 O que faz as builds funcionarem
1. A ordem importa (+ antes de ×, posição dos coringas).
2. O re-disparo multiplica tudo o que a carta tem.
3. Chefes e baralhos que tiram cartas premiam builds que não dependem delas.
4. A economia (juros, venda) alimenta a loja, que muda o que aparece.

---

## 2. O que vira cada sistema no VELHACO

| Sistema de referência | VELHACO hoje | Proposta |
|---|---|---|
| Mão de pôquer | Formas no tabuleiro (Linha, T, Quadrado, Z) | Manter. Formas ganham **nível** (§2.5) |
| Ordem das cartas | A conta corre da 1ª à última carta da forma | Manter e mostrar animada (PRD L1) |
| Coringas | 9 modificadores, compra livre | **Modificadores com raridade e 5 espaços** (§2.3) |
| Loja | 3 ofertas, compra o que puder pagar | **1 compra por loja, preço sobe a cada fase** (§2.2) |
| Edições | — | 5 edições próprias (§2.4) |
| Melhorias/selos | Ações: Pular, +2, Coringa, Limpar | Melhorias pensadas para **tabuleiro com gravidade** (§2.4) |
| Planetas | — | **Projetos**: sobem o nível de uma forma (§2.5) |
| Chefes | — (no backlog) | Chefes que mudam o **tabuleiro** (§2.6) |
| Baralhos | 1 baralho | Baralhos iniciais + **baralhos temáticos** (§4) |

### 2.1 Tamanho da partida — **decidido: opção B (8 fases de 6 jogadas), implementado na v0.5**
Antes eram **5 fases**. Com **1 compra por loja**, a partida inteira tem **4 compras**. É pouco para montar combos: a graça do gênero está em juntar 4 ou 5 peças que se multiplicam.

Opções:
| Opção | Compras | Duração estimada | Observação |
|---|---|---|---|
| A. Manter 5 fases | 4 | 10–12 min | Builds rasas; os chefes pesam pouco |
| **B. 8 fases, 6 jogadas cada** (recomendado) | 7 | 12–15 min | Chefes na 4ª e na 8ª. Cabe na meta de 10–15 min do PRD, porque cada fase fica mais curta |
| C. 5 fases, com 1 compra + 1 consumível grátis | 4 + 4 | 10–12 min | Mais simples, mas os consumíveis sozinhos não montam build |

Na opção B, os **5 espaços** passam a importar: pelo fim da partida você precisa **vender ou trocar**, o que é uma decisão boa.

### 2.2 Mercado: 1 compra por loja, com inflação
Sua ideia: o jogador escolhe **um** item entre os que aparecem (como em roguelikes de escolha), e os preços sobem a cada fase.

**Risco:** sem outro uso para o dinheiro, a inflação só vira um número maior. A partir do momento em que sempre dá para pagar, a economia deixa de ser decisão. A solução é dar ao dinheiro 3 usos que competem entre si:

| Uso do dinheiro | Regra proposta |
|---|---|
| **Comprar** (1 por loja) | preço = `base × (1 + 0,2 × (fase − 1))`, arredondado. Na fase 8 o preço é ×2,4 |
| **Rerrolar** a vitrine | $1, +$1 a cada vez, volta a $1 na próxima loja |
| **Guardar** (juros) | +$1 para cada $5 guardados, até +$3 por fase |
| Vender modificador | metade do preço que você pagou |

- **Pular a compra** é uma jogada válida: o dinheiro rende juros e fica para a fase seguinte, quando o item caro aparecer.
- Vitrine: **3 modificadores + 1 Projeto** (consumível). A compra única vale para qualquer um dos 4.
- **Ganho por fase:** $4 + $1 por jogada que sobrou + juros. Isso dá ~$6–10 na fase 1 e ~$8–14 no fim com juros, o que acompanha a inflação de ×2,4 só se o jogador economizar.

Tabela de preço base por raridade (antes da inflação):
| Raridade | Preço base | Fase 1 | Fase 4 | Fase 8 |
|---|---|---|---|---|
| Comum | $4 | $4 | $6 | $10 |
| Incomum | $6 | $6 | $10 | $14 |
| Raro | $9 | $9 | $14 | $22 |
| Lendário | não aparece na loja | — | — | — |
| Edição | +$2 / +$3 / +$5 / +$5 | | | |

### 2.3 Modificadores: raridade, espaços e arquétipos
- **Raridade:** Comum 70 %, Incomum 25 %, Raro 5 % nas fases 1–3. Da fase 4 em diante: 60 / 30 / 10.
- **Lendário:** só um por partida, oferecido como recompensa ao vencer o chefe da fase 4 (escolha 1 de 2, de graça).
- **5 espaços.** A ordem dos modificadores conta na conta; reordenar só na loja, para não poluir a tela de jogo (pilar "um toque").
- **Arquétipos** (PRD L5). Cada um tem 3–4 peças que se multiplicam entre si:

| Arquétipo | Comum | Incomum | Raro |
|---|---|---|---|
| **Cor (+)** | Cada **+** soma o dobro | +2 Mult por cor diferente na forma | Formas Mono dão ×2 a mais |
| **Símbolo (×)** | Cada **×** multiplica por 1 a mais | O 0 vale ×2 em vez de ×1 | O primeiro **×** de cada forma pontua de novo |
| **Número (=)** | **=** vale +15 em vez de +10 | Sequência 1-2-3 na forma: +30 | Todos os números iguais: ×3 |
| **Posição** | Diagonais +30 fichas | O centro vale ×2 | Formas que tocam os 4 cantos: ×4 |
| **Cascata** | +1 Mult por nível de cascata | Cada cascata dá $1 | A cascata 3 ou maior repete a última forma |
| **Economia** | +$1 por jogada que sobrou | Juros até $5 (em vez de $3) | Ao vender, ganha o preço cheio |
| **Regra** | +2 jogadas por fase | +2 descartes por fase | 3 cartas por jogada, mas −2 jogadas |
| **Cresce/decai** | +1 Mult a cada forma seguida sem descartar (zera) | +60 fichas, −10 a cada fase | ×0,25 Mult a cada chefe vencido |

Os 9 modificadores atuais cabem nessa tabela. Prumo, Esquadro, Dobro de ×, Soma dupla, Impulso, T turbo, Fôlego, Reserva e Mapa 4×4 viram os primeiros Comuns e Incomuns, e só faltam os Raros. Isso chega aos **~20 modificadores** do R8 do PRD.

### 2.4 Edições e melhorias adaptadas ao tabuleiro
**Edições** (nomes próprios; valem para modificador e carta):
| Edição | Efeito | Visual |
|---|---|---|
| Base | — | normal |
| **Brilho** | +30 fichas | borda clara piscando |
| **Holo** | +5 Mult | listras diagonais que se movem |
| **Prisma** | ×1,5 Mult | ciclo das 4 cores |
| **Sombra** | +1 espaço (modificador) ou "não ocupa a mão" (carta) | silhueta invertida |

**Melhorias** pensadas para gravidade e cascata (é aqui que o VELHACO se diferencia):
| Melhoria | Efeito | Por que é nossa |
|---|---|---|
| **Pedra** | não cai, não some; bloqueia a casa | Já está no PRD; cria "andares" no tabuleiro |
| **Vidro** | ×2 Mult; 1 em 4 quebra ao pontuar | Igual à referência, mas a quebra abre espaço para cascata |
| **Âncora** | fica no tabuleiro depois que a forma some (pontua de novo na próxima) | Só faz sentido num tabuleiro |
| **Ouro** | +$2 se terminar a fase no tabuleiro | Recompensa guardar espaço |
| **Ímã** | ao cair, puxa a vizinha da mesma cor para o lado | Cascata dirigida |
| **Curinga** | liga por cor com qualquer vizinha | Já existe como carta de ação; vira melhoria |

**Selos** (marca no canto da carta):
- **Vermelho:** pontua de novo.
- **Dourado:** +$2 ao pontuar.
- **Azul:** ao pontuar, sobe +1 o nível da forma que fechou.
- **Verde:** ao descartar, devolve 1 descarte.

### 2.5 Projetos (formas com nível)
Consumível que sobe o nível de uma forma. Cada nível dá:
| Forma | Fichas | Mult |
|---|---|---|
| Linha | +10 | +1 |
| T | +15 | +1 |
| Quadrado | +15 | +1 |
| Z | +20 | +2 |

Isso dá o caminho de "escolher uma forma e investir nela" (§1.6) e combina com os arquétipos de Posição (formas verticais e diagonais).

### 2.6 Chefes do tabuleiro
| Chefe | Regra | Contra-jogada |
|---|---|---|
| **Neblina** | as cartas do tabuleiro ficam viradas até formarem forma | memória; modificadores de Posição |
| **Gravidade invertida** | as cartas sobem em vez de cair | cascatas para cima |
| **Gelo** | 2 casas aleatórias congeladas (não aceitam carta) | formas pequenas |
| **Sem diagonal** | ligações diagonais não contam | Linha e Quadrado |
| **Eclipse** | **×** não funciona | arquétipo Cor/Número |
| **Daltônico** | uma cor sorteada não liga | baralho com 3 cores |
| **Pressa** | só 1 carta por jogada | modificadores de Regra |
| **Giro** | o tabuleiro gira 90° a cada jogada | formas simétricas (Quadrado) |
| **Ladrão** | perde $1 por descarte | economia |

---

## 3. Mecânicas de outros jogos (PRD E3) somadas a este sistema

| Inspiração | Ideia | Como interage com loja, raridade e edições |
|---|---|---|
| Mapa de caminhos (roguelike de cartas em torre) | Entre fases, escolher: loja, evento, fase de elite | A fase de elite dá um modificador **Raro grátis**; o evento troca um item por outro. Evita que a loja de 1 compra seja a única fonte |
| Enxugar o baralho | Na loja, remover ou duplicar cartas | Conta como a **compra única** da loja: é a escolha "melhorar o baralho × ganhar modificador" |
| Itens que interagem pela posição (caça-níquel roguelike) | Modificadores de Posição | Edições nas **casas** (uma casa Prisma dá ×1,5 a quem estiver nela). Raro |
| Captura por número nas bordas | Modo Captura no PvP | Melhoria **Lâmina**: a carta maior vira a cor da vizinha menor |
| Atributos "todos diferentes" (jogo de cartas de padrões) | Ligação "tudo diferente" | Arquétipo próprio (**Contraste**); ótimo para os baralhos de Profissões (§4.4) |
| Cascata e "lixo" para o adversário (blocos que caem) | Formas L, I, S; no PvP, cascatas mandam Pedras | Pedra é melhoria (§2.4); um modificador "cascata 3 manda Pedra" só no PvP |
| Personagens com regras próprias (roguelikes de dados) | Baralhos iniciais desbloqueáveis | São os **baralhos temáticos** (§4), cada um com 1 regra |
| Partidas de 3 min com temporada | Modo Blitz | 3 fases, sem loja: 1 modificador Raro por fase |
| Desafio diário (jogo de palavras) | Seed do dia | Seed + **baralho temático do dia** + chefe do dia |

---

## 4. Baralhos temáticos

### 4.1 Princípio (o que deixa isto barato de fazer)
Toda carta do VELHACO tem **3 atributos**: cor (4 valores), símbolo (4 valores) e número (0–9). Um baralho temático **renomeia esses 3 atributos e acrescenta 1 regra própria**. O engine não muda: só troca o desenho, os nomes e 1 efeito. Isso permite lançar um baralho novo por atualização (PRD L8) com pouco código.

| Atributo | Papel na conta | O que o tema precisa dar |
|---|---|---|
| Cor | **+** soma | 4 categorias "de onde é" |
| Símbolo | **×** multiplica | 4 categorias "o que é / como age" |
| Número | **=** +10 | uma escala de 0 a 9 |
| Regra própria | — | 1 interação que faça sentido no tema |

Cada baralho também tem **cartas raras** (com melhoria ou edição de fábrica) e 2–3 **modificadores temáticos** que só aparecem na loja quando ele está em uso.

### 4.2 Fauna
| Atributo | Valores |
|---|---|
| Cor = **habitat** | Floresta (verde) · Oceano (azul) · Deserto (amarelo) · Montanha/vulcão (vermelho) |
| Símbolo = **dieta** | Herbívoro · Carnívoro · Onívoro · Insetívoro |
| Número = **tamanho** | 0 (formiga) … 9 (baleia) |

- **Regra própria: cadeia alimentar.** Um Carnívoro vizinho de um Herbívoro **menor** o "come" no fim da jogada: o Herbívoro sai e soma o número dele ao Carnívoro. Isso abre espaço e provoca cascata.
- **Raras:** Espécie ameaçada (edição Prisma; se sair do tabuleiro sem pontuar, você perde $3); Migratória (ao pontuar, muda de habitat).
- **Modificadores temáticos:** *Bando* (3 ou mais da mesma dieta na forma: ×2); *Ecossistema* (os 4 habitats no tabuleiro: +3 Mult); *Topo da cadeia* (Carnívoro 9 dá ×3).
- Outras características possíveis para variantes: noturno/diurno (liga só em fases pares/ímpares), venenoso, migratório, em bando.

### 4.3 Flora
| Atributo | Valores |
|---|---|
| Cor = **bioma** | Mata (verde) · Cerrado (amarelo) · Mangue (azul) · Caatinga (vermelho) |
| Símbolo = **raiz** | Pivotante · Fasciculada · Tuberosa · Aérea |
| Número = **altura** | 0 (musgo) … 9 (árvore gigante) |

- **Regra própria: crescimento.** Cada carta que passa uma jogada inteira no tabuleiro **cresce +1** (até 9). Cria a tensão "pontuar agora ou esperar crescer".
- **Flores como edição:** Ipê (Brilho), Orquídea (Holo), Vitória-régia (Prisma), Flor-cadáver (Sombra).
- **Polinização:** duas cartas com a mesma flor ligam mesmo **a 2 casas de distância**.
- **Raízes:** a Aérea não cai (gravidade); a Tuberosa volta para a mão quando a forma some.
- **Modificadores temáticos:** *Estufa* (+1 crescimento por jogada); *Floresta alta* (Linha vertical crescente 1→9: ×3); *Jardineiro* ($1 por carta que chega a 9).

### 4.4 Espaço
| Atributo | Valores |
|---|---|
| Cor = **tipo de estrela** (casa com as 4 cores do jogo) | Anã vermelha · Estrela amarela · Gigante azul · Estrela branca/verde-aurora |
| Símbolo = **corpo** | Estrela · Planeta · Lua · Cometa |
| Número = **massa** | 0 … 9 |

- **Regra própria: órbita.** Uma Lua vizinha de um Planeta, ou um Planeta vizinho de uma Estrela, conta como ligada **mesmo sem atributo em comum**. A massa maior "puxa": na cascata, cartas leves caem na direção da carta mais pesada (gravidade lateral).
- **Cartas especiais:**
  - *Buraco negro* (ação): engole as 8 vizinhas e soma a massa delas.
  - *Supernova* (Vidro): ×3, mas destrói as vizinhas.
  - *Cometa* (melhoria): atravessa o tabuleiro em diagonal ao cair.
- **Consumíveis:** os Projetos (§2.5) viram **Constelações**, perfeitos neste tema.
- **Modificadores:** *Sistema solar* (Estrela + 3 Planetas na mesma forma: ×4); *Telescópio* (vê as 3 próximas cartas do baralho); *Eclipse* (Lua sobre Estrela na vertical: +50 fichas).
- **Outras ideias:** *Missão* (um objetivo sorteado por fase dá $); *Estação espacial* (casa fixa que vale ×2).

### 4.5 Profissões
| Atributo | Valores |
|---|---|
| Cor = **área** | Saúde (vermelho) · Educação (amarelo) · Campo/ambiente (verde) · Tecnologia (azul) |
| Símbolo = **ferramenta** | Mãos (manual) · Livro (estudo) · Engrenagem (máquina) · Coração (cuidado) |
| Número = **experiência** | 0 (estagiário) … 9 (mestre) |

- **Regra própria: força-tarefa.** Uma forma com as **4 áreas diferentes** ganha ×3 (é a ligação "tudo diferente" do §3). Assim, este é o baralho que premeia **misturar** em vez de repetir: joga ao contrário dos outros.
- **Promoção:** uma carta que pontua 3 vezes sobe +2 de experiência e ganha um selo.
- **Cartas especiais:** *Professora* (+1 experiência nas vizinhas); *Médico* (devolve à mão uma carta que sumiu); *Engenheira* (troca duas cartas vizinhas de lugar); *Agricultor* (Ouro: +$ no fim da fase).
- **Modificadores:** *Plantão* (+1 jogada); *Hora extra* (3 cartas na última jogada); *Sindicato* (toda carta Mestre dá +$1).

### 4.6 Referências a obras: cuidado legal primeiro
Personagens, nomes, logos e desenhos de quadrinhos, mangás, animes e filmes têm dono. Usar isso no jogo (mesmo como "homenagem") pode tirar o jogo do ar ou de lojas.

**O que é seguro: tropos e gêneros.** "Herói de capa", "rival que vira amigo", "arco de torneio", "robô gigante que se junta" e "garota mágica que se transforma" são ideias de gênero, que ninguém registra. As propostas abaixo usam só isso. Os exemplos de obras ficam fora do jogo e servem só para entender o tom.

### 4.7 Quadrinhos (tropos de super-herói e de gibi)
| Atributo | Valores |
|---|---|
| Cor = **papel** | Herói (azul) · Vilão (vermelho) · Anti-herói (verde) · Ajudante (amarelo) |
| Símbolo = **origem do poder** | Ciência · Magia · Tecnologia · Mutação |
| Número = **poder** | 0 … 9 |

- **Regra própria: confronto.** Um Herói e um Vilão vizinhos com o **mesmo número** fazem um "confronto": ×2, e o mais fraco do par seguinte sai do tabuleiro.
- **Visual:** a conta aparece em **balões de onomatopeia** (POW, ZAP, KABUM) que crescem com o valor. Isso casa com o item P0 de "conta animada" do PRD.
- **Cartas especiais:** *Identidade secreta* (carta virada que revela o número ao formar forma); *Equipe* (4 heróis numa forma: ×4); *Reviravolta* (troca Herói ↔ Vilão de uma carta).
- **Raras:** *Edição de colecionador* (Prisma). Um "número 1" vale ×2.

### 4.8 Mangá (tropos de leitura e demografia)
| Atributo | Valores |
|---|---|
| Cor = **demografia/gênero** | Ação (vermelho) · Romance (amarelo) · Mistério (azul) · Aventura (verde) |
| Símbolo = **papel na história** | Protagonista · Rival · Mentor · Mascote |
| Número = **nível de poder** | 0 … 9 |

- **Regra própria: leitura da direita para a esquerda.** A conta de cada forma corre **ao contrário**. Com isso, a posição dos **×** e dos **+** muda de valor (§1.2): o mesmo tabuleiro pontua diferente. Muda tudo com uma regra só.
- **Arco de treino:** um Protagonista que pontua ganha +1 de poder e não some. Chegando a 9, **transforma**: ganha edição Prisma.
- **Rival:** Protagonista e Rival vizinhos dão +1 Mult cada vez que se enfrentam (cresce ao longo da partida).
- **Visual:** quadros em preto e branco, com retícula; a cor só aparece nas cartas "coloridas" (raras), como numa página especial de abertura de capítulo.

### 4.9 Anime (tropos de gênero de animação)
| Atributo | Valores |
|---|---|
| Cor = **gênero** | Robô gigante (azul) · Garota mágica (amarelo) · Mundo paralelo (verde) · Esporte (vermelho) |
| Símbolo = **elemento** | Fogo · Água · Vento · Terra |
| Número = **energia** | 0 … 9 |

- **Regra própria (uma por gênero; a cor da carta decide):**
  - **Robô gigante:** *combinação*. Dois robôs vizinhos de cores iguais **se fundem** numa carta com a soma da energia (até 9) e liberam uma casa.
  - **Garota mágica:** *transformação*. Ao pontuar pela primeira vez, ganha edição Holo.
  - **Mundo paralelo:** *renascer*. Quando some, volta do descarte uma vez, com +3 de energia.
  - **Esporte:** *treino de equipe*. Cada forma seguida com Esporte soma +1 Mult (zera se falhar).
- **Elementos:** Fogo > Vento > Terra > Água > Fogo. A carta que "vence" a vizinha dá +5 fichas.
- **Visual:** linhas de velocidade na conta e um "golpe especial" com nome em tela cheia na cascata 3.

### 4.10 Filmes (gêneros de cinema)
| Atributo | Valores |
|---|---|
| Cor = **gênero** | Ação (vermelho) · Comédia (amarelo) · Terror (verde) · Ficção científica (azul) |
| Símbolo = **papel** | Protagonista · Vilão · Coadjuvante · Figurante |
| Número = **bilheteria** | 0 … 9 |

- **Regra própria: roteiro em 3 atos.** A fase tem começo, meio e fim (jogadas 1–2, 3–4, 5–6). Formas que fecham no **3º ato** valem ×2. Isso premeia guardar a melhor jogada para o fim, como um clímax.
- **Cartas especiais:** *Reviravolta* (troca duas cartas quaisquer de lugar); *Continuação* (copia a última forma pontuada com metade do valor); *Dublê* (substitui uma carta que sumiria); *Créditos* (no fim da fase, +$1 por carta no tabuleiro).
- **Terror:** a cor que **assusta**. Cartas de Terror podem virar a vizinha de cabeça para baixo (o número dela vira 9 − n).
- **Visual:** a conta aparece como um placar de bilheteria subindo; as fases são "sessões".

### 4.11 Como os temas conversam com o resto
| Sistema | Fauna | Flora | Espaço | Profissões | Quadrinhos | Mangá | Anime | Filmes |
|---|---|---|---|---|---|---|---|---|
| Arquétipo favorecido | Cascata | Posição | Símbolo | Contraste | Número | Ordem da conta | Cascata | Economia |
| Chefe mais difícil | Gravidade invertida | Gelo | Sem diagonal | Daltônico | Neblina | Giro | Eclipse | Pressa |
| Regra própria muda | o tabuleiro | o tempo | a gravidade | a pontuação | o par de cartas | a ordem | a carta | a fase |

---

## 5. Recomendação de ordem

1. **Decidir o tamanho da partida** (§2.1). Recomendo a opção B: 8 fases de 6 jogadas.
2. **Loja nova:** 1 compra, inflação, rerrolar e juros (§2.2). Só mexe em `run.js` e `rules.js`, mais um teste.
3. **Raridade + 20 modificadores em arquétipos** (§2.3).
4. **Edições** Brilho, Holo e Prisma (§2.4). Sombra fica depois, porque mexe nos espaços.
5. **2 chefes:** Gelo e Sem diagonal, os mais simples (§2.6).
6. **Primeiro baralho temático: Fauna.** É original, explica a cadeia alimentar sozinha e não tem risco legal.
7. Depois: Projetos, melhorias de tabuleiro (Pedra, Âncora), Flora, Espaço, Profissões, e os temas de gênero por último.

Cada mudança de pontuação sobe `ENGINE_VERSION` (ver [ARCHITECTURE.md](ARCHITECTURE.md)).

### Perguntas para decidir
1. ~~Partida de 5 ou de 8 fases?~~ 8 fases.
2. ~~Pular a compra dá bônus?~~ **Não.** Só os juros (05/12/2026).
3. ~~Baralhos temáticos livres ou bloqueados?~~ **Bloqueados**, comprados no Armazém com Tostões. Os Tostões que sobram no fim de cada partida vão para a conta do jogador.
4. ~~Temas de obras na v1?~~ **Não.** Quadrinhos, mangá, anime e filmes ficam para depois da v1.

---

## 6. Nomes próprios do VELHACO (aprovados em 05/12/2026)

Os termos de pôquer (fichas, Mult, blind, coringa) saem. Os novos vêm do **jogo da velha** e da ideia de **velhaco = trapaceiro**.

### 6.1 A conta: Bolas × Xis
No jogo da velha só existem duas marcas: **O** e **X**. E o X já é o sinal de multiplicar. Por isso:

| Antes | Novo nome | Ícone | Papel |
|---|---|---|---|
| Fichas | **Bolas** | O | Valor base que se soma |
| Mult | **Xis** | X | Multiplica as Bolas |
| Pontuação | **Pontos** | ★ | Bolas × Xis |

Na tela: `O 40 X 3 = 120`. Funciona em qualquer idioma (O e X são universais) e reforça a marca.

### 6.2 Outros termos
| Antes (referência) | Novo nome | Por quê |
|---|---|---|
| Coringas / modificadores | **Trapaças** | O velhaco trapaceia: cada Trapaça "quebra" uma regra a seu favor |
| Dinheiro ($) | **Tostões** | Moeda antiga, combina com "velhaco" |
| Rodada chefe | **A Velha** (cada uma com nome: Velha Neblina, Velha do Gelo…) | É a dona do tabuleiro; o chefe vira personagem |
| Perder a partida | **Deu velha!** | Expressão de empate no jogo da velha, já conhecida de todo brasileiro |
| Planetas / Projetos (formas com nível) | **Moldes** | Molde da forma (Linha, T, Quadrado, Z) que sobe de nível |
| Mão de pôquer | **Forma** | Já é o termo do jogo |
| Edições | **Acabamentos** (Base, Brilho, Holo, Prisma, Sombra) | Termo de gráfica e de carta colecionável |

### 6.3 As duas lojas
| Loja | Nome proposto | O que vende | Alternativas |
|---|---|---|---|
| Dentro da partida, entre fases | **Mascate** | 1 compra por visita: Trapaças, Moldes, melhorias de carta | Feirante, Camelô, Barraca |
| No menu, fora da partida | **Armazém** | Baralhos temáticos, pacotes de estilo (E01–E12), versos de carta. Com a venda na Steam, sem dinheiro real: compra com moeda ganha jogando ou destrava por conquista | Empório, Banca, Bazar |

O mascate é um vendedor ambulante que aparece no caminho e vai embora, o que combina com a loja de 1 compra. O armazém é o lugar fixo onde se guarda o estoque.

### 6.4 Os 3 atributos das cartas, iguais em todo baralho
Cada baralho temático renomeia os atributos (habitat, dieta, tamanho…), mas o jogador precisa reconhecer o papel de cada um **de relance**. Então os atributos têm um **nome fixo**, um **lugar fixo na carta** e um **sinal de ligação fixo**. O tema só muda o desenho.

| Atributo fixo | Na carta | Ligação | No baralho inicial | Na Fauna | Na Flora | No Espaço |
|---|---|---|---|---|---|---|
| **Família** | cor da moldura | **+** Laço de família: soma | Vermelho, Amarelo, Verde, Azul | habitat | bioma | tipo de estrela |
| **Tipo** | ícone no canto superior | **×** Laço de tipo: multiplica | ● ▲ ■ ◆ | dieta | raiz | corpo celeste |
| **Valor** | número grande | **=** Laço de valor: +10 | 0–9 | tamanho | altura | massa |
| **Regra do baralho** (a 4ª) | selo do baralho no verso | própria | — | cadeia alimentar | crescimento | órbita |

**Na tela, só os nomes fixos (decidido em 05/12/2026):** o jogo diz **Família**, **Tipo** e **Valor**, sem "(cor)" ao lado. Cada baralho tem uma ficha de apresentação que explica o que olhar na carta para achar as 3 características e como cada uma entra na conta: Família = soma (+), Tipo = multiplica (×), Valor = +10 (=). No baralho inicial: Família é a cor, Tipo é o símbolo (● ▲ ■ ◆), Valor é o número.

Regra de desenho: em qualquer estilo (E01–E12), a **cor da moldura**, o **ícone do canto** e o **número** ficam nas mesmas posições. Assim um baralho novo nunca exige reaprender a ler a carta.
