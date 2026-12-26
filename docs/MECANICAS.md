# Mecânicas do VELHACO: tudo o que pontua, e o que mexe com o quê

Abra este arquivo **antes de um buff, de um nerf ou de um baralho novo**. Ele diz onde está cada número, em que ponto da conta cada peça entra e o que já sabemos que se cruza. As regras para o jogador estão no PRD §6 a §10; aqui está o que o código faz. Conferido no código da versão **1.17.0** das regras (23/12/2026).

**Ao mudar uma mecânica:** mude o número, atualize a linha dela aqui, rode o robô (§7) antes e depois, e siga a lista da §8.

## 1. Ordem da conta

Pontos = **Bolas × Xis**, arredondado. O código é `scoreShape`, em `src/engine/score.js`. Uma peça só afeta o que vem depois dela.

| # | Etapa | Quem age aqui |
|---|---|---|
| 0 | Achar as formas (`findShapes`, em `board.js`) | Velha Reta (tira as diagonais), Desbotada (a cor não liga), Alinhamento |
| 0b | Sortear a quebra do Vidro, **uma vez por forma** | Vidro, Vidro+ |
| 1 | **Bolas:** Valor da 1ª carta; em cada carta seguinte, `+`, depois `×`, depois `=` | Soma dupla, Dobro de ×, Zero à esquerda, Bis, Cartas marcadas; bônus de `=` do baralho; Eclipse desliga o `×` |
| 2 | Alinhamento: no mínimo a soma dos Valores, +30 | Baralho Espaço |
| 2b | Cadeia alimentar: Valores das presas +30, uma vez por forma (vale no Contraste) | Baralho Fauna |
| 3 | Trapaças de posição, **na ordem da bandeja** | `×`: Prumo, Rei do meio, Gêmeos, Pé no chão. `+`: Esquadro. T$: Quatro cantos |
| 4 | T: multiplica pela carta encostada no meio | T turbo |
| 5 | Bônus da forma | Quadrado +20, Z +25, Linha de 4 +20 |
| 6 | **3 peças não fazem quase nada:** Efeito dominó, Cofrinho e Reprise (falta cascata) | 0% | Dependem da VEL-33 | ⏳ |
| 7 | **Bis** está muito acima das outras | +295% | Fica como está por enquanto (decidido em 23/12/2026): é Rara e trancada | Aceito |
| 8 | **Xis:** Famílias da forma + cascata + forma + Molde | Bônus de Mono do baralho |
| 11 | Reprise: pontos ×2 | Da 3ª rodada da cascata em diante |

**Consequências**
- A ordem só importa **dentro da etapa 3** e **dentro da etapa 9**. Bolas sempre fecham antes dos Xis.
- Esquadro (etapa 3) é multiplicado pelo que vier depois na bandeja. Brilho, Molde e bônus da forma (5 a 7) nunca são multiplicados em Bolas, nem pelo T.
- **Contraste** pula as etapas 1 a 6. Bolas = soma + 30, Xis = 4 + cascata. Só recebe as etapas 7, 9, 10 e 11.

## 2. Onde está cada número

| O quê | Arquivo |
|---|---|
| Metas, meta da última Velha, jogadas, trocas, mão, preços, juros, raridades, chance de acabamento, Moldes, Alinhamento, Cadeia alimentar | `src/content/rules.js` |
| Baralhos: cartas, Mono, bônus de `=`, meta | `src/content/decks.js` |
| Trapaças: grupo e raridade; preço extra dos acabamentos | `src/content/mods.js` |
| Ladeira e Feira sem fim | `src/content/ladeira.js` |
| Eventos, paradas do mapa, fase difícil | `src/content/events.js` |
| Armazém, fusão, recompensas | `src/content/economy.js` |
| **Efeito das Trapaças, bônus das formas, Contraste, acabamentos e Vidro** | dentro de `src/engine/score.js` (números escritos na conta) |
| Passivas: tamanho do efeito e conquista que abre | `src/content/passivas.js` |
| Chance de o Vidro quebrar, T$ da cascata, regra de cada Velha | `src/engine/run.js` |

