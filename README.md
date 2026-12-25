# VELHACO

Roguelike de cartas sobre um tabuleiro de jogo da velha. A `main` é o jogo que está no ar, em velhaco.pages.dev.

## Rodar

```bash
pnpm install      # instalar o pnpm uma vez: npm i -g pnpm
pnpm dev          # http://localhost:5173
pnpm build        # versão final em dist/
```

Os testes (`pnpm test` e Playwright) rodam no GitHub, em cada PR.

## Organização

- `src/engine/`, `src/content/`, `src/meta/`: regras, números e progresso
- `src/som/`: efeitos e música
- `server/`: SpacetimeDB, para depois do lançamento
- `docs/PRD.md`: o documento completo do jogo
