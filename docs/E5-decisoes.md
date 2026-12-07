# E5 — Social, ranking e servidor: decisões

> Arquivo de trabalho (local). Responda pelo número: "1. A", "2. B, mas…".
> Quando fechar, vira `docs/E5.md` e atualizo o PRD (E5 e §14).
> **Rec.** = minha recomendação.

## Onde estamos
- O módulo do servidor (`server/src/index.ts`) já está escrito, mas **nunca rodou**. Hoje ele tem: jogador anônimo, apelido livre, envio de partida validado por replay, ranking e telemetria.
- Ele está atrasado em relação ao jogo: o replay não recebe as opções da partida (Desafio, mapa, baralho, especiais, degrau, Feira sem fim, Trapaças liberadas). Uma partida com essas opções seria recusada ou recalculada errado.
- **O desafio diário (R7 da v1.0) ainda não existe no jogo.** O ranking diário depende dele.
- Já decidido (PRD §7, §14): conta com apelido anônimo, código de amigo, nenhum chat, ranking entre amigos, apagar conta em 1 toque, público 13+ e LGPD.

## PERGUNTAS

**1. Quem instala e quem entra na conta do SpacetimeDB?**
- **A (Rec.)** Eu instalo a CLI nesta máquina (comando oficial `iwr https://windows.spacetimedb.com -useb | iex`) só para rodar o servidor **local** e gerar o código de conexão. O **CI também** sobe um servidor local e testa o módulo a cada PR. A conta da nuvem (`spacetime login`, Maincloud) é **sua**: você faz o login e o `publish` quando formos para o ar. Eu nunca vejo nem guardo o token.
- **B** Tudo só no CI; nada instalado aqui.

**2. Quando o jogo se conecta ao servidor?**
- **A (Rec.)** **Só quando o jogador entra em "ONLINE" no menu** e aceita (uma tela curta: o que é guardado, para quê, como apagar). Sem isso, o jogo fica 100 % offline como hoje. Isso protege menores e não acorda o banco à toa.
- **B** Conecta sempre, em segundo plano, com conta anônima automática.

**3. Apelido**
- **A (Rec.)** **Gerado por listas**: o jogador escolhe entre 3 sugestões e pode sortear de novo (ex.: "Feirante Azul 42", "Mascate Ligeiro 07"). Nada digitado = nada para moderar, nenhum nome real.
- **B** Texto livre com filtro de palavrões (exige lista de bloqueio e moderação).

**4. Trocar de aparelho sem login social**
- **A (Rec.)** **Código de transferência**: no aparelho antigo, "Gerar código" mostra um código de uso único que vale 10 min. No novo, "Usar código" passa a conta para o novo aparelho. O login com Google ou e-mail fica para depois (exige um provedor externo de login).
- **B** Já com login Google/e-mail (provedor externo, mais montagem e mais dados pessoais).
- **C** Sem transferência por enquanto.

**5. Ranking: só entre amigos ou também geral?** O §14 diz "ranking só entre amigos".
- **A (Rec.)** **Amigos** como padrão e um **Top 50 geral** só com os apelidos gerados (item 3). Sem perfil, sem histórico público.
- **B** Só amigos, como está no §14.

**6. Quais tabelas de ranking?**
- **A (Rec.)** São 3:
  - **Diário:** o desafio diário, com a mesma seed para todos.
  - **Semanal:** a melhor pontuação numa partida normal.
  - **Feira sem fim:** a fase mais longe.

  Cada uma tem o filtro Amigos / Geral.
- **B** Menos tabelas (diga quais).

**7. Justiça no ranking: a coleção fica no aparelho e pode ser editada.** Quem mexer no localStorage ganha todas as especiais e Trapaças.
- **A (Rec.)** **Partidas de ranking usam um conjunto fixo**, que o servidor conhece:
  - o Diário com o baralho Inicial, os 5 especiais do presente, degrau 0 e todas as Trapaças;
  - o Semanal e a Feira com o baralho escolhido, mas as especiais e as Trapaças liberadas também são checadas pelo servidor **só quando a coleção estiver no servidor** (item 8). Até lá, eles usam o conjunto fixo do Diário.
