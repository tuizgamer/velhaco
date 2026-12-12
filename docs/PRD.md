# PRD — VELHACO

> Roguelike de cartas sobre um tabuleiro de jogo da velha. Você combina cartas vizinhas (cor, símbolo, número) para formar linhas e formas, e pontua com fichas × multiplicador para bater metas cada vez maiores.

> **Regra de marca:** nomes de outros jogos aparecem neste documento só como referência de mecânica ou de visual. Eles nunca entram no nome do jogo, em textos dentro dele, no código público, em artes ou em peças de divulgação.

| Campo | Valor |
|---|---|
| Nome | **VELHACO** (provisório até checar registro de marca e domínio, ver §13) |
| Versão do doc | 0.4 — 06/12/2026 |
| Estado do jogo | v0.14: E0 a E4 entregues (menos o backlog do [E3.md](E3.md) e os prêmios em aberto do [E4.md](E4.md) §A). Próximo: E5. O protótipo original está em `prototype/` |
| Plataforma alvo | Web mobile primeiro (PWA), desktop em seguida |
| Idioma | pt-BR, en, es (v0.9) |

---

## 1. Visão

Um jogo de **partidas curtas (10–15 min)**, que se aprende em 2 minutos e se joga com uma mão no celular. Ele junta a leitura de tabuleiro do jogo da velha / match-3 com a montagem de combos de um roguelike de cartas. Distribuído por um link, roda offline, se atualiza sozinho e depois ganha rankings e duelos.

**Pilares**
1. **Um toque, uma decisão.** Carta → casa. Sem arrastar, sem menus fundos.
2. **A conta é visível.** A prévia mostra exatamente quanto cada forma vai valer (já existe e é o diferencial).
3. **Combos que surpreendem.** Cascata, modificadores e formas fazem o número explodir.
4. **Leve.** Carrega em menos de 1 s no 4G e pesa menos de 200 KB.

## 2. Público

- **Primário:** jogador casual de celular que gosta de puzzle (match-3, Sudoku, Paciência) e quer sessões curtas.
- **Secundário:** quem já joga roguelikes de cartas e procura algo rápido para a fila do banco.
- **Primeiro círculo de distribuição:** amigos, família e alunos (link no WhatsApp).

## 3. O que já existe (inventário do protótipo)

| Área | Funcionalidade |
|---|---|
| **Cartas** | 4 cores × 4 símbolos (● ▲ ■ ◆) × número 0–9. Ações: Pular, +2, Coringa (escolhe a cor), Limpar (remove uma carta do tabuleiro). Baralho de 72 cartas, embaralhado de novo quando acaba. |
| **Turno** | Até 2 cartas por jogada; Pular não conta. Mão de 5 (o +2 vai até 8). 6 jogadas e 3 descartes por fase. |
| **Ligações** | Vizinhas (inclusive na diagonal): **+** mesma cor soma o número · **×** mesmo símbolo multiplica · **=** mesmo número +10. Selos visuais entre as cartas e um "fantasma" mostrando a ligação antes de jogar. |
| **Formas** | Linha 3–5 (4 cartas +20, 5 cartas +50), T (o topo multiplica), Quadrado 2×2 (+20, +1 Mult), Z (+25, +1 Mult). |
| **Mult de cor** | Mono ×3 · Complementar ×2 · Análogo ×1,5 · Trio ×2 · Arco-íris ×4 · +1 por nível de cascata. |
| **Física** | As formas somem no fim da jogada, as cartas caem (gravidade) e a cascata é recalculada. |
| **Progressão** | 8 fases com metas acumuladas (90 / 270 / 580 / 1080 / 1800 / 2900 / 4500 / 6700). Recompensa de $5 + jogadas que sobraram. |
| **Loja** | Oferece 3 dos 9 modificadores permanentes (Prumo, Esquadro, Dobro de ×, Soma dupla, Impulso, T turbo, Fôlego, Reserva, Mapa 4×4). |
| **Onboarding** | Tutorial guiado de 18 passos com cartas fixas e dicas piscando. |
| **Polimento** | Visual pixel art (paleta de 16 cores), sons sintetizados (WebAudio), animações em steps, layout responsivo com safe-area. |

### Débitos técnicos encontrados
| # | Problema | Impacto |
|---|---|---|
| D1 ✅ v0.4 | `Math.random` sem semente | Impede desafio diário, replay, ranking verificável e duelo justo. **Bloqueia rankings e PvP.** |
| D2 ✅ v0.4 | Nada é salvo (sem `localStorage`) | Recarregar a página perde a partida, o som e o tutorial feito. |
| D3 ✅ v0.5 | Fonte vem do Google Fonts | Não funciona offline; terceiro coleta o IP do jogador. |
| D4 ✅ v0.4 | Lógica, UI e conteúdo misturados num só `<script>` | Difícil testar e balancear; não dá para rodar a regra no servidor. |
| D5 ✅ v0.5 | Cor é a única pista de "cor" | Daltônicos não distinguem Vermelho/Verde (que justamente são complementares). |
| D6 ✅ v0.4 | Fim de jogo com tabuleiro cheio ignora descartes que poderiam trazer um Limpar | Derrota possivelmente injusta. |
| D7 ✅ v0.4 | O nome antigo e o `<title>` do HTML usam a marca de outro jogo | Risco legal/de loja ao distribuir. **Trocar por VELHACO no arquivo, no título e no tutorial antes de mandar o link para qualquer pessoa.** |

