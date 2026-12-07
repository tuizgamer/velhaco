# Arquitetura do VELHACO

## Visão geral

```
                ┌────────────────────────────── src/engine ──────────────────────────────┐
                │  regras puras: estado = apply(seed, ações). Sem DOM, sem Math.random.   │
                └──────────┬──────────────────────────┬──────────────────────────┬────────┘
                           │ importa                  │ importa                  │ importa
                ┌──────────▼─────────┐     ┌──────────▼──────────┐    ┌──────────▼─────────┐
                │  Jogo (src/main.js)│     │ Servidor (server/)  │    │ Testes (tests/)    │
                │  Vite, JS puro     │────▶│ SpacetimeDB module  │    │ vitest             │
                │  Cloudflare Pages  │ WS  │ refaz a partida     │    └────────────────────┘
                └────────────────────┘     │ (anti-trapaça)      │
                                           └──────────▲──────────┘
                                                      │ SQL HTTP (dono) / views (admin)
                                           ┌──────────┴──────────┐
                                           │ Painel admin        │
                                           │ (admin/, Fase 2)    │
                                           └─────────────────────┘
```

**Regra de ouro:** uma partida é `seed + lista de ações`. Disso saem salvar/continuar, replay, desafio diário, ranking verificável e PvP com servidor autoritativo.

## Pastas

| Pasta | O que é | Pode importar |
|---|---|---|
| `src/engine/` | Regras: baralho, tabuleiro, formas, pontuação, partida | só `src/content/` |
| `src/content/` | Dados: números do jogo (`rules.js`), modificadores, tutorial, dicionários (`lang/`). **Balancear = editar aqui** | só `src/i18n.js` |
| `src/meta/` | Coleção do jogador (`colecao.js`): fora do engine, no aparelho | `src/content/`, `src/engine/` |
| `src/ui/` | Som (e futuras peças de tela) | qualquer coisa do cliente |
| `src/main.js` | Tela: desenha o estado e transforma toques em `apply(run, ação)` | engine, content, ui |
| `server/` | Módulo SpacetimeDB (TypeScript): tabelas e reducers | `src/engine/` |
| `tests/` | Testes do engine (determinismo, pontuação, replay) | engine |
| `prototype/` | O HTML único original (v3), só como referência | — |
| `docs/` | PRD e este documento | — |

O conteúdo fica em arquivos `.js` e não `.json`: funciona igual no Vite e no empacotador do SpacetimeDB, sem configuração extra.

## Idiomas

pt (padrão), en e es. Dicionários em `src/content/lang/{pt,en,es}.js` (`export default { chave: 'texto' }`); `src/i18n.js` expõe `t(chave, vars)`, `setLang` e `getLang`. `t` cai para pt e depois para a própria chave; `{nome}` é substituído por `vars.nome`.

- A UI (`main.js`) escolhe o idioma (`localStorage velhaco.lang`, senão `navigator.language`) e chama `setLang`. Fora da UI (testes, servidor) o idioma é pt.
- **Todo texto novo na tela vai para os 3 dicionários.** `tests/i18n.test.js` falha se as chaves ou os `{placeholders}` divergirem.
- Chaves internas continuam em português (`'Quadrado'`, `'Família'`, `comum`, ids de Trapaça): só o que é exibido passa por `t()`, com chave derivada do id (`mod.plus.name`, `shape.Quadrado`).
- O engine só pode usar `t()` para texto de exibição (`steps`/`text` da pontuação, dicas de derrota). Nunca para validar nem decidir regra. `ENGINE_VERSION` não muda por tradução.
- `src/ui/dev.js` (menu de desenvolvedor) e o manifest ficam só em pt.

## Engine: ações