- **B** Confiar no aparelho (mais simples, mas trapaça fácil).

  *Atenção:* o `E3.md` (seção E) e o `fairOpts` do código dizem que ranking e diário são **sem** especiais; a opção A usa os 5 do presente. Ao responder, diga qual vale.

**8. Coleção, banco e conquistas no servidor**
- **A (Rec.)** Sim, numa **2ª etapa do E5**. Quem estiver online passa a ter a coleção no servidor: as compras e as recompensas viram reducers validados, e funciona em mais de um aparelho. Quem joga offline continua com tudo local.
- **B** Ficam só no aparelho até depois do E5.

**9. Desafio diário (R7) entra no E5?**
- **A (Rec.)** Sim, e primeiro: uma seed por dia (UTC), uma tentativa valendo, o conjunto fixo do item 7 e a grade de emojis para compartilhar no WhatsApp. **Funciona offline**; online, entra no ranking.
- **B** Só depois do ranking.

**10. Telemetria anônima**
- **A (Rec.)** Com a conta online, um resumo por partida vai para uma tabela **sem identidade**: o reducer descarta quem enviou e guarda só contagens do mesmo tipo das do Caderno. Há um **interruptor nas Configurações**, ligado por padrão, explicado na tela do item 2. Offline, nada sai do aparelho.
- **B** Desligada por padrão (opt-in).
- **C** Sem telemetria no E5.

**11. Admin**
- **A (Rec.)** Uma tabela `admin` que só o dono do banco preenche (pela CLI, nunca pelo jogo). O admin vê o menu DEV na build de teste e pode mudar os valores do item 12.
- **B** Outra forma (diga qual).

**12. Ajuste remoto de números (economia, Ladeira, `MODS_LOCK`, conquistas)**
- **A (Rec.)** Sim:
  - uma tabela pública `config`, com versão, que só o admin altera;
  - o jogo baixa a config quando está online; sem config, usa os valores do código;
  - **a versão entra nas opções da partida**, para o replay continuar valendo.
- **B** Depois.

**13. Duelo de seed por link (3a)**
- **A (Rec.)** Entra no E5: "Desafiar amigo" gera um link com a seed e o conjunto fixo. Quem abre joga a mesma partida, e o resultado aparece para os dois (se forem amigos) ou só na tela de quem jogou.
- **B** Fica para depois do ranking.

**14. Política de privacidade**
- **A (Rec.)** Escrevo uma versão curta em linguagem simples (pt/en/es), como página do site. Ela é ligada na tela do item 2 e no menu. Recomendo que alguém da área jurídica revise antes de abrir para o público. O público tem 13+, então entram a LGPD art. 14 e o ECA Digital.
- **B** Você escreve.

**15. Ordem de entrega**
- **A (Rec.)**
  1. Desafio diário (offline).
  2. Servidor atualizado (opções no replay, testes no CI) + tela ONLINE (consentimento, apelido, apagar conta, código de transferência).
  3. Envio de partidas + rankings.
  4. Amigos + duelo por link.
  5. Admin + config remota + telemetria.
  6. Coleção no servidor.

  A publicação na nuvem (seu login) acontece depois do 3.
- **B** Outra ordem.

---

## Notas técnicas (sem resposta)
- O servidor continua recalculando a partida, sem nunca confiar na pontuação do aparelho. Ele passa a receber `{seed, ações, opções, versão do engine, versão da config}`.
- Limites contra abuso: tamanho do replay, um diário por dia, uma taxa de envios por minuto e apagar os replays antigos que não estão no top (como está no SPACETIMEDB.md).
- Nenhum token, senha ou arquivo de login no git, no chat ou no código.
- Custo: plano grátis da Maincloud até alguns milhares de jogadores por dia. Conferir a página de preços antes de publicar.