## 3. As 25 Trapaças

**Força** = quanto a média de pontos do robô sobe com a Trapaça desde o começo, sozinha, sem loja: 300 partidas no Inicial, média 2.101 sem nada (Arlequim e Pé no chão: medidos na 1.18.0, média 2.227 sem nada). Abaixo de uns 10% é ruído. **–** = o robô não mede (é dinheiro ou troca de carta).

| Trapaça | id | Raridade | Força | Combina com | Não faz nada, ou perde força |
|---|---|---|---|---|---|
| Bis | `eco` | Rara | **+295%** | Dobro de ×, Zero | Eclipse; 1º × feito com 0 ou 1 |
| Arlequim | `arco` | Incomum | **+79%** (era +160% com +2) | Contraste (+3), Arco-íris (+4), Clã depois | Monocromo: no máximo +2 |
| Torre de vigia | `torre` | Rara | **+95%** | Qualquer forma no alto, T, Contraste | – |
| Rei do meio | `centro` | Incomum | +53% | Mapa 4×4: o meio vira 4 casas | Contraste |
| Fôlego | `mv` | Comum | +52% | Bolso fundo | Apressada: rende +2, não +4 |
| Impulso | `mult` | Incomum | +39% | Clã, Prisma e Vidro depois | – |
| Dobro de × | `sym` | Comum | +38% | Bis | Eclipse; Contraste |
| Soma dupla | `plus` | Comum | +36% | Monocromo | Família desbotada; Contraste |
| Clã fechado | `mono` | Rara | +35% | Monocromo (4 → 8) | Forma de 2 ou mais Famílias |
| Prumo | `vert` | Comum | +22% | **T em pé**, Z em pé | Quadrado; Contraste |
| Esquadro | `diag` | Comum | +15% | Rei do meio **depois** dele | **Reta** (não há diagonal); Contraste |
| Gêmeos | `trio` | Rara | +4% | Numerólogo, Cartas marcadas | Contraste; carta sem Valor |
| Zero à esquerda | `zero` | Incomum | +4% | Dobro de × (o 0 vale ×3) | Eclipse |
| Cartas marcadas | `igual` | Comum | +3% | Numerólogo (+20 por `=`), Gêmeos | – |
| T turbo | `tee` | Incomum | +2% | Molde do T | Só age no T (1 a cada 10 partidas) |
| Pé no chão | `chao` | Incomum | +29% | Qualquer forma que encoste embaixo, em pé ou deitada | Contraste |
| Efeito dominó | `casc` | Comum | 0% | – | A cascata quase não acontece |
| Cofrinho | `cofre` | Incomum | 0% | – | Idem |
| Reprise | `repete` | Rara | 0% | – | Idem: pede 3 rodadas |
| Mapa 4×4 | `big` | Rara | ~0% | Linha de 4, Rei do meio | Gelo e Pedra incomodam menos. Não se vende |
| Quatro cantos | `canto` | Comum | – | Mascate | Contraste |
| Bolso fundo | `bolso` | Comum | – | Fôlego | Apressada |
| Agiota | `agio` | Incomum | – | Guardar T$25 | Ladeira 2: juros pela metade |
| Troca de mãos | `reembolso` | Rara | – | Comprar caro e vender depois | Evento Troca: paga T$8 fixos |
| Reserva | `dc` | Incomum | – | Tabuleiro cheio | Ladra: cada troca custa T$1 |

**Acabamentos** (vêm com qualquer Trapaça, valem também no Contraste). Mediana de pontos do robô com um só, 250 partidas (sem nada, 1.588): Brilho 2.773, Holo +3 **3.899**, Prisma ×3 **5.436**. O Prisma multiplica o que está **antes** dele na bandeja: vai melhor por último.
**Moldes** (2 níveis): Linha **+90%**, Z +32%, Quadrado +18%, T +5%. O Molde da Linha vale também para o Alinhamento. O Contraste não tem Molde.