## 4. Objetivos e métricas

| Objetivo | Métrica | Meta v1.0 |
|---|---|---|
| Aprender rápido | % que termina o tutorial | ≥ 70 % |
| Partida divertida | % que começa uma 2ª partida no mesmo dia | ≥ 40 % |
| Voltar | Retenção D1 / D7 | 30 % / 12 % |
| Dificuldade justa | % de vitórias nas 8 fases | 10–25 % |
| Leve | Peso transferido no 1º acesso / LCP mobile | < 200 KB / < 1,5 s |

Telemetria mínima e anônima (início/fim de partida, fase alcançada, pontos, modificadores comprados). Sem dados pessoais. Pode ser o Cloudflare Web Analytics (grátis) para visitas e uma tabela `event` no SpacetimeDB para os eventos de jogo.

## 5. Escopo da v1.0 (lançamento público)

**Dentro**
- R1 — Nome e identidade próprios (D7).
- R2 — RNG com semente; toda partida tem uma `seed` exibível/compartilhável (D1).
- R3 — Salvar e continuar a partida, preferências e tutorial concluído (D2).
- R4 — PWA instalável, offline, atualização automática com aviso "nova versão — tocar para atualizar" (D3).
- R5 — Modo daltônico: padrão/letra por cor + paleta alternativa (D5).
- R6 — Corrigir a regra de fim de jogo (D6).
- R7 — Desafio diário (mesma seed para todos) + compartilhar resultado em texto/emoji no WhatsApp.
- R8 — Coleção de modificadores expandida para cerca de 20, com raridade.
- R9 — Tela de estatísticas locais (melhor pontuação, vitórias, maior forma, maior cascata).

**Fora (vem depois):** contas, amigos, ranking online, PvP casual (E5); versão Steam/desktop (backlog, E6). Ver §14.

## 6. Arquitetura e distribuição (leve e fácil de atualizar)

### 6.1 Princípio
Continuar **sem framework**. O jogo cabe em JS puro; React/Phaser só somariam peso. A única ferramenta nova é um bundler sem configuração (**Vite**), para separar os arquivos e gerar o build minificado.

### 6.2 Estrutura (implementada na v0.4)
Ver [ARCHITECTURE.md](ARCHITECTURE.md). Resumo: `src/engine/` (regras puras), `src/content/` (dados para balancear), `src/main.js` + `src/ui/` (tela), `server/` (módulo SpacetimeDB que importa o mesmo engine), `tests/`.

**Regra de ouro:** a partida é `estado = apply(seed, ações)`. Isso dá de graça salvar/continuar, replays, desafio diário, ranking à prova de trapaça (o servidor refaz a partida) e PvP (os dois lados aplicam as mesmas ações).

### 6.3 Distribuição
| Etapa | Como | Custo |
|---|---|---|
| Hospedagem | **Cloudflare Pages**: `git push` → build → no ar em cerca de 1 min. O plano grátis dá 500 builds/mês, SSL automático e até 100 domínios por projeto | R$ 0 |
| Endereço grátis | `velhaco.pages.dev` (subdomínio incluso; basta o nome estar livre) | R$ 0 |
| Domínio próprio | **Cloudflare não dá domínio grátis.** Ele vende a preço de custo, sem margem e com privacidade WHOIS inclusa: um `.com` sai por cerca de US$ 10/ano. O `.com.br` se registra no **registro.br** (cerca de R$ 40/ano), apontando os nameservers para a Cloudflare. A Cloudflare não vende `.br`; confirme na hora de comprar | ~US$ 10 ou ~R$ 40 por ano |
| Atualização | Service worker (vite-plugin-pwa) baixa a versão nova em segundo plano e mostra um aviso | — |
| Versões | SemVer + `CHANGELOG.md`; a versão aparece no menu; o save leva `schemaVersion` com migração | — |
| Prévia para testers | Cada branch/PR ganha uma URL de preview (Cloudflare faz isso automaticamente) | R$ 0 |
| Compartilhar | Link + QR code; "Adicionar à tela inicial" | — |
| Vitrines (opcional) | Capacitor → Play Store / App Store; Steam se o jogo der certo | US$ 25 / US$ 99 por ano; Steam US$ 100 por jogo |

### 6.4 Backend (só quando houver ranking/PvP): **SpacetimeDB**