| Ação | Campos | Quando é válida |
|---|---|---|
| `place` | `h` (carta da mão), `i` (casa), `wc` (cor, só coringa) | fase `play`; casa vazia (ou ocupada, para o Limpar) |
| `end` | — | fase `play` e já jogou carta (ou o tabuleiro está cheio) |
| `discard` | `h` | fase `play` e ainda tem descartes |
| `buy` | `o` (oferta da loja) | fase `shop` e tem dinheiro |
| `next` | — | fase `shop` (com mapa, volta ao `map`) |
| `go` | `no` | fase `map`: 1º índice da parada em `map.stops[blind]`, depois da próxima fase em `map.phases[blind+1]` |
| `ev` | `o` | fase `event` (evento ou Banco): opção `o` liberada, ou `-1` = seguir |

`apply` devolve `null` quando a ação é inválida (nada muda). Senão, devolve `{ frames, log }`; os `frames` são os quadros da cascata para a UI animar. `replay(seed, ações)` lança erro na primeira ação inválida.

Fases: `play` → `shop` (venceu a fase) → `play` … → `victory` | `lost`.

### Velhas (Desafios), blocos fixos e opções

- `createRun(seed, opts)`: `opts.boss` (id de `src/content/bosses.js`) vale para a partida inteira e fica em `run.boss`; `replay(seed, ações, opts)` e `undo` repassam. `rulesOf(run)` (`run.js`) devolve `{ noDiag, eclipse, dull }` para `findShapes`/`scoreShape` (3º/6º parâmetro, opcionais), e `cardsPerTurn(run)` vale 1 na Velha Apressada. A UI usa os mesmos helpers nos previews.
- Velhas: `gelo` (2 blocos fixos por fase), `reta` (sem diagonais), `eclipse` (Tipo não multiplica), `pressa` (1 carta/jogada), `ladra` (descarte custa T$1), `desbotada` (1 cor sorteada por fase não liga por Família, em `run.dull`).
- **Bloco fixo** = casa com `{ x: 1 }` (sem `c/s/n`): não cai, não liga, não forma; a gravidade compacta cada trecho da coluna entre blocos. O Limpar remove. A **Pedra** (`{ x: 1, a: 'pedra' }`) é o mesmo bloco, vindo de uma carta de mão `{ a: 'pedra' }`; só o gelo some entre fases na Velha do Gelo.

### Moldes, cartas especiais e Trapaças de posição (E3)

- `run.lv = { Linha, T, Quadrado, Z }` (níveis dos **Moldes**, Linha de 3/4/5 contam como Linha). `rulesOf(run)` também devolve `lv`; `scoreShape` soma Bolas e Xis por nível (`R.MOLDE_BONUS`) com um passo `step.molde`. O Mascate tem uma 4ª oferta, `{ molde, price, ok }` (sorteada em `stock()` depois das Trapaças): a ação `buy` normal sobe `run.lv`, conta como a compra da visita e não ocupa espaço de Trapaça.
- `card.e`: `'ouro'` (Dourada: +T$1 por carta na forma que pontua) ou `'vidro'` (Xis ×2 por carta; o `resolve` sorteia `int(run, 4) === 0` = quebra e passa o conjunto `broken` a `scoreShape`). `scoreShape` devolve `coins` (Dourada, Canto) e o `resolve` aplica. `mkDeck` converte 2 + 2 cartas numeradas e acrescenta 1 Pedra.
- Trapaças de arquétipo Posição novas: `canto` (+T$1 por carta da forma num canto), `chao` (forma toda na fileira de baixo: Bolas ×2), `torre` (toca a fileira de cima: +3 Xis). Sem sprite pixel: `mod.glyph` faz a UI mostrar o `icon` em texto.
- **Contraste** (engine 1.6.0): `findShapes` devolve `{ k: 'Contraste', idx: [a, b, c] }` para 3 cartas numeradas (`isNum`: sem `a`/`x`) em linha com `c`, `s` e `n` todos diferentes (`allDiff`); no 4×4 as janelas da mesma direção não se sobrepõem (guloso) e ele convive com outras formas nas mesmas casas. `scoreShape`: Bolas = soma dos Valores + 30, Xis base 4 + cascata, sem ligações, sem Molde e sem Trapaças de posição. `resolve` põe `ctr` (casas) nos frames. UI: `contrasteGaps` (pares "tudo diferente" + casa vazia na ponta) alimenta o ≠ apagado, a casa acesa pela carta selecionada e o selo ≠ do `badges()`; contorno nas 4 cores (`.ctr`), texto `.cx`, som `contraste` e balão único (`velhaco.contraste`).
- localStorage novo: `velhaco.vol.sfx` (0–10, padrão 10), `velhaco.vol.mus` (0–10, padrão 5; o antigo `velhaco.music = '0'` vira 0), `velhaco.bosses` (JSON com os ids das Velhas vencidas).