**Chance de aparecer** em uma visita ao Mascate (3 ofertas), para cada Trapaça:

| Raridade | Fases 1 a 3 | Fase 4 em diante |
|---|---|---|
| Comum (9) | 23% | 20% |
| Incomum (9) | 8% | 10% |
| Rara (7) | 2% | 4% |

Conta com as 25 liberadas. Só com as 16 iniciais: Comum 25% e 22%, Incomum 11% e 14%. Pelo menos um Prisma entre as 3 ofertas: 3% por visita.

## 4. Formas, cartas, Velhas e baralhos

**Formas**
- **T:** 3 em linha, deitada ou em pé, + 1 encostada no meio, de qualquer lado. As 4 precisam ter algo em comum. Com cartas válidas nos dois lados, conta a de maior Valor (empate: a de cima ou da esquerda). Não existe na diagonal nem em linha de 4.
- Uma carta pode estar em várias formas, e **tudo dela conta em cada uma**: Dourada paga de novo, o Vidro sorteia de novo.
- Uma cruz de 5 cartas vale **2 T**.
- O T pode render **menos** que a linha: encostar uma carta de outra Família troca Mono ×3 por ×1,5 ou ×2. Acontece com carta de Valor baixo (0 ou 1; até 3 com o Clã fechado). A prévia mostra.
- Prioridade: linha mais longa > T > Alinhamento > Linha de 3. O T perde para o Alinhamento quando vale menos. Quadrado, Z e Contraste somam por fora.

**Cartas**
- Pular, +2 e Coringa têm Família, mas não têm Tipo nem Valor. Contam 0 na soma e não entram no Contraste nem no Alinhamento.
- Limpar tira qualquer coisa, inclusive gelo e Pedra, e nada desce.
- Pedra e gelo não ligam e seguram quem está em cima.
- Quando o monte acaba, **as cartas usadas** (pontuaram, Limpar ou descarte) são embaralhadas e viram o monte. As melhoradas e as ganhas ficam; as da mão e da mesa não se repetem.

**Velhas**

| Velha | Enfraquece | Não atrapalha |
|---|---|---|
| Gelo | Quadrado, Z, T (faltam casas) | Limpar resolve |
| Reta | Esquadro, Contraste e Alinhamento na diagonal | Linhas retas, T |
| Eclipse | Dobro de ×, Zero, Bis | O Tipo ainda **fecha** formas; o T ainda multiplica |
| Apressada | Fôlego, Bolso fundo | – |
| Ladra | Reserva | Com T$0 a troca sai de graça |
| Desbotada | Soma dupla, formas por Família | Os **Xis de Família continuam** (Mono ×3) e o Contraste também |

**Baralhos**

| Baralho | Regra | O que muda nas outras peças |
|---|---|---|
| Monocromo | Mono vale ×4 | Contraste, Trio, Arco-íris e Complementar são impossíveis. Clã fica ótimo; Arlequim, fraco |
| Numerólogo | `=` vale +15, sem cartas de ação | Sem Limpar: tabuleiro cheio e sem trocas é derrota |
| Caos | Metas +15%, muitos Coringas e Limpar | Coringa não soma: muitas formas de poucas Bolas |
| Fauna, Espaço, Fé | 40 cartas fixas | Cada Valor existe 1 vez por Família: forma toda do mesmo Valor tem sempre Famílias diferentes |
| Espaço | Alinhamento | O T só toma o lugar dele se não valer menos |
| Fé | Vela acesa (`vela`, em `resolve`, de `run.js`): a carta de luz fica na casa na 1ª vez que pontua, com a marca `u`, e sai na 2ª. Metas +15% | Não entra na conta. Dá mais cascata: Efeito dominó, Cofrinho e Reprise ajudam mais. Ocupa casa: o tabuleiro enche antes. Limpar tira a vela apagada, que volta acesa ao monte |
| Fauna | Cadeia alimentar: carnívoro come o herbívoro menor encostado, na mesma forma | Prumo, Rei do meio e Gêmeos vêm depois e multiplicam o bônus. **No Contraste** rende mais (Xis 4), porque lá sempre há 3 dietas diferentes. Reta: a diagonal não conta. Eclipse e Desbotada não atrapalham |