O SpacetimeDB junta banco, lógica de servidor e tempo real num só lugar. Você escreve um **módulo** (em TypeScript, Rust ou C#) com tabelas e **reducers**: funções chamadas pela rede que leem e gravam tabelas. Os clientes **assinam** as tabelas e recebem as mudanças ao vivo.

**Por que serve muito bem para este jogo**
| Necessidade | Como o SpacetimeDB resolve |
|---|---|
| Ranking à prova de trapaça | O módulo em TypeScript importa o mesmo `engine/` do jogo. O reducer `enviarPartida(seed, ações)` recalcula os pontos dentro do servidor. Não precisa de serviço separado |
| PvP em tempo real | O estado da partida fica numa tabela; cada jogada é um reducer que valida a ação; os dois jogadores assinam e veem a mudança na hora. Não tem WebSocket para montar à mão |
| Identidade | Toda conexão já ganha uma *Identity* + token (login anônimo de graça). Google/Discord entram depois via OpenID Connect (Clerk, Auth0 ou Better Auth) |
| Desafio diário / temporadas | *Scheduled tables* rodam um reducer em horário marcado: gerar a seed do dia à meia-noite, fechar a temporada |
| Cliente web | SDK TypeScript para navegador; `spacetime generate` cria os tipos das tabelas e dos reducers |

**Plano grátis (Maincloud Free)**
- 2.500 TeV/mês de crédito: cerca de 3 milhões de chamadas de função, 12,5 GB de tráfego e 1 GB de armazenamento.
- Conta: uma partida enviada ao ranking = 1 chamada e cerca de 2 KB de replay. Isso dá centenas de milhares de partidas antes de encostar em 1 GB. Uma partida PvP de 8 jogadas por lado ≈ 20 chamadas.
- **O banco pausa após 1 semana sem uso** e volta sozinho em menos de 1 s na próxima conexão. Para um jogo pequeno é aceitável.
- O plano Pro custa US$ 25/mês, se um dia crescer.

**Cuidados**
- A cobrança mudou bastante em dez/2025. Conferir a [página de preços](https://spacetimedb.com/pricing) antes de lançar.
- Os módulos em TypeScript são mais novos que os em Rust; algumas fontes ainda os marcam como beta. Ter um teste que roda o `engine/` dentro do módulo.
- O ecossistema é menor que o do Postgres: consultas analíticas pesadas são mais limitadas. Para telemetria, usar outra coisa simples (por exemplo, Cloudflare Web Analytics, grátis).
- Login com Google exige um provedor OIDC à parte. No Supabase isso já vem pronto.
- Dependência de fornecedor: o servidor é *source-available* e pode rodar em máquina própria se a nuvem deles mudar de preço.

**Comparação rápida**
| | SpacetimeDB | Supabase |
|---|---|---|
| Regra de jogo no servidor | No próprio banco (reducer) | Edge Function separada |
| Tempo real para PvP | Nativo, sincroniza estado | Realtime (broadcast/presence), mais montagem |
| Login social pronto | Precisa de provedor OIDC | Sim |
| SQL / relatórios | Básico | Postgres completo |
| Pausa no plano grátis | 1 semana sem uso | 1 semana sem uso |

**Decisão: usar o SpacetimeDB.** O ponto que decide é o PvP com servidor autoritativo, que sai quase de graça. O preço é montar o login social à parte (só necessário na Fase 2) e fazer a telemetria fora dele.

## 7. Rankings (Fase 2)

1. **Identidade:** conta criada com apelido anônimo (identidade do SpacetimeDB); entrar com Google/e-mail é opcional, só para não perder a conta ao trocar de aparelho. Nada de nome real, idade ou foto (LGPD, §14).
2. **Amigos:** adicionar por **código de amigo** (ex.: `VELHA-7K3Q`), com pedido aceito pelos dois lados; desfazer a qualquer hora. Sem busca por nome, sem lista pública.
3. **Tabelas:** Diário (seed do dia), Semanal, Geral (melhor partida) e **Amigos** (só você e quem você adicionou).
4. **Anti-trapaça:** o cliente envia `{seed, ações, versãoDoEngine}` e não a pontuação. O reducer do SpacetimeDB roda o mesmo `engine/` e calcula os pontos. Pontuação forjada fica impossível sem jogar de verdade.
5. **Versão do engine:** ao mudar o balanceamento, abre-se uma "temporada" nova e o ranking antigo vira histórico.

Esquema mínimo (tabelas do módulo):
```
player { identity (pk), nick, friend_code (unique), is_admin, created_at }
friend { a: identity, b: identity, status (pedido|aceito), created_at }
run    { id (pk, auto), player: identity, seed, mode, engine_ver,
         actions (json), score, created_at }   -- só existe se o reducer validou
daily  { date (pk), seed }                     -- preenchida por scheduled reducer
```

## 8. Multiplayer PvP (Fase 3)

Em ordem crescente de complexidade, cada etapa entregável sozinha:

| Etapa | Modo | Como funciona | Infra |
|---|---|---|---|
| 3a | **Duelo de seed (assíncrono)** | Eu jogo a seed X e mando o link; você joga a mesma seed; vence a maior pontuação | Só o ranking da Fase 2 |
| 3b | **Corrida ao vivo** | Os dois jogam a mesma seed ao mesmo tempo e veem a barra de pontos do outro | Tabela `race` assinada pelos dois |
| 3c | **Tabuleiro compartilhado (por turnos)** | Um único tabuleiro 4×4, cada um com sua mão, jogando alternadamente; as formas pontuam para quem as fecha. É o "jogo da velha" de verdade | Tabela `match` + reducer `jogar` que valida cada ação com o `engine/` |
| 3d | **Cartas de ataque** (opcional) | Ações que afetam o oponente: Congelar casa, Roubar carta, Trocar cor | Extensão da 3c |

Matchmaking: começar com **sala por código** (como o Gartic). Fila automática só se houver volume.

## 9. O que deixa um jogo assim divertido (pesquisa)

Lições tiradas de entrevistas de desenvolvedores, palestras da GDC e análises de design de jogos do gênero, e o que cada uma pede de nós. Os nomes dos jogos são só referência de mecânica (ver a regra de marca no topo).

| # | Lição | De onde vem | O que fazer no VELHACO |
|---|---|---|---|
| L1 | **A pontuação é um espetáculo.** O jogo de pôquer roguelike de referência empilha vários canais de feedback em cada ponto: números contando com "tic", sequência de sons que acelera, cartas batendo com tremor de tela. Sem isso, seria uma calculadora | Análises de design e crítica (A.V. Club, blakecrosley.com) | **Animar a conta passo a passo.** O código já calcula cada passo (`+5 ×3 +10…`); basta mostrar um de cada vez sobre a carta, com o tom subindo a cada passo, tremor proporcional aos pontos e um "slam" quando o Mult aplica. **Maior ganho de diversão por linha de código** |
| L2 | **Entrada familiar, profundidade nova.** Os jogadores já sabiam o que é um Flush; o pôquer era só a porta de entrada | Entrevistas com o criador (Game Developer) | O "3 em linha" do jogo da velha é universal. Usar isso no nome, no ícone e no tutorial: "você já sabe jogar" |
| L3 | **Sensação de paciência, sem combate.** Sem HP e sem dano: "é quase paciência" | Entrevistas com o criador (GamesRadar) | Manter: é o que nos separa do concorrente *Tic Tactic*, que tem combate. Sessão curta e calma, com explosões de número |
| L4 | **Sinalizar a profundidade cedo.** Uma carta simples do começo revela que "a ordem importa" e gera um "eureka" | Criador, sobre sinalização (Game Developer) | A 1ª loja sempre oferece um modificador que ensina uma interação nova (ex.: "o centro vale ×2" ensina posição) |
| L5 | **Peças fracas sozinhas, fortes juntas.** No caça-níquel roguelike de referência, flores são fracas, mas o sol as multiplica; o jogador escolhe uma sinergia e investe nela | Aula de design de Cornell; guias da comunidade | Organizar os modificadores em **arquétipos**: Cor (+), Símbolo (×), Número (=), Posição, Cascata. Cada um com 3–4 peças que se multiplicam entre si |
| L6 | **Nunca parecer injusto.** O desenvolvedor do caça-níquel roguelike desenhou tudo para o jogador nunca achar que um resultado foi injusto | Blog do desenvolvedor (TrampolineTales) | A prévia de pontos já existe (bom). Falta: corrigir D6, explicar a derrota ("faltaram 40 pontos; uma Linha de 4 resolvia") e garantir que a mão inicial tenha pelo menos uma ligação |
| L7 | **Balancear com dados.** O roguelike de cartas de referência balanceou por métricas desde cedo | Palestra GDC 2019 "Metrics Driven Design and Balance" | Telemetria anônima + bot que simula mil partidas. Meta: vencer 10–25 % |
| L8 | **Os jogadores querem coisa nova.** Na sequência do mesmo jogo, a ideia de reduzir o conjunto de cartas foi rejeitada: "precisamos de coisas novas!" | Entrevista (PC Gamer) | Conteúdo em JSON e atualizações frequentes e pequenas (5 modificadores novos por mês) |
| L9 | **Testar jogando de verdade.** O criador só percebeu que o jogo era divertido ao jogá-lo como jogador, uma semana antes do lançamento; o design veio de tentativa e erro | Entrevistas com o criador | Toda semana: 3 pessoas novas jogam sem explicação; anotar onde travam |

### Itens de diversão que entram no backlog (E0, abaixo)
1. Conta animada passo a passo com som subindo e tremor (L1). **P0**
2. Número final "contando" até o total, com tamanho e cor que crescem conforme o valor. **P0**
3. Partículas pixel (4–8 quadradinhos) quando uma forma some; cartas caindo com quique de 1 frame. **P1**
4. "Quase lá": quando faltam menos de 10 % da meta, a barra pisca e a música acelera. **P1**
5. Explicação da derrota com sugestão (L6). **P1**
6. Arquétipos de modificadores (L5) + 1ª loja didática (L4). **P1**

## 10. Backlog

Prioridade: **P0** = necessário para a v1.0 · **P1** = alto valor · **P2** = bom ter · **P3** = ideia para explorar.

### E0 — Diversão e game feel (vem da pesquisa da §9)
| P | Item |
|---|---|
| P0 | ✅ v0.6 · Conta animada passo a passo, com o tom subindo a cada passo e tremor proporcional aos pontos |
| P0 | ✅ v0.6 · Total contando até o valor final, crescendo em tamanho e cor |
| P1 | ✅ v0.6 · Partículas pixel ao limpar uma forma; quique na queda das cartas |
| P1 | ✅ v0.6 · Tensão de "quase lá" perto da meta |
| P1 | ✅ v0.6 · Tela de derrota que explica o que faltou |
| P1 | ✅ v0.6 · Modificadores em arquétipos + 1ª loja didática |
| P2 | ✅ v0.6 · Música chiptune dinâmica que acelera com a cascata |

### E1 — Fundação técnica
| P | Item |
|---|---|
| P0 | ✅ v0.4 · Separar engine/UI/conteúdo (D4) + testes de pontuação |
| P0 | ✅ v0.4 · RNG com semente; partida = seed + ações (D1) |
| P0 | ✅ v0.4 · Salvar/continuar em localStorage com `schemaVersion` (D2) |
| P0 | ✅ v0.8 · PWA: manifest, service worker, fonte local, aviso de atualização (D3) |
| P0 | ✅ v0.8 · Deploy automático (Cloudflare Pages, velhaco.pages.dev) |
| P1 | ⏭ Telemetria anônima mínima: adiada para o E5, junto com o SpacetimeDB (decisão de 2026-12-06) |
| P2 | ✅ v0.9 · i18n (en, es) com seletor no menu |

### E2 — Acessibilidade e UX
| P | Item |
|---|---|
| P0 | ✅ v0.5 · Modo daltônico (D5) |
| P0 | ✅ v0.4 · Corrigir fim de jogo com descartes (D6) |
| P1 | ✅ v0.7 · Desfazer a última carta antes de encerrar a jogada |
| P1 | ✅ v0.7 · Velocidade de animação (1×/2×/pular) |
| P1 | ✅ v0.7 · Vibração (haptics) ao pontuar, onde houver suporte |
| P2 | ✅ v0.7 · Navegação por teclado e leitor de tela no tabuleiro |
| P2 | ✅ v0.6 · Toggle de música de fundo chiptune (gerada por WebAudio, 0 KB de assets) |

### E3 — Profundidade de jogo (inspirado em outros jogos)

Estudo detalhado de loja, raridade, edições, chefes e baralhos temáticos: [MECANICAS.md](MECANICAS.md). Decisões e especificação do que falta: [E3.md](E3.md).

| Inspiração | O que eles fazem | Ideia para nós | P |
|---|---|---|---|
| **Balatro** | Jokers com sinergias, "blinds" com chefes que mudam regras | ✅ v0.10 · **Chefes** como Desafios da Velha escolhidos no menu (6 Velhas; ver [E3.md](E3.md)) | P1 |
| **Balatro** | Cartas Tarô/Planeta que melhoram mãos | ✅ v0.10 · **Melhorar formas** (Moldes): o nível da Linha/T/Z sobe e cada nível soma fichas e Mult | P1 |
| **Balatro** | Edições (foil, holo, polychrome) | ✅ v0.10 · **Cartas especiais**: Dourada (+$ ao pontuar), Vidro (×2, quebra 1 em 4 vezes), Pedra (bloqueia e não cai) | P1 |
| **Slay the Spire** | Mapa com caminhos e escolhas | ✅ v0.11 · **Caminho da Feira**: paradas entre as fases (Mascate, Evento, Banco da praça, Tesouro) e fases difíceis. O mapa completo com caminhos ficou no backlog | P2 |
| **Slay the Spire** | Montar e enxugar o baralho | ✅ v0.11 · **Coleção**: 6 espaços de especiais por baralho (mesa de montagem, T$1 por troca) e o Armazém com 4 vendedores (Baralheiro, Ourives, Tipógrafo, Brechó) | P1 |
| **Luck be a Landlord** | Itens que interagem pela posição | ✅ v0.10 · Modificadores **posicionais** (Cantos, Chão, Torre): "o centro vale ×2", "os cantos dão $1" | P1 |
| **Triple Triad (FFVIII)** | Cartas com números nas bordas viram as vizinhas | **Modo Captura** para PvP: a carta maior captura a vizinha | P3 |
| **UNO** | Ações que interferem no outro | Base das **cartas de ataque** no PvP (3d) | P3 |
| **SET** | Atributos combinatórios | ✅ v0.11 · Forma **Contraste**: 3 cartas numeradas em linha com Família, Tipo e Valor todos diferentes (sem Coringa), com sinal de "dá para completar" | P2 |
| **Tetris / Puyo** | Cascata, formas, "lixo" para o oponente | Formas L, I e S; no PvP, cascatas mandam cartas de Pedra para o outro | P2 |
| **Dicey Dungeons / Slice & Dice** | Personagens com regras próprias | ✅ v0.11 · **Baralhos iniciais**: Inicial, Monocromo, Numerólogo e Caos, cada um com visual próprio. Caos libera após vencer 3 Velhas; os outros se compram no Baralheiro. Sem personagens | P1 |
| **Marvel Snap** | Partidas de 3 min, ranking por temporada | Temporadas curtas de ranking; modo **Blitz** de 3 fases | P2 |
| **Wordle** | Um desafio diário igual para todos + compartilhar | **Desafio diário** com grade de emojis para o WhatsApp | P0 |
| **Paciência / Mahjong** | Partida relaxante sem perder | **Modo Zen** sem meta, só pontuação | P2 |

### E4 — Meta-progressão e retenção

Especificação completa: [E4.md](E4.md). Entrega em 3 PRs: Caderno (Números + Compêndio) → Ladeira + Feira sem fim → Conquistas + desbloqueio de Trapaças.

| P | Item |
|---|---|
| P1 | ✅ v0.14 · Desbloqueios: 16 das 25 Trapaças começam liberadas, as outras 9 abrem por marcos; chave de admin `MODS_LOCK` libera todas |
| P1 | ✅ v0.14 · Conquistas: 20 na 1ª leva; selo + T$ uma única vez, e um verso exclusivo nas difíceis |
| P1 | ✅ v0.13 · **Ladeira** 1–8 após a 1ª vitória, por baralho, com degraus cumulativos |
| P2 | ✅ v0.13 · **Feira sem fim**: modo separado no menu, metas ×1,5 por fase após a 8, sem Tostões |
| P2 | ✅ v0.12 · **Caderno** no menu: Números (estatísticas locais, fecha o R9), Conquistas e Compêndio (o que ainda não foi visto aparece como "?") |

### E5 — Social, ranking e PvP
| P | Item |
|---|---|
| P1 | Criação de conta: apelido anônimo + código de amigo; login Google/e-mail opcional; apagar conta e dados em 1 toque (LGPD) |
| P1 | Amigos: adicionar por código, aceitar/recusar, desfazer |
| P1 | Rankings diário/geral e **entre amigos**, com validação por replay |
| P1 | Papel de admin no servidor (libera o menu DEV na build de teste) |
| P1 | Duelo de seed por link (3a) |
| P2 | Ver o replay de qualquer partida do ranking |
| P2 | Corrida ao vivo (3b) |
| P3 | Tabuleiro compartilhado por turnos (3c) + cartas de ataque (3d) |

### E6 — Distribuição
| P | Item |
|---|---|
| P0 | ✅ v0.8 · Nome, logo e ícone próprios (D7): logo A, favicons, ícones e manifest do PWA |
| P0 | Menu "baú e caderno" com a arte nova (computador), ver [MENU.md](MENU.md). Celular depois |
| P1 | ✅ v0.8 · Site no Cloudflare Pages (velhaco.pages.dev), jogo grátis no navegador. **Falta o domínio próprio** (compra do usuário) |
| P2 | Pacote Android (Capacitor ou TWA) na Play Store |
| P3 | iOS (Capacitor) |
| P3 | Versão desktop para a Steam (Tauri), conquistas e salvamento na nuvem |

## 11. Roadmap

| Fase | Entrega | Conteúdo |
|---|---|---|
| **0 — Fundação** | v0.4 | E1 P0 + D6 + daltônico. Para quem joga, nada muda; tudo fica pronto para crescer |
| **1 — Lançamento** | v1.0 | Nome novo, PWA, desafio diário, 20 modificadores, chefes, estatísticas. Link para amigos |
| **2 — Ranking** | v1.x | SpacetimeDB, contas anônimas, rankings validados, duelo por link |
| **3 — PvP** | v2.0 | Corrida ao vivo e depois tabuleiro compartilhado |

## 12. Riscos

| Risco | Mitigação |
|---|---|
| Nome ou visual confundidos com outro jogo | Nome VELHACO + paleta, logo e cartas próprios. Revisar toda peça de divulgação com a regra de marca do topo |
| Concorrente direto: *Tic Tactic* (2025, roguelike de cartas em tabuleiro de jogo da velha, com combate) | Diferenciar: sem combate e sem HP, pontuação crescente, ligações por cor/símbolo/número, gravidade e cascata. Evitar nomes com "Tic Tac" |
| Trapaça no ranking | Validação por replay no servidor (seção 7) |
| Balanceamento quebrado por modificadores | Conteúdo em JSON + script que simula mil partidas com bot guloso e mede a taxa de vitória |
| Atualização quebra o save | `schemaVersion` + migração + teste com saves antigos |
| PvP caro de manter | Lançar o PvP assíncrono primeiro; o tempo real só se houver demanda medida |

## 13. Nome

**Recomendado: VELHACO.**
- *Velhaco* quer dizer malandro, trapaceiro: é a tradução natural de "rogue" (de roguelike) e ainda carrega "velha", do jogo da velha.
- É curto, fácil de falar no WhatsApp e cabe num ícone pixel ("V" com um X e um O).
- Combina com o tom: cartas, malandragem, combos "roubados".
- Uma busca rápida não achou jogo de cartas com esse nome (falta checar o INPI e as lojas).

**Alternativas**
| Nome | Ideia | Observação |
|---|---|---|
| Trinca Velha | Trinca (3 iguais) + jogo da velha | Claro, mas "Trinca" é palavra comum em apps de baralho |
| Cartavelha | Carta + velha | Descritivo, menos memorável |
| Velharia | Velha + "-ria" | Soa como "coisa velha", o que é arriscado |
| Hashi | Do "#" do tabuleiro | Bom para fora do Brasil; neutro demais aqui |

**Evitar:** qualquer nome com "Tic Tac" (existe o *Tic Tactic*, de 2025, no mesmo nicho) ou derivado de nomes de outros jogos.

**Antes de fixar o nome (30 min):**
1. Buscar no INPI (busca.inpi.gov.br), classe 9/41.
2. Buscar na Play Store, App Store, Steam e itch.io.
3. Ver se `velhaco.pages.dev`, `velhaco.com.br` e o @ no Instagram/TikTok estão livres.

## 14. Decisões (05/12/2026)

| Pergunta | Decisão | O que isso pede |
|---|---|---|
| Nome | **VELHACO confirmado** (ainda falta a checagem do §13 antes de registrar) | Fazer a busca no INPI e nas lojas antes da página na Steam |
| Monetização | **Jogo no nosso site (Cloudflare Pages), sem itch.io.** Steam só se der certo (backlog) | Hospedagem grátis no Cloudflare; domínio próprio (~R$ 40/ano para .com.br). Venda fica para a versão Steam (desktop com Tauri) |
| Público | **13 anos ou mais**, inclusive alunos. **Seguir a LGPD** | Art. 14 (adolescentes), no melhor interesse do jogador: só apelido anônimo, código de amigo e partidas; sem e-mail obrigatório, idade, foto ou localização; filtro de apelido; **nenhum chat** (só emojis prontos no PvP); sem anúncios nem rastreadores de terceiros; política de privacidade em linguagem simples; botão "apagar minha conta" que remove tudo; dados no servidor só enquanto a conta existir |
| PvP | **Só casual entre amigos** | Sala por código, sem matchmaking. Ranking só entre amigos e de partidas solo validadas |
| Contas e amigos | **Sim** (E5) | Criação de conta anônima, código de amigo, ranking entre amigos (§7) |
| Nomes | **Aprovados** (MECANICAS §6) | Bolas × Xis, Trapaças, Tostões, Mascate/Armazém, Família/Tipo/Valor, "Deu velha!" |
| Menu DEV | **Nunca no jogo de produção** | Aparece no `pnpm dev` e na build de teste (`pnpm build:test`). Na de teste, quando houver contas, só para admin (papel no servidor, nunca senha no código). A build de produção nem inclui o código |
| Tamanho da partida | **8 fases de 6 jogadas** (para os próximos testes) | Implementado na v0.5 |
| Prêmio das Velhas (06/12) | 1ª vitória contra cada Velha dá **1 carta especial à escolha entre 3** | Precisa da coleção (linha "Baralho") |
| Mapa da partida (06/12) | **"Caminho da Feira"**: as 8 fases + paradas entre elas (Mascate, Evento, Banco da praça, Tesouro) e fases difíceis que pagam mais. **A fase 8 é sempre uma Velha.** O mapa completo fica no backlog | 1ª partida linear; mapa da 2ª em diante; gerado pela seed, escolha = ação `go` |
| Baralho e coleção (06/12) | **Híbrido**: baralhos permanentes com **6 espaços** para especiais da coleção (máx. 2 iguais); cartas comuns continuam sorteadas. Duplicatas: **Brechó + fusão** (3 → 1 melhor). Trocar espaço custa **T$1** | Números da economia num arquivo único, ajustáveis pelo servidor (SpacetimeDB) no E5. Ranking e desafio diário sem os espaços. Sem pacotes surpresa pagos |
| Ordem do PvP (06/12) | **1) duelo de seed → 2) corrida ao vivo** (no máx. 2 ataques recebidos por fase) **→ 3) tabuleiro compartilhado**, só se houver interesse | O 1 sai junto com as contas (E5) |
| Contraste (06/12) | Forma **de todos os baralhos**: 3 cartas numeradas em linha com Família, Tipo e Valor todos diferentes (**Coringa e ações não entram**). Bolas = soma dos Valores + 30; Xis 4 | Antes: ≠ apagado na casa que completa, acende ao selecionar a carta certa, selo ≠ entre vizinhas. Ao completar: contorno das 4 cores, "CONTRASTE!", som próprio. Balão na 1ª vez |
| Armazém (06/12) | **4 vendedores**: Baralheiro (baralhos + mesa de montagem), Ourives (especiais, vitrine diária, fusão), Tipógrafo (versos e estilos), Brechó (compra especiais que sobram por 20 %) | Preços e limites num arquivo único de economia, ajustável pelo servidor no E5 |
| Baralhos iniciais (06/12) | Inicial, Monocromo, Numerólogo, Caos, com as regras do MECANICAS §1.7/PRD E3, para testar. **Cada baralho tem visual próprio** (moldura, janela, número e verso), mantendo Família, Tipo e Valor no mesmo lugar | Conceito visual aprovado: [E3.md](E3.md) e `prototipos/` |
| Meta-progressão (06/12) | **Ladeira** 1–8 por baralho; **Feira sem fim** como modo separado, sem Tostões; 20 conquistas (selo + T$ uma única vez); 16 de 25 Trapaças liberadas no começo, com chave de admin; menu **Caderno** | Ver [E4.md](E4.md). Prêmios além de Tostões ficam em aberto (E4.md §A) |
| Estatísticas (06/12) | Coletar tudo o que for possível **sem ferir a LGPD nem o GDPR**: tudo no aparelho, sem identificador, só o dia nas datas, botão para apagar | No E5, só agregado e anônimo, com base legal revisada (público 13+) |
| Menu "baú e caderno" (12/12) | Menu principal num livro aberto sobre o baú: JOGAR, ARMAZÉM, OPÇÕES à esquerda; Números, Conquistas, Compêndio à direita; abinhas de navegação; título = livro fechado; telas de dentro abrem no livro com estilo de papel. **Só computador nesta entrega; celular fica para depois** | Ver [MENU.md](MENU.md) e [ARTE-UI.md](ARTE-UI.md) |