### Baralhos e coleção (engine 1.7.0)

- `src/content/economy.js` exporta `ECO`, o objeto único com todos os números da economia (espaços, cópias, taxa de troca, preços, Brechó, fusão, desbloqueio do Caos e o presente inicial). No E5 o servidor (SpacetimeDB) pode sobrescrevê-los dentro de limites seguros. Use `ECO`, nunca literais.
- `src/content/decks.js`: `DECKS` tem `inicial`, `mono`, `num` e `caos`, cada um com `comp` (composição das 62 cartas comuns), `rules` (`monoX`, `eq`, `tgt`) e a ficha. `createRun(seed, { deck, specials })` guarda `run.deckId` e `run.specials` (ids de `SPECIALS`: `ouro`, `vidro`, `pedra`, `ouro+`, `vidro+`; sem `specials` vale o presente inicial; inválidos saem e o corte é `ECO.SLOTS`). `mkDeck` monta o baralho escolhido e insere exatamente essas especiais, de novo a cada recompra. `rulesOf` devolve também `monoX` e `eq` (lidos por `scoreShape`); `targetOf(run, b)` e `hardTarget(b, mult)` aplicam as metas do Caos (+15 %). **`replay` e `undo` devem repassar `{ boss, map, deck, specials }`.**
- Fusões: `ouro+` rende T$2 (em vez de 1); `vidro+` dá ×2 e quebra 1 em 8 (Vidro: 1 em 4).
- `src/meta/colecao.js` (puro, sem DOM; só `load`/`save` tocam o `localStorage`): estado `{ v:1, cards, decks:{ id:{ slots } }, sel, bought, day, backs:{ own, eq }, pend }` (`backs` = versos do Tipógrafo que o jogador tem e o equipado; `pend` = `{ boss, seed }` da recompensa de 1ª vitória ainda não escolhida), `clamp` valida tudo ao carregar (ids desconhecidos saem, contagens inteiras >= 0, `SLOTS`, `MAX_COPIES`, reserva) e JSON inválido vira o presente inicial. Funções: `freeCount`, `canSlot`/`addToSlot`, `canUnslot`/`removeFromSlot` (devolvem `{ st, fee }` ou `{ why }`; quem chama debita `fee` do Banco), `grantCard`, `grantDeck`, `spend`, `pickDeck`, `unlockedDeck`/`unlockDecks`, `deckOpts(st)` (opts do `createRun`) e `fairOpts()` (`{ deck:'inicial', specials:[] }`, para ranking e desafio diário; ainda sem uso). A carta num espaço fica reservada: total menos as cópias em todos os baralhos precisa ser >= 1.
- UI: NOVA PARTIDA abre a escolha do baralho (`showScr('deck')`) e daí a mesa de montagem (`'mesa'`). O estilo visual do baralho é a classe `d-<id>` em `#bw`, `#hd` e `#cs` (e nos tiles e na ficha); o CSS está em `style.css`.
- `src/meta/armazem.js` (puro): regras do Armazém sobre o estado da coleção; devolvem `{ st, cost|gain }` ou `{ why }` e quem chama mexe no Banco. Baralheiro (`canBuyDeck`/`buyDeck`, só Monocromo e Numerólogo; o Caos só se desbloqueia), Ourives (`stock(dia)` sorteia `ECO.OURIVES_STOCK` ofertas com `hashSeed('OURIVES-'+AAAA-MM-DD)` na data UTC; `price` = base × (1 + `PRICE_STEP_COPY` × cópias já compradas); `buyCard` com limite `OURIVES_DAILY` por dia em `state.day`; `canFuse`/`fuse`: `FUSE_N` cópias livres viram a versão +, ids em `ECO.FUSE`), Brechó (`sellPrice`, `sell`, só cartas livres), Tipógrafo (`buyBack`, `equipBack`; versos só de enfeite, CSS `.pv.vb-<id>`, preços em `ECO.BACK_PRICE`) e recompensa (`rewardChoices(velha, seed)` com pesos `ECO.REWARD_W`, `setPending`, `claim`). Na 1ª vitória sobre uma Velha (fora do DEV) `save()` grava `pend` e libera o Caos na 3ª; a UI mostra a escolha depois da vitória (ou pelo botão RECOMPENSA do menu se recarregar).
- UI: menu ARMAZÉM (`showScr('arm')`, 4 abas) com confirmação própria (`confirmBox`, nunca `window.confirm`); a mesa de montagem aberta pelo Armazém volta para ele (`mesaBack`). O verso equipado substitui o da pilha de compra em jogo.
- localStorage: `velhaco.col` (coleção).