**Passivas** (1.19.0; uma por partida, PRD decisão 37). Nenhuma entra na conta dos pontos. Vitórias do robô no Inicial, com loja, 600 partidas (sem passiva, 17,0%; margem de uns 4 pontos):

| Passiva | id | Vence | Cruza com |
|---|---|---|---|
| Troco miúdo | `troco` | 19,5% | Ladra: há T$ para as primeiras trocas. Vale no saldo que vai para o Banco |
| Carta na manga | `manga` | 17,3% (o robô quase não troca) | Desafios: todas as 8 fases têm Velha. Fase difícil do mapa também tem |
| Toco de giz | `toco` | 18,8% | Apressada: entra depois da metade, inteira |
| Boa conversa | `conversa` | 17,0% (o robô não rerrola) | – |
| Pechincha | `pechincha` | 19,3% | Vale no Molde. A venda devolve sobre o preço pago, já com desconto |

## 5. Problemas achados na revisão de 23/12/2026

Estado: ⏳ espera decisão do usuário.

| # | O que acontece | Prova | Recomendação | Estado |
|---|---|---|---|---|
| 6 | **3 peças não fazem quase nada:** Efeito dominó, Cofrinho e Reprise (falta cascata) | 0% | Dependem da VEL-33 | ⏳ |
| 7 | **Bis** está muito acima das outras | +295% | Fica como está por enquanto (decidido em 23/12/2026): é Rara e trancada | Aceito |

## 6. Já resolvido

- Pé no chão valia só para forma inteira na fileira de baixo e não fazia nada. Agora basta **tocar** (1.18.0; item 6).
- Arlequim caiu de +2 para +1 por Família: passava da Torre, que é Rara (1.18.0; item 7). Vitórias do robô com loja, 300 partidas, antes → depois: Inicial 17,7 → 16,7%; Monocromo 28,7 → 31,3%; Numerólogo 45,7 → 43,3%; Caos 7,3 → 5,3%. Tudo dentro da margem.
- Mão só de Limpar, mesa vazia e sem trocas travava a partida. Agora ganha 1 troca, e um aviso diz o que fazer (1.18.0; item 9).
- A folha de Regras não mostra mais o Contraste no Monocromo (item 10). Vale para todo baralho com menos de 3 Famílias.
- Carta melhorada no Ourives ou ganha no Tesouro sumia quando o monte acabava (1.18.0; item 8). O resto da VEL-30 não mudou.
- O Tesouro só dá carta de Família que o baralho tem (1.17.0; era o item 1).
- Gêmeos exige cartas numeradas: ações e Coringa não contam como "iguais" (1.17.0; item 2).
- **A Velha da fase 8 nunca é pulada** nas partidas com mapa (1.17.0; item 3). A meta dela é a maior entre a normal e *pontos da chegada + metade do degrau da fase 8* (`VELHA_FINAL` em `rules.js`). Sem mapa (1ª partida e Desafios) e na Feira sem fim, nada mudou. Medido com 200 partidas (Inicial / Monocromo / Numerólogo): sem subir a meta 25,5 / 33 / 58%; **com metade 19,5 / 28,5 / 51,5%**; com o degrau inteiro 15,5 / 20 / 36%.
- O Holo era bem mais forte que o Prisma (item 5). Agora: Holo +3 (5%, T$3) e Prisma ×3 (1%, T$8). Prisma ×2 dava 3.684, menos que o Holo; ×2,5 dava 4.197 (1.17.0).
- No Espaço, o T só toma o lugar do Alinhamento se não valer menos, já contando Trapaças e Moldes (1.17.0; item 4).
- T nas 4 direções; o T também olhava só a 1ª coisa em comum da linha (1.17.0, VEL-71).
- Cartas marcadas sem efeito no Numerólogo: agora é +5 a mais em qualquer baralho (1.17.0, VEL-72).
- Desbotada sorteando cor que o Monocromo não tem (1.16.0, VEL-124).
- Ordem das Trapaças escolhida pelo jogador (1.16.0, VEL-100).

