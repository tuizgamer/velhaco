# VELHACO

Roguelike de cartas sobre um tabuleiro de jogo da velha. Ligue cartas vizinhas por cor, símbolo ou número, forme linhas e formas, e faça o placar explodir em cascatas.

## Rodar

```bash
npm install
npm run dev      # jogo em http://localhost:5173
npm test         # testes do engine
npm run build    # versão final em dist/ (~12 KB gzip)
```

## Organização

- `src/engine/`: regras puras do jogo (as mesmas no navegador e no servidor)
- `src/content/`: números, modificadores e tutorial (balancear aqui)
- `src/main.js` e `src/ui/`: tela e som
- `server/`: backend SpacetimeDB (ranking, anti-trapaça, PvP no futuro)
- `docs/`: [PRD](docs/PRD.md), [arquitetura](docs/ARCHITECTURE.md) e [SpacetimeDB: setup, Maincloud e custos](docs/SPACETIMEDB.md)
- `prototype/`: o protótipo original em um único HTML