## 15. Fontes da pesquisa

- Entrevistas com o criador do jogo de pôquer roguelike de referência: [Game Developer](https://gamedeveloper.com/design/balatro-creator-unveils-a-few-slick-signposting-strategies), [GamesRadar (paciência)](https://www.gamesradar.com/games/roguelike/balatro-dev-says-solitaire-exists-at-the-peak-of-game-culture-and-was-debatably-the-most-important-inspiration-for-his-poker-roguelike), [GamesRadar (percebeu que era divertido)](https://www.gamesradar.com/games/roguelike/balatro-creator-started-properly-playing-the-game-myself-about-a-week-before-launch-and-had-a-pretty-emotional-moment-where-he-realized-its-actually-fun), [PC Gamer](https://www.pcgamer.com/i-dont-play-poker-at-all-says-solo-developer-who-made-the-poker-roguelike-i-cant-stop-playing/)
- Feedback e game feel: [A.V. Club](https://www.avclub.com/balatro-hones-the-art-of-making-numbers-go-up), [blakecrosley.com](https://blakecrosley.com/pt-BR/guides/design/balatro), [GameAnalytics — juice](https://www.gameanalytics.com/blog/squeezing-more-juice-out-of-your-game-design)
- Sinergia e justiça: [Cornell CS5152](https://www.cs.cornell.edu/courses/cs5152/2026sp/lectures/lecture15/slides-15.pdf), [TrampolineTales Q&A](https://blog.trampolinetales.com/questions-and-danswers/)
- Balanceamento e conteúdo: [GDC 2019 — Metrics Driven Design](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019), [PC Gamer — "We need new stuff!"](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-dev-says-an-early-idea-was-to-actually-reduce-the-card-pool-but-players-hated-it-we-need-new-stuff/)
- Concorrente: [Tic Tactic (itch.io)](https://unbreaded.itch.io/tictactic)
- SpacetimeDB: [Preços](https://spacetimedb.com/pricing), [Maincloud](https://spacetimedb.com/docs/how-to/deploy/maincloud/), [Scheduled tables](https://spacetimedb.com/docs/tables/scheduled-tables), [SDK TypeScript](https://spacetimedb.com/docs/sdks/typescript)
- Cloudflare: [Pages](https://www.cloudflare.com/developer-platform/products/pages/), [Domínios no Pages](https://developers.cloudflare.com/pages/platform/custom-domains/), [Registrar](https://www.cloudflare.com/products/registrar/)
