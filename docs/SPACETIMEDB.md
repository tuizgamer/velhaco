# SpacetimeDB: setup, Maincloud e custos

Status: **o módulo está escrito** ([server/src/index.ts](../server/src/index.ts)) e passa na checagem de tipos contra `spacetimedb@2.17`, mas **ainda não rodou**: a CLI não está instalada.

## 1. Desenvolvimento local (não precisa de conta)

```powershell
# 1. Instalar a CLI (comando oficial; baixa e executa o instalador)
iwr https://windows.spacetimedb.com -useb | iex

# 2. Servidor local (deixar rodando num terminal)
spacetime start

# 3. Publicar o módulo e gerar o código de conexão do cliente
cd server
npm install
npm run publish:local        # cria o banco "velhaco" no servidor local
npm run generate             # gera src/net/module_bindings (fica fora do git)

# 4. Conferir
spacetime sql velhaco "SELECT * FROM player" --server local
spacetime logs velhaco --server local
```

### Checklist do primeiro teste local
- [ ] `spacetime publish` aceita o módulo, inclusive importando `src/engine` de fora da pasta `server/`. Se o empacotador não aceitar, copiar o engine para dentro de `server/` num passo de build.
- [ ] `onConnect` cria o jogador anônimo.
- [ ] `submit_run` com uma partida real é aceito; com uma ação forjada é recusado.
- [ ] Desafio diário: o segundo envio no mesmo dia é recusado.
- [ ] O dono consegue ler as tabelas privadas (`game_run`, `event`) via `spacetime sql`.

## 2. Publicar na nuvem (Maincloud): só quando outras pessoas forem jogar online

**O que é preciso:**
| Item | Quem faz | Observação |
|---|---|---|
| CLI instalada | quem publica | mesmo comando da seção 1 |
| Conta SpacetimeDB | o dono do projeto | `spacetime login` abre o navegador; entra com o GitHub. O acesso fica salvo na máquina |
| Nome do banco | decidir juntos | `velhaco`, se estiver livre (os nomes são globais na Maincloud) |
| Publicar | quem tem o login | `cd server && npm run publish:cloud` |
| Cliente apontando para a nuvem | dev | URI `https://maincloud.spacetimedb.com` + nome do banco, numa variável de ambiente do Vite (`VITE_STDB_URI`, `VITE_STDB_DB`) |

**Regras de segurança:**
- **Nunca** colocar token, senha ou o arquivo de login da CLI no git, no chat ou no código do jogo.
- O banco pertence a quem fez `spacetime login` na hora do primeiro `publish`. Usar a conta do projeto (não uma pessoal) se mais gente for administrar.
- Mudanças que quebram tabelas exigem `spacetime publish --delete-data` (apaga os dados) ou uma migração. Em produção, sempre migrar.

## 3. Custos

### Planos (página oficial de preços, consultada em 05/12/2026)
| Plano | Preço | Crédito mensal | Observações |
|---|---|---|---|
| **Maincloud Free** | US$ 0 | 2.500 TeV | ≈ 3 milhões de chamadas de função, ≈ 12,5 GB de tráfego de saída, ≈ 1 GB de armazenamento. **Pausa o banco após 1 semana sem uso** (volta sozinho em menos de 1 s na próxima conexão) |
| **Pro** | US$ 25/mês | 100.000 TeV | Paga o excedente por uso; não pausa |
| **Team** | US$ 250/mês | 250.000 TeV | Não sabemos se já está disponível; as fontes divergem |

TeV ("energia") é a unidade de cobrança: soma CPU das funções, tráfego de saída e armazenamento. As equivalências acima (3 mi de chamadas etc.) vêm da página de preços e de análises de terceiros. **A cobrança mudou em dez/2025: confirmar em https://spacetimedb.com/pricing antes de publicar.**

### Estimativa de consumo do VELHACO
Premissas: 5 partidas por jogador por dia; um envio de partida = 1 chamada e ≈ 2 KB de replay; telemetria agrupada em 1 chamada por partida.

| Cenário | Chamadas/mês | Armazenamento novo/mês | Plano |
|---|---|---|---|
| 50 jogadores/dia (amigos, alunos) | ≈ 15 mil | ≈ 15 MB | **Free com folga** |
| 500 jogadores/dia | ≈ 150 mil | ≈ 150 MB | Free (o armazenamento enche 1 GB em ~6 meses) |
| 5.000 jogadores/dia | ≈ 1,5 milhão | ≈ 1,5 GB | Pro (US$ 25/mês) |
| PvP: cada partida ≈ 20 chamadas | + 20× por partida PvP | pequeno | avaliar quando lançar |

### Como ficar no plano grátis por mais tempo
1. **Telemetria em lote:** um `log_event` por partida (lista de eventos), não um por toque.
2. **Assinar pouco:** o cliente assina só o ranking do dia/top 50, não a tabela `score_entry` inteira. O tráfego de saída é o que mais pesa.
3. **Podar replays antigos:** manter `actions` só das partidas do top e dos últimos 30 dias; das outras, guardar só a pontuação.
4. **Pausa semanal:** no plano grátis o banco dorme depois de 7 dias sem uso. Não é problema: a primeira conexão o acorda em menos de 1 s.

### Outros custos do projeto
| Item | Custo |
|---|---|
| Hospedagem do jogo (Cloudflare Pages) | R$ 0 |
| Endereço `velhaco.pages.dev` | R$ 0 |
| Domínio `.com.br` (registro.br) ou `.com` (Cloudflare) | ≈ R$ 40/ano ou ≈ US$ 10/ano (opcional) |
| Painel admin atrás do Cloudflare Access | R$ 0 até 50 usuários |
| **Total para lançar para amigos** | **R$ 0** |

## 4. Próximos passos (em ordem)
1. Instalar a CLI e rodar a seção 1 (checklist).
2. `src/net/`: conectar o jogo (login anônimo, enviar a partida ao terminar, tela de ranking, apelido).
3. Desafio diário no menu.
4. Publicar na Maincloud (seção 2) e o jogo no Cloudflare Pages.
5. Painel admin ([ARCHITECTURE.md](ARCHITECTURE.md#painel-admin-fase-2-planejado-ainda-não-construído)).