## 7. Medir

```
node ferramentas/medir.js baralho=mono n=300     # partida inteira, com loja
node ferramentas/medir.js com=torre              # só a Torre, sem loja
node ferramentas/medir.js com=lv:Linha           # Molde, 2 níveis
node ferramentas/medir.js com=fin:holo           # acabamento
node ferramentas/medir.js passiva=troco n=600    # uma passiva; aceita boss=gelo e lad=8
```

- O robô joga a melhor carta do momento, sem planejar e quase sem trocar cartas. Serve para **comparar**, não para prever pessoas.
- Com 300 partidas, a margem da vitória é de uns 5 pontos.
- Antes do T novo → depois (500 partidas): Inicial 21,8% → 22,8%; Monocromo 38,0% → 38,4%; Numerólogo 52,2% → 52,4%; Caos 12,0% → 11,4%; Fauna 15,8% → 15,8%; Espaço 17,2% → 18,0%. **Nenhuma diferença fora da margem.**
- Na 1.19.0, 4.000 partidas por baralho (margem de 0,7 a 1,5 ponto): Caos 6,1%; Fauna 11,9%; Espaço 12,7%; Inicial 16,7%; Monocromo 28,4%; Numerólogo 38,9%. **Com a Cadeia alimentar (1.20.0): Fauna 14,5%** (1.500 partidas), em 9% das formas, cerca de 1 vez por partida. Só com o Valor da presa, sem o +30: 11,5%.
- **Com a Vela acesa (1.21.0): Fé 17,3%** (400 partidas); no mesmo dia, Inicial 16,0% e Fauna 14,0% (250). Margem de uns 4 pontos.

## 8. Listas de conferência

**Buff ou nerf**
1. Mudar o número (§2) e ler a linha da peça na §3 ou na §4.
2. `ENGINE_VERSION` sobe se a pontuação ou o sorteio mudam (e o teste em `velhas.test.js`). Partidas abertas acabam, com aviso e Tostões no Banco.
3. Texto nos 3 idiomas: `mod.*`, `fin.*`, `boss.*`, `rl.*`, `cp.d.*`, `rg.f.*`, `tut.*`.
4. Testes: `trapacas`, `casos-de-ouro`, `contraste`, `orbita`, `cadeia`, `velhas`.
5. Medir antes e depois; atualizar este arquivo e o PRD.

**Trapaça nova:** `mods.js` + efeito em `score.js` (com `age`, para a tampinha acender) ou `run.js`. Decidir se vale no Contraste e em que etapa da §1 entra.

**Baralho novo: responda antes de programar**
1. Quais Famílias ele tem? Com menos de 4, veja Contraste, Arlequim, Desbotada, Tesouro e Coringa.
2. Os Valores se repetem dentro da Família? Se não, Gêmeos e `=` mudam.
3. Tem Limpar? Sem ele, o tabuleiro cheio mata mais cedo.
4. A regra própria entra em qual etapa da §1? Ela soma, multiplica ou cria forma?
5. Se cria forma: quem ganha dela na prioridade (§4)? Tem Molde? Vale como Contraste ao mesmo tempo?
6. O que cada uma das 6 Velhas faz com ela?
7. Quais Trapaças ficam inúteis ou fortes demais? Use `poolOpts` ou aceite, mas escreva aqui.
8. Medir contra o Inicial e ajustar `tgt` em `decks.js`.