### Caderno: Números e Compêndio (engine 1.8.0)

- `run.st` (engine): contadores que só contam, sem mudar regra nem pontuação: `sh` (formas por nome interno), `cards`, `disc`, `big` (maior pontuação numa jogada), `casc` (maior cascata), `gold`, `glass`, `moldes`, `rr`, `trades`, `stops`, `evs`, `mb` (Trapaças compradas por id). Vivem no estado, então `replay` e `undo` os refazem. O desfazer não deixa rastro no log: a UI conta (`undos`) e passa ao `record`.
- `src/meta/numeros.js` (puro; só `load`/`save`/`clear` tocam o `localStorage`, chave `velhaco.num`): `fresh`, `clamp` (valida tudo: tipos, faixas, tamanhos fixos, só ids conhecidos, sem `__proto__`), `start`, `record(st, run, 'win'|'loss'|'abandon', { ms, day, undos })` (uma vez por partida; tutorial e DEV não contam; Desafio só conta nos números da Velha e nos contadores de jogo), `see(st, kind, id)` e `coin`. Privacidade: só contagens e o dia UTC; nada digitado, sem hora nem identificador. Campos `decks[id].lad` e `inf[id]` já existem para a Ladeira e a Feira sem fim (E4 2/3).
- UI: botão CADERNO (`showScr('nb')`), abas Números e Compêndio (a de Conquistas chega no E4 3/3) e "Apagar meus números" com `confirmBox`. A partida abandonada é a salva e não terminada que `newGame` substitui.

### Mapa "Caminho da Feira"

- `createRun(seed, { map: true })` (ignorado com `opts.boss`) sorteia `run.map = { phases, stops, at, step, pick, stop, nd, res }` no RNG da partida; sem `map` nada é sorteado e as partidas antigas replayam igual. `replay` e `undo` repassam `{ boss, map }`. São 8 andares: o 0 é normal, 1–6 normal ou (a partir do 2, ~50 %) normal + `dificil` com uma Velha, o 7 é a Velha final (`velha`). Entre os andares há 2 paradas distintas (`mascate` 40, `evento` 25, `banco` 25, `tesouro` 10, pesos em `content/events.js`).
- Vencer a fase `f < 7` abre a fase `map` (`map.step = 'stop'`); `go` escolhe a parada (Mascate abre a loja e o `next` volta ao mapa; evento/Banco abrem a fase `event`, ação `ev`; Tesouro dá o prêmio na hora) e depois a próxima fase (`step = 'phase'`), que chama `startBlind`. `map.res` guarda o que a parada deu (a UI mostra); `map.nd` = descartes a somar/tirar na próxima fase. Eventos: ids e números em `content/events.js`, efeitos em `EV` (`run.js`): Troca, Ourives ambulante, Afiador; sem aposta.
- **Velha da fase**: `run.pboss` (definida em `startBlind` pelo nó escolhido, limpa nas outras fases) e `bossOf(run) = run.boss || run.pboss`, usado por `rulesOf`, `cardsPerTurn`, `startBlind` (gelo, cor da Desbotada) e pelo descarte da Ladra. Fase `dificil`: meta = `hardTarget(b)` (+30 % do degrau), `run.hard`, +T$5 na vitória (`gains.extra`).
- localStorage: `velhaco.played = '1'` (uma partida normal, sem tutorial e sem desafio, terminou) liga o mapa nas partidas normais seguintes (a 1ª fica linear); `velhaco.mapintro` marca que a explicação do mapa já apareceu. O botão MAPA no HUD abre o mapa só para ver.

