# VELHACO v2: instruções para o Claude

Roguelike de cartas sobre um tabuleiro de jogo da velha. Esta é a **reconstrução da interface**: as regras, os textos e os testes vieram da v0.15.0, e a tela começa do zero. Vite 7 + JavaScript puro, regras determinísticas, site estático no Cloudflare Pages.

## Antes de começar
1. `docs/PRD.md` é a **fonte da verdade**: história, regras, telas, arte e plano. A §0 tem as decisões; a §19, os portões.
2. `openboard tasks VEL --status todo` mostra o que fazer agora. As notas do projeto explicam o quadro.
3. A arte aprovada está em `referencias-design/v2_*.jpg` (fora do git).

## Branches: cuidado com a `main`
- **`main` é o jogo antigo, no ar.** Todo merge nela publica o site (velhaco.pages.dev).
- **`v2` é a base deste projeto.** Cada entrega sai de uma branch curta a partir da `v2`, com PR **para a `v2`**: `gh pr create --base v2`.
- A `v2` só entra na `main` no lançamento, por decisão do usuário (ticket do P6). Aí ela substitui o jogo antigo por inteiro.
- **Só o usuário faz merge.** Nunca rode `gh pr merge`, nem dê push direto na `main` ou na `v2`.

## Como trabalhar
- **Tickets no OpenBoard,** projeto VELHACOv2 (`VEL`). Pegue o ticket antes de começar, mova para "Aguardando validação" ao entregar e deixe o usuário concluir. Um ticket = um PR ou uma folha de arte.
- **Testes no CI, não na máquina local.** Faça push e leia o CI (`gh run view --log-failed`). As capturas dos testes e2e saem no artefato `screens` (`gh run download <id> -n screens`): olhe as imagens antes de entregar.
- **Decisão de design nunca vai em PR.** Pergunte no chat, com recomendação, e registre a resposta no PRD e no ticket.
- **Nenhuma tela vira código sem** blocos cinza aprovados no celular, arte aprovada e peças na galeria.
- **Arte:** o usuário gera as imagens a partir de prompts. Não monte arte por código sem pedido. Prompt bom = uma peça por imagem, com variações e o recorte original anexado.
- Planejamento num modelo mais forte; código em subagentes, com especificação precisa e revisão do diff.
- Commits e PRs em português.

## Pastas
- `src/engine/`, `src/content/`, `src/meta/`, `src/i18n.js`: regras, números, progresso e textos. Não dependem da tela.
- `src/som/`: efeitos e música sintetizados, vindos da v0.15.0. A tela toca com `snd`; a música segue a tela, em `main.js`.
- `src/telas/`: um arquivo por tela, mais o roteador (`rota.js`). Uma tela nunca importa outra: pede por `ir`.
- `src/meta/perfil.js`: único lugar que junta e grava o progresso. `src/telas/base.js`: o que toda tela usa.
- `ferramentas/`: recorte das folhas de arte aprovadas para `src/arte/`.
- `src/pecas/`: funções puras que devolvem HTML, com todo valor passando por `esc`. Peça nova nasce na galeria.
- `galeria.html`: todas as peças em todos os estados. Só existe no `pnpm dev` e no build de teste, nunca no público.
- Para repetir uma partida: `?semente=ABC&velha=gelo&baralho=mono`.
- `server/`: SpacetimeDB, só depois do lançamento. Nunca rodou, e chama `replay` sem as opções da partida.
- `docs/MAPA.md`: mapa de onde mexer; leia antes de procurar.

## Regras fixas do produto
- **Segurança:** nunca peça nem aceite tokens (Cloudflare, SpacetimeDB, API). CSP rígida: nada de `style="..."` nem script dentro do HTML, e todo valor inserido no HTML é escapado. Tudo o que vem do `localStorage` é validado. O `build:test` nunca vai para produção.
- **Público 13+ (LGPD, ECA Digital):** nada de recompensa aleatória paga, aposta, chat, dados pessoais ou notificação insistente. Estatística fica no aparelho.
- **Marca:** nomes de outros jogos só nos docs, nunca no jogo, no código ou na arte.
- **Arte:** tinta e cordel (PRD §16). **Não é pixel art.** Cores vivas só nas cartas e nos sinais de giz `+ × = ≠` (uma cor para cada), violeta só no carimbo, nada comunicado só pela cor.
- **Regras:** nunca `Math.random` nem data dentro de `src/engine`. Mudou pontuação ou sorteio, sobe `ENGINE_VERSION`. Números de equilíbrio ficam em `src/content/`.
- **Textos** sempre nos 3 idiomas (pt, en, es): um JSON por idioma em `src/content/lang/`, registrados em `index.js`; guia de tradução e plural ICU em `docs/TRADUCAO.md`.
