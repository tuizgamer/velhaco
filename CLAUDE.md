# VELHACO: instruções para o Claude

Roguelike de cartas sobre um tabuleiro de jogo da velha. Vite 7 + JS puro, engine determinístico, servidor SpacetimeDB (E5), deploy no Cloudflare Pages (velhaco.pages.dev).

## Antes de começar
Leia `docs/`: PRD.md (visão, backlog E0–E6, decisões no §14), ARCHITECTURE.md, MECANICAS.md, E3.md, E4.md, SPACETIMEDB.md. O histórico de conversa não passa entre máquinas: o contexto vive nesses arquivos.

## PRÓXIMO PASSO
O usuário vai trazer **as respostas das perguntas de `docs/E5-decisoes.md`** no próximo chat. Comece por elas.

## Estado atual (12/12/2026)
- v0.15.0: menu "baú e caderno" no computador (PR #25): cena pintada com o código por cima. Spec em `docs/MENU.md`. O celular fica para depois (prompt da cena em pé em `docs/MENU-v2-decisoes.md`).
- **Próximo: tela da partida** sobre a cena `M2_cena_jogo_limpa.jpeg`, com o carimbo e o saco como peças (ver `docs/MENU-v2-decisoes.md`). Começa pelas perguntas de design.
- v0.14.1: E0 a E4 entregues.
- **Próximo: E5.** As perguntas estão em `docs/E5-decisoes.md`, à espera das respostas do usuário. Quando estiverem respondidas, o conteúdo vira `docs/E5.md`, o PRD é atualizado (E5 e §14), `E5-decisoes.md` é apagado e a implementação começa na ordem decidida.
- E6: P0 (nome, logo, ícone) e P1 (site no Pages) estão prontos; falta o domínio próprio. Já marcado no PRD.
- E3 e E4 conferidos com o código em 07/12: diferenças confirmadas e 3 bugs corrigidos (ver o fim de cada um). As correções passaram no CI (PR #22), com a tag `v0.14.1`.
- Pendência do E5: o servidor (`server/src/index.ts`) chama `replay(seed, list)` sem as opções da partida (boss, map, deck, specials, lad, endless, pool). Ele precisa recebê-las.

## Como trabalhar (regras do usuário)
- **Git:** cada entrega numa branch curta, com PR para `main`. O CI (`.github/workflows/ci.yml`: vitest, build, build:test e e2e com Playwright) tem de passar. **Só o usuário faz merge**: nunca rode `gh pr merge` e nunca dê push direto na `main`. Depois do merge, crie a tag `vX.Y.Z` na `main` (a versão está no package.json). Não sugira proteção de branch (o plano do GitHub é grátis).
- **Testes no CI, não na máquina local:** não rode vitest, playwright nem servidor de dev para validar um PR. Faça push e leia o CI (`gh run view --log-failed`). Para revisar o visual, os testes e2e salvam capturas em `test-results/screens/`, enviadas como artefato `screens` (`gh run download <id> -n screens`). Abra e olhe as imagens antes de entregar.
- **Decisões de design nunca vão em PR.** Quando precisar da opinião do usuário, crie um `.md` com as perguntas no topo, cada uma com uma recomendação, e repita as perguntas no chat. Quando estiverem respondidas, atualize PRD.md e os outros docs.
- **Divisão de modelos:** Opus (esforço médio) para analisar e planejar. O código vai para subagentes Sonnet com uma especificação precisa; revise o diff e as capturas.
- Commits e PRs em português.

## Regras fixas do produto
- **Segurança:** nunca peça nem aceite tokens (Cloudflare, SpacetimeDB, API). A CSP é rígida: nada de `style="..."` nem de script inline no HTML gerado, e todo valor inserido no HTML é escapado. Valide tudo o que vem do localStorage (cada módulo de meta tem um `clamp`). O `build:test` inclui o menu DEV e **nunca** vai para produção.
- **Público 13+ (LGPD art. 14, ECA Digital):** nada de recompensa aleatória ou paga, chat, dados pessoais ou notificação insistente. As estatísticas ficam no aparelho; o que for para o servidor vai agregado e anônimo.
- **Marca:** nomes de outros jogos só aparecem nos docs, como referência de mecânica. Nunca no jogo, no código ou na arte.
- **Arte:** pixel art com contorno de 1px, cor 32-bit, nítida em Full HD (escala inteira, vizinho mais próximo). Exceção (12/12/2026): as cenas pintadas de fundo do menu (`docs/MENU.md`) usam escala livre; o texto por cima continua em escala inteira. Logo: o "VELHACO" manuscrito em tinta azul com rabiscos (`F1_logo`, ver `docs/ARTE-UI.md`), que substituiu o Logo A em 12/12/2026; o verso padrão é o VERSO-1. Arte nova no código só em low-fi (CSS). O material de marca fica em `referencias-design/` (fora do git, nunca commitar).
- **Fonte:** a fonte de texto desenha "5" parecido com "S" e "Z" parecido com "2". Números na UI usam o helper `dig()` (fonte de display).
- Números de equilíbrio ficam em arquivos de conteúdo (`src/content/`), para serem ajustados depois pelo servidor (config remota do E5).