### Ladeira e Feira sem fim (engine 1.9.0)

- `src/content/ladeira.js`: tabela dos 8 degraus (`DEGREES`, cumulativos), `ladFx(lad)`, `clampLad`, e a Feira sem fim (`ENDLESS`: ×1,5 arredondado a 10, Velha a cada 4 fases, `baseTarget`).
- Opções do `createRun`/`replay`/`undo`: `lad` (0 a 8, validado; vira `run.lad`) e `endless` (`run.endless`; sempre com mapa, ignora `lad`). Desafios da Velha e tutorial ignoram os dois. O servidor do E5 precisa receber `lad` e `endless` no `replay`.
- Ganchos: metas (`targetOf`/`hardTarget`/`phaseTarget`), juros (`win`), Velha da fase 8 e fase difícil a mais (`mkMap`), descartes e jogadas (`startBlind`), ofertas (`stock`). Infinito: `win` não dá vitória e `extendMap` cria a próxima parada/fase.
- Progresso na coleção (`velhaco.col`): `nw` (vitórias normais; abre Ladeira e Feira sem fim) e `lad[baralho]` (degrau mais alto vencido), com `ladOpen`, `ladMax`, `recordWin` e `banks` (a Feira sem fim não manda T$ ao Banco). Os Números guardam `decks[id].lad` e `inf[id]` (fase mais longe), mas apagar os números não tranca nada.

### Conquistas e desbloqueio de Trapaças (engine 1.10.0)

- `src/content/conquistas.js` (20 conquistas: degrau T$5/10/20, condição `ok(ctx)`, verso exclusivo `luto`/`cume`/`roda`) e `src/content/desbloqueios.js` (`MODS_LOCK` e os 9 marcos em `MOD_LOCKS`). Lógica pura em `src/meta/conquistas.js` (`finish`, `grant`, `poolOf`, `poolOpts`).
- Opção `pool` do `createRun`/`replay`/`undo` (ids de Trapaça, validados e ordenados; `run.pool`, `null` = todas): o Mascate (`stock`) só oferece estas. A UI passa as liberadas quando `MODS_LOCK`; Desafios e tutorial não passam. **O servidor do E5 precisa receber `pool` no `replay`** e deve conferir as conquistas pelo replay.
- Contadores novos em `run.st`: `mono`, `rb` (4 Famílias), `zc` (Z em cascata), `maxc` (mais T$ segurados).
- Coleção (`velhaco.col`): `ach` (conquistas ganhas) e `unl` (Trapaças liberadas), validados no `clamp`; verso exclusivo só vale com a conquista dele. Só partida terminada (vitória ou derrota) dá algo; o aviso no canto durante a partida não grava nada.

**Mudou alguma regra que altera a pontuação?** Suba `ENGINE_VERSION` em `src/engine/run.js`. O servidor grava a versão em cada partida, e o ranking pode ser separado por versão (temporada).

## Servidor (SpacetimeDB)

| Tabela | Visível para | Conteúdo |
|---|---|---|
| `player` | todos | identidade, apelido, online, criado/visto |
| `score_entry` | todos | vitrine do ranking (sem replay) |
| `game_run` | só reducers + dono | partida completa com ações (para auditoria e estatística) |
| `event` | só reducers + dono | telemetria de jogo (`kind`, `data`) |

| Reducer | Faz |
|---|---|
| `onConnect` / `onDisconnect` | cria o jogador anônimo no 1º acesso; marca online/offline |
| `set_nick` | valida e troca o apelido |
| `submit_run(seed, mode, actions)` | refaz a partida com o engine; recusa se for inválida ou não tiver terminado; diário: só 1 envio por dia e só com a seed do dia; grava `game_run` + `score_entry` |
| `log_event(kind, data)` | grava telemetria |

