# Como traduzir o VELHACO

Para quem traduz e não programa. Os textos do jogo ficam em `src/content/lang/`, um arquivo `.json` por idioma (`pt.json`, `en.json`, `es.json`). Nada de código para mexer, a não ser a linha do passo 3.

## Adicionar um idioma

1. Copie `src/content/lang/en.json` (ou `pt.json`) para `src/content/lang/<código>.json`. O código é o do idioma: `fr`, `de`, `it`, `pt-PT`.
2. Traduza só o que vem **depois dos dois pontos**, em cada linha. Mantenha a **ordem** e **todas** as chaves.
3. Abra `src/content/lang/index.js` e acrescente duas coisas, copiando as linhas vizinhas:
   - `import fr from './fr.json' with { type: 'json' };`
   - `fr: { nome: 'Français', dir: 'ltr', textos: fr },` dentro de `LANGS` (`nome` é como o idioma aparece em Opções, escrito no próprio idioma; `dir` é `'rtl'` para árabe e hebraico).
4. Rode `pnpm dev`. O idioma já aparece em Opções, na galeria (`/galeria.html`) e nos testes, sem mais nada para registrar.
5. Os testes (`pnpm test`) reclamam de chave faltando ou sobrando, variável trocada, plural sem `other` ou `<b>` mal fechado. Corrija até passar.
6. Confira o tamanho dos textos (veja abaixo) em Opções, na galeria e numa partida, no celular.

## O que não se traduz

- As **chaves** (o que vem antes dos dois pontos, como `"m.play"`).
- As **variáveis** entre chaves: `{n}`, `{name}`, `{score}`. Elas podem mudar de lugar na frase, mas devem aparecer todas.
- As marcas `<b>` e `</b>` (negrito). Só elas são permitidas. Mantenha-as em volta do mesmo termo.
- `T$`, os sinais `+ × = ≠` e os números das regras.

## Plural e número

Frase com quantidade usa o formato ICU:

```
"mt.left": "{n, plural, one {# livre} other {# livres}}"
```

- `n` é a variável; `#` vira o número, já com o separador de milhar do idioma.
- Escreva uma frase completa em cada categoria. `other` é **obrigatório**. As outras categorias dependem do idioma: `one`, `few`, `many`, `zero`, `two`. O teste diz quais faltam.
- `=0 {…}` vale só para o número 0 (útil em português, onde 0 conta como singular: `=0 {# livres}`).
- Dá para ter variável dentro do plural: `{n, plural, one {# de {total}} other {# de {total}s}}`.
- Número grande sozinho: `{score, number}` (1.234 em pt, 1,234 em en).
- Não é permitido mais nada do ICU (`select`, `offset`). Apóstrofo é só apóstrofo.

## Tamanho

Os botões e títulos em CAIXA ALTA (`m.*`, `shop.*`, `arm.*`, `dk.*`) têm pouco espaço e não quebram linha. Sempre que der, fique perto do tamanho do texto em inglês. O que estourar a caixa aparece na galeria e nas Opções; os testes de tela também reprovam texto que passa da caixa. Textos longos (regras, tutorial) podem ocupar mais linhas, mas teste no celular de 360 px de largura.

## Tom

A gralha, o Empate, fala curto, é malandra e fala baixo, como quem conta um segredo: "Não conta pra ninguém." Piada seca, frase de cordel, nunca grosseira nem ensinando trapaça de verdade (o público é 13+). Traduza o jeito, não palavra por palavra. Se o nome Empate virar outro, ele muda em todos os idiomas.

## Glossário

Use sempre o mesmo termo para a mesma coisa.

| pt | en | es |
|---|---|---|
| Bolas | Os | Bolas |
| Xis | Xs | Equis |
| Trapaça | Trick | Trampa |
| Molde | Mold | Molde |
| Família | Family | Familia |
| Tipo | Type | Tipo |
| Valor | Value | Valor |
| Tostões (T$) | T$ | Tostões (T$) |
| Mascate | Peddler | Buhonero |
| Velha | Old Lady | Vieja (nos textos de hoje, às vezes Velha) |
| Ladeira | Ladeira | Ladera |
| Feira sem fim | Endless Fair | Feria sin fin |
| Contraste | Contrast | Contraste |
| Coringa | Wild | Comodín |
| Limpar | Clear | Limpiar |
| Pular | Skip | Saltar |
| Jogada | Turn | Jugada |
| Descarte | Discard | Descarte |
| Fase | Round | Fase |
| Armazém | Warehouse | Almacén |
| Brechó | thrift shop | Rastro |
| Ourives | Goldsmith | Orfebre |
| Empate (a gralha) | Draw | Empate |
