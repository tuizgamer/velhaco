# VELHACO v2

Roguelike de cartas sobre um tabuleiro de jogo da velha. Esta branch (`v2`) reconstrói a interface do zero. A `main` guarda o jogo que está no ar, até o lançamento desta versão.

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