### Rodar

```bash
# instalar a CLI: https://spacetimedb.com/install
cd server
npm install
spacetime start                 # servidor local (outro terminal)
npm run publish:local           # publica o módulo "velhaco"
npm run generate                # gera src/net/module_bindings para o cliente
spacetime sql velhaco "SELECT * FROM score_entry"
```

Nuvem: `spacetime login` e depois `npm run publish:cloud` (plano Maincloud Free).

## Painel admin (Fase 2: planejado, ainda não construído)

**Objetivo:** estatísticas completas de jogadores, partidas e balanceamento.

**Como acessar os dados, em duas etapas:**
1. **Agora (só o dono):** a API HTTP de SQL, `POST /v1/database/velhaco/sql` com `Authorization: Bearer <token do dono>`, ou `spacetime sql` no terminal. As tabelas privadas são visíveis "só para reducers e para o dono do banco". Confirmar na prática que o dono as lê pela API SQL antes de construir em cima disso.
2. **Painel para outras pessoas:** **nunca** colocar o token do dono num site. Criar uma tabela privada `admin { identity }` e *views*/reducers que devolvem agregados só quando `ctx.sender` é admin. O painel (`admin/`, um app Vite à parte) entra com a própria identidade, e pode ficar atrás do Cloudflare Access (grátis até 50 usuários).

**Métricas planejadas e de onde vêm:**
| Métrica | Fonte |
|---|---|
| Jogadores totais / novos por dia / online agora | `player` |
| DAU, retenção D1/D7 | `player.last_seen` + `event` (`session_start`) |
| Partidas por dia, taxa de vitória, pontuação média e mediana | `game_run` |
| Funil: em que fase as pessoas perdem | `game_run.blind` |
| Modificadores mais comprados e taxa de vitória de cada um | `game_run.mods` |
| Conclusão do tutorial | `event` (`tutorial_step`, `tutorial_done`) |
| Participação no desafio diário | `score_entry` com `mode = 'daily'` |
| Auditoria: assistir o replay de qualquer partida | `game_run.actions` + `replay()` |

O SQL do SpacetimeDB é um subconjunto do SQL comum. Agregações pesadas (mediana, retenção) devem ser calculadas no painel a partir das linhas, ou mantidas numa tabela `stats_daily` atualizada pelos próprios reducers quando o volume crescer.

## Próximos passos técnicos

1. Instalar a CLI `spacetime`, publicar localmente e gerar os bindings. O módulo já passa na checagem de tipos contra `spacetimedb@2.17`, mas ainda não rodou de verdade.
2. `src/net/`: conectar o jogo (login anônimo, enviar a partida ao terminar, tela de ranking).
3. Desafio diário no menu (`dailySeed(hoje)`).
4. PWA: manifest, service worker e fonte local. ✅ v0.8
5. Painel admin (acima).

## Deploy (Cloudflare, plano gratuito)

- **Onde:** Cloudflare Pages, só com arquivos estáticos (`dist/`). Não há código rodando no servidor nem segredos no repositório.
- **Como:** o Pages acompanha o GitHub (`tuizgamer/velhaco`). Cada merge na `main` roda `pnpm build` e publica `dist/`. No painel: build command `pnpm build`, output `dist`, variáveis `NODE_VERSION=22` e `PNPM_VERSION=12.26.0` (a mesma versão do `packageManager` no `package.json` e do CI).
- **Segurança:** `public/_headers` define a CSP (tudo só do próprio site, sem `style=""` nem script inline), HSTS, `nosniff`, `frame-ancestors 'none'` contra clickjacking e `Permissions-Policy` desligando câmera, microfone e localização. Regra para o código: não usar `style="..."` no HTML gerado. Estilo dinâmico vai por `el.style` ou variável CSS.
- **Cache:** `sw.js` sem cache (as atualizações chegam), `/assets/*` imutável (o nome tem hash).
- **Nunca** usar `build:test` em produção (ele liga o menu DEV para qualquer pessoa).
