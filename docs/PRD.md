# VELHACO: documento completo do jogo (PRD para o recomeço)

Versão 1.0 · 18/12/2026 · Baseado na v0.15.0 (`C:\dev\velhaco`)

Este arquivo basta para recomeçar o projeto do zero: traz a história, as regras com todos os números, as regras de negócio, as telas, a direção de arte, a técnica e o plano. As regras foram conferidas no código da v0.15.0, e não só nos documentos antigos.

**Como ler as marcas**

| Marca | Significado |
|---|---|
| ✅ | Já existe e funciona na v0.15.0 |
| 🔧 | Já existe, e recomendo mudar no recomeço |
| 🆕 | Criado neste documento. Vale depois do seu ok |
| ⏳ | Fica para depois do lançamento |

**Regra de marca:** nomes de outros jogos só aparecem em documentos, como referência de mecânica. Nunca no jogo, no código, na arte ou na divulgação.

---

## 0. Perguntas para você

**Todas respondidas em 18 e 19/12/2026.**

| # | Decisão |
|---|---|
| 1 | **Estilo:** tinta e cordel (Rota B) |
| 2 | **Código:** copiar as regras, os textos e os testes; refazer só a interface, em projeto novo |
| 3 | **História:** a Feira do Risco, as 7 letras e a Dona Risca como chefe final |
| 4 | **Cada carta na mesa é uma jogada** e pontua na hora, sem desfazer. São 12 jogadas por fase. O carimbo bate sozinho ao pontuar, e Pular não gasta jogada. (Decidido em 19/12/2026, depois de testar a versão em que o carimbo fechava a jogada) |
| 5 | **Trapaças:** o jogador reordena no Mascate |
| 6 | **Cascata:** testar a reposição da §13.1 nos blocos cinza, começando pelo celular |
| 7 | **Primeira tela:** a partida. O celular vem primeiro |
| 8 | **Online:** depois do lançamento, com as respostas da §18 |
| 9 | **Baralho de 54 cartas fixas** (§10) e cartas aprovadas (§16.5) |
| 10 | **Gralha** como guia e Mascate (§4.1), giz é o jogo falando (§16.3), componentes do campo (§15.1) |
| 11 | **Fase e Tostões** na plaquinha; **mapa e ajuda** num caderninho no canto. (Substituída pela decisão 16: tudo a giz na pedra) |
| 12 | **Revisão de UX no celular em pé (20/12/2026):** estudos em `referencias-design/estudo_ux-ui_mobile/`. Uma tela por vez, começando pelo **Menu inicial**; o mock `menu-inicial-novo.jpeg` está aprovado como arte. Deitado e computador reaproveitam as peças que servirem e ganham rodada própria depois |
| 13 | **Letras (20/12/2026), substitui a §16.6:** Fraunces 700 em títulos e botões principais (e 500 no texto da folha da Escolha do baralho, desde 24/12/2026); Nunito 400/600 e itálico no texto, nas falas e nos menus; Zilla Slab 700 com `tabular-nums` nos números, preços e T$. Todas OFL, servidas pelo próprio site (nunca pelo Google, por causa da CSP). **Giz (22/12/2026):** tudo o que é escrito a giz usa a Scapholene, escolhida pelo usuário; a licença deixa usar e distribuir, mas não modificar o arquivo. O 0 e o 1 vêm da Nunito itálica, porque os dela se leem como Ø e 7. Texto a giz com menos de 20 px fica na Nunito, porque o traço é fino |
| 14 | **Partida no celular em pé (20/12/2026):** o botão principal de todo quadro (Continuar, Continuar partida, Entendi, Ir ao Mascate) é a placa de couro do menu: couro = seguir em frente. As Dicas na mesa (sinais e pontos nas casas vazias ao escolher uma carta) começam desligadas e se ligam no quadro de pausa. Música: o Forró da Feira nos menus, no mapa e nos eventos; o Repente da Velha nas fases contra Velha; o tema calmo no Mascate, na montagem e na recompensa |
| 15 | **Celular só em pé (21/12/2026):** no celular o jogo fica sempre em pé; não existe layout de celular deitado. Deitado (aparelho de toque, paisagem, menos de 600 px de altura) mostra por cima um quadro "Vire o celular para jogar em pé", e o jogo segue por baixo, sem perder estado. A tela cheia e o app instalado travam em pé só no celular (decisão 39). O computador segue deitado. Substitui o parágrafo "Celular deitado" da §15.2 |
| 16 | **O campo é o chão da rua (22/12/2026, VEL-119):** a partida sai da mesa de madeira e vai para as pedras da rua da Feira, com tudo escrito a giz e sem placa em volta de cada informação. Imagem aprovada: `referencias-design/campo-ideias/01b-chao-da-rua-novo.jpeg`; chão vazio: `01c-chao-vazio-novo.jpeg`. Regra para todas as telas: **madeira fora da partida** (Título, menu, Caderno, Opções, Regras, escolha do baralho, Armazém, montagem, Desafios, recompensa), **pedra dentro dela** (partida, mapa, Mascate, eventos, vitória e derrota). Tabuleiro e cartas sempre retos, vistos de cima. Vale para o celular em pé e para o computador, cada um com a imagem dele. A luta contra Dona Risca terá o campo dela (§9.3), e outros campos serão vendidos por Tostões (§20.4) **Cada item fica na posição que tem na imagem aprovada, com erro de até 5% da tela: a 01b no celular em pé e, no computador, a `01f-rua-computador-novo.jpeg` (22/12/2026, §15.3; substitui a 01d).** As pedras de baixo são só pintura do fundo: Descartar e Baralho são texto escrito nelas, e a pedra do Descartar inteira é a área de toque. Sem mãos da Velha na partida, no celular e no computador. A letra a giz é a Scapholene (decisão 13). **Tela aprovada em 22/12/2026.** A faixa acima da mão fica vazia: a frase "Escolha uma carta e depois uma casa." aparece até a 1ª carta da partida e some; escolher uma carta não escreve a explicação dela (fica no Caderno e no Armazém), a não ser em carta de ação ou especial que o jogador **ainda não jogou** neste aparelho: aí sai uma linha curta (`uso.<id>`), até ele jogar a primeira. Só a conta dos pontos e os avisos de jogada impossível usam a faixa |
| 17 | **A explicação do tutorial é uma lousa na rua (23/12/2026):** o Pitaco aponta para um cavalete de giz largo, no lugar da folha de papel. Vale para o celular e o computador. Imagens: `campo-ideias/tl-a-celular-novo.jpeg`, `tl-a-computador-novo.jpeg` e, com texto comprido, `tl-3-computador-novo.jpeg`. Título e texto alinhados à esquerda; no desenho, as cartas ficam dentro das casas. Botões e progresso: decisão 22 |
| 18 | **Sistema de design (23/12/2026):** as regras que as telas aprovadas já seguem estão reunidas na §16.3. Tela nova parte dela |
| 19 | **Papel, moeda, giz e letras na rua (23/12/2026):** (a) Pausa, Regras e Extrato da fase continuam em **papel**, porque o jogador tira uma folha para anotar durante a partida, mas sem couro, com o botão principal em tinta dentro da própria folha e com o tamanho próprio de cada tela; (b) título a giz no que é pedra ou lousa, Fraunces no que é letreiro (MASCATE e o toldo); (c) **uma moeda só**, um objeto físico de latão, que na partida fica pousada no chão; (d) um tom de giz só, com três forças por transparência; (e) texto de pelo menos 18 px no computador. Regras na §16.3. **Muda a decisão 14:** nos quadros da partida, a placa de couro sai |
| 20 | **Botões do Mascate (23/12/2026, VEL-134):** o jogador perdia a compra porque comprar, rerrolar e seguir eram três tábuas iguais. Agora cada ação é um objeto da cena: comprar e vender = etiqueta grande de papel, embaixo à direita, que só existe com algo escolhido; seguir = giz na pedra, embaixo à esquerda, e diz SEGUIR SEM COMPRAR enquanto não houve compra; rerrolar = etiqueta pequena na caixinha do Pitaco. **Rerrolar também pede confirmação:** o 1º toque explica na lousa o que muda e quanto custa a próxima vez; o 2º, na etiqueta grande, vale. O Mascate continua com 3 Trapaças + 1 Molde. Imagem aprovada: `referencias-design/campo-ideias/ms-botoes-a-computador-novo` |
| 21 | **Logo, Título e menu novos (23/12/2026, VEL-135):** (a) logo a giz (`lg-final-novo`), sozinho no menu; (b) Título com o logo 7C, o Pitaco dentro do O, e a feira longe, escura, com luzes fracas. **O 7B nunca é usado**; (c) no toque, o Pitaco pisca e grita, a tela escurece e vem o menu; (d) menu de folhetos de cordel presos a um barbante (`mn-3`), no computador e no celular; (e) CONTINUAR, JOGAR e Nova partida aproximam a câmera da gravura da feira, a tela escurece e vem a tela seguinte. O escurecer dura 1,5 segundo nas duas passagens. Animações rápidas: escurece bem mais depressa. Aparelho com movimento reduzido: a câmera não anda, mas a tela escurece e o Pitaco pisca. Todo tempo de animação fica numa tabela só (`src/telas/tempos.js`) e muda pelo menu DEV. Imagens: `referencias-design/logo-e-menu/`. Substitui o Caderno aberto (item 14 da §16.9) e o baú (item 31) |
| 22 | **Botões e progresso do tutorial (23/12/2026, VEL-136):** as tábuas saem do chão. (a) Na lousa, as ações são a giz e ficam dentro dela: SEGUIR = faixa cheia de giz com letra escura, no pé à direita; Voltar = texto a giz, no pé à esquerda; Pular capítulo = texto no alto à direita, longe do polegar. (b) O progresso conta passos, não só capítulos: ✓ no capítulo feito, uma barra que enche a cada passo no atual e um anel em cada um que falta, na lousa e no bilhete (no bilhete, com metade da largura). Ao rever um capítulo só, aparece apenas a barra dele. (c) Voltar leva à **lousa anterior** e zera os pontos do treino. (d) No campo, o Pitaco fica grande: no computador, de pé no bilhete, na pedra do Extrato, que some durante o treino; no celular, com a cabeça para fora do papel. (e) A faixa da conta sai do treino, porque a fala já diz a conta. Aprovado na prévia, sem imagem nova |
| 23 | **Versos das cartas (23/12/2026, VEL-137):** cada baralho tem o próprio verso, e o do Inicial é o Clássico. Um verso equipado no Tipógrafo vale para todos. O losango pintado no monte do campo vira verso extra. Extras novos, vendidos no Tipógrafo: Losango, Pitaco, Carranca, Chita, Bandeirinhas, Calçadão, Sanfona, Cata-vento, Pião, Carrossel, Lampião, Caju, Fuxico, Boi-bumbá e Tampinhas (T$40 a T$150, §11.5). Na **primeira vitória** sobre Dona Risca, o jogador também escolhe **de graça 1 entre 3 versos sorteados** entre os que estão à venda e ele ainda não tem, além do Risco. Os 8 atuais são refeitos em 3:4. São 28 versos ao todo, no jogo desde 23/12/2026 (`referencias-design/versos/`) |
| 24 | **Escolher antes de confirmar (23/12/2026):** no Caminho da Feira e no Evento nada vem marcado, e a placa de confirmar fica apagada e escura até o jogador tocar numa opção (com uma opção só, ela já vem marcada). O mouse em cima mostra o contorno de giz. A **ajuda de campo** (onde a carta cabe, sinais e pontos) nasce desligada e se liga na Pausa; no tutorial ela aparece sempre |
| 25 | **O couro sai do jogo (23/12/2026, VEL-140):** o botão principal é feito do material onde ele está. No **papel**, a faixa de tinta preta da Pausa; na **lousa**, a faixa de giz; na **barraca da rua**, a tábua acesa. A placa de couro com selo sai de todas as telas, também fora da partida (menu, escolha do baralho e as demais). **Muda a decisão 14** e a tabela dos dois lugares da §16.3 |
| 26 | **Menu, escolha do baralho, Abertura e avisos (24/12/2026, VEL-140):** tudo na parede do menu, com tábua, barbante, prendedor, papel e tinta. (a) **Menu:** no folheto do centro, a fase vem impressa acima da gravura; embaixo, CONTINUAR em tinta cheia e NOVA PARTIDA menor, em contorno. Sem partida salva fica só JOGAR, sem a fase. TUTORIAL sai do menu: começa sozinho depois da Abertura e continua em Regras e Opções. (b) **Escolha do baralho:** cada baralho é um folheto no barbante, e os trancados ficam amarrados com cadeado. Setas e bolinhas passam entre eles: uma bolinha por baralho no celular; no computador, por página de 6, e só quando há mais de 6. As opções ficam numa folha em três partes: em cima, fixos, o leque de cartas, o nome e a regra; no meio, as opções, espalhadas no espaço livre; embaixo, fixo, JOGAR em tinta. Quando o meio não cabe, só ele rola, com uma barra de tinta (o risco duplo em pé e uma pincelada). (c) **Abertura:** a história é um folheto com gravuras em preto e creme, o próximo aparece na beirada da direita e o que já passou, na da esquerda, atrás do lampião. (d) **Avisos** ("Abandonar a partida?" e "As regras mudaram"): a folha rasgada da Pausa, com o fundo bem mais escuro que o da Pausa. Em "Abandonar", NÃO em contorno e SIM cheio. Imagens em `referencias-design/telas-fora-da-partida/` |
| 27 | **Desafios e Opções na parede (24/12/2026, VEL-141 e VEL-143):** (a) **Desafios da Velha:** uma Velha por página, com gravura em preto e creme, como a Abertura (ideia vd-c). A gravura respeita a cor da pele de cada uma. A Velha vencida ganha o selo de cera; a história dela fica só no Caderno; Dona Risca é um quadro todo preto até o jogador ter as 6 letras. (b) **Opções:** Efeitos e Música numa barra de pincelada com a bolinha de latão e um só contorno de tinta preta; Idioma, Animação, Ajuda de campo, Vibração e Manter a tela acesa (só no celular, onde o aparelho permite; ligadas de fábrica) e Tela cheia; Tutorial, Meu progresso (copiar, trazer de volta, apagar) e Sobre o jogo (rever a Abertura, instalar, créditos, versão; a linha Privacidade começa provisória, decisão 28; Relatar um problema fica para depois, VEL-144). Saem o botão Som, o botão Regras e as porcentagens. A escolha em Animação vale mais que o pedido de menos movimento do aparelho. Letra, botões e espaços se ajustam sozinhos ao tamanho da tela. (c) **Topo das telas na parede:** no computador, o título fica no centro e o voltar à esquerda, na mesma linha, também na Escolha do baralho e nos Desafios, onde houver espaço. No celular, a folha pode cobrir o lampião, e o barbante passa na frente dele |
| 28 | **Retoques e baralho à mostra (24/12/2026, VEL-145 e VEL-146):** (a) **Botões de tinta:** ao passar o mouse ou focar, o de contorno ganha hachura e o preto acende em dourado. (b) **Faixa do começo da fase:** 2 segundos na tela. (c) **Volume:** de 5 em 5. (d) **Selo da Velha vencida:** o símbolo de cada uma vem gravado na cera, sem texto embaixo. (e) **Sobre o jogo:** o texto que abre em Créditos e Privacidade fica recuado e em sépia; a Privacidade é provisória até a revisão jurídica (VEL-80). (f) **Ver o baralho:** tocar no monte abre a folha com duas abas, "Todas as cartas" e "Ainda no monte"; só mostra, nenhuma regra muda, e no tutorial o monte não abre. As duas abas ficam (confirmado em 24/12/2026), sem barra de rolagem à mostra. (g) **Botão da Velha já vencida:** REVANCHE no lugar de ENFRENTAR |
| 29 | **Placar, Mesa de montagem e Armazém (24/12/2026, VEL-147, VEL-148 e VEL-152):** (a) **Placar da partida:** uma lousinha com moldura de madeira inteira. De cima para baixo: ☰, ?, fase e saldo; os pontos grandes e "de" a meta; a barra a giz; e, na fase de Velha, o nome dela e a regra. Dentro da lousinha a letra é impressa a giz; no chão continua a letra de giz à mão. No celular, a mesa preta da Dona Risca já é o quadro: ali a lousinha não entra, para não tapar as mãos dela. (b) **Tampinhas:** o lugar delas é talhado no chão em todas as Velhas, como no campo comum; na mesa da Dona Risca (celular), que não é chão, é desenho de giz. (c) **Mesa de montagem:** o caminho se vê, sem instrução numerada nem setas: suas cartas, o folheto com a carta escolhida, o baralho com o espaço de destino tracejado. Uma frase curta explica o resto. (d) **Armazém:** folheto na parede, com o símbolo à tinta de cada vendedor nas abas (no celular, só o símbolo; o nome é o título logo abaixo), o verso de cada baralho saindo de trás do livrinho, a escolha num folheto pintado e a confirmação ali mesmo. O Ourives separa a vitrine do dia e a fusão. Há um atalho para a Mesa. (e) **Sem saldo:** no lugar do botão de compra entra "Faltam T$ n" em vermelho, sem cara de botão, em todas as compras do jogo. (f) **Objetos do campo que se mexem (VEL-149):** todo campo tem um, e ele reage ao toque: chaleira (Gelo), velas (Eclipse), despertador (Apressada), bacia (Desbotada) e pano de giz (Dona Risca, só no computador) são objetos inteiros; o lápis (Reta), as luvas (Ladra) e o caixote de milho (fase sem Velha) continuam os desenhos de antes e só ganham o efeito em volta. Só enfeite; quietos com a animação desligada. (g) **Ajustes do usuário (24/12/2026):** na fase de Velha, no celular, os pontos e a regra ficam em duas colunas, na lousinha e na mesa da Dona Risca, e a barra fica logo abaixo dos pontos. Os descartes saem do lado de JOGADAS: número à esquerda do saco e riscos à direita. No Armazém, o escolhido abre um leque de cartas atrás dele e o nome fica sobre uma pincelada de tinta, sem retângulo; no computador, o folheto tem sempre o mesmo tamanho; "Montar baralho" fica embaixo do folheto; a pergunta de compra não repete o nome. O Tipógrafo tem as abas Versos e Campos, orelhas de papel presas atrás do folheto, e os versos passam em páginas, com setas e bolinhas. Nomes vizinhos nunca se encostam: em janela de computador menor que 1240×690 a grade tem 3 colunas e mais páginas (6 versos por página, não 8), e nome com palavra de 10 letras ou mais usa letra um pouco menor, sem descer do tamanho mínimo |
| 30 | **Recompensa e Regras na parede (24/12/2026, VEL-142):** (a) **Recompensa à espera, no menu:** sai a pílula em cima da gravura. O Pitaco, no barbante, traz no bico **uma carta virada**, presa pela quina, com o lacre da Velha vencida e sem nada escrito (arte: `pitaco-segurando-carta`); tocar nele ou na carta abre a Recompensa (sobre a mesa da Feira, na gravura, ela ficava escondida; em leque de três, com o rótulo, parecia solta). (b) **Recompensa:** composição rc-a. As 3 cartas (ou versos) penduradas no barbante; a folha traz a gravura da Velha com o lacre, o nome e o efeito da carta tocada e o LEVAR em tinta, apagado até escolher. No computador, a folha pende inclinada, junto com o barbante. (c) **Regras:** folha pendurada com quatro abas a tinta (Aprender, Como jogar, Formas, Feira), textos em seções curtas e VER O TUTORIAL fixo no pé. As abas fechadas têm a mesma pincelada, em cinza bem claro, para o nome não se misturar com o texto. (d) **Computador:** o barbante grosso dos Desafios vale para todas as folhas penduradas, mais perto do título, e no Armazém e na Mesa a tampinha de voltar sai de cima do tronco. (e) **Lousinha da partida:** sai a linha acima do nome da Velha. |
| 31 | **Caderno, a última tela na parede (24/12/2026, VEL-153):** desenho cd-b (`cd-b-celular-novo` e `cd-b-computador-novo`): uma **caderneta** pautada, costurada em cima, pendurada no barbante, com as abas História, Números, Conquistas e Compêndio **embaixo**, perto do dedo. (a) **Vira a página em vez de rolar**, com setas, bolinhas e arraste. (b) **Letra de mão: Kalam**, só no que está escrito dentro do Caderno. (c) **O saldo sai**; as estatísticas de T$ guardados, ganhos e gastos ficam em Números. (d) **As Velhas vencidas aparecem no retrato colorido**, em foto colada com fita: é o lugar onde o jogador vê cada uma inteira. As que faltam são só um esboço a lápis. (e) **Cada parte tem um subtítulo** (Geral, Recordes, Comuns, Ações…) sozinho no alto da página, com a contagem à direita; o que é dela fica todo embaixo, e parte nova começa em página nova. No computador, as duas colunas são **duas folhas**: a pauta para no meio, e uma lista nunca se parte entre elas. (f) **As abas são do caderno:** a fechada sai de trás das folhas, e a aberta é a própria página, que desce por cima da beirada. |
| 32 | **Animações da jogada e das vitórias (24/12/2026, VEL-48 e VEL-154):** (a) **Cada forma conta na ordem da conta:** os sinais entre as cartas são riscados um por vez, depois aparecem fichas, multiplicador e resultado, os pontos batem na casa e o placar sobe até eles. Dura 0,9 s. (b) **O giz corta toda forma** logo depois da conta (0,6 s) e com mais calma na que fecha a fase (1,1 s); só depois vem o Extrato. **Sem fundo branco nem preto atrás das cartas:** elas só baixam um pouco a luz, e quem chama a atenção é o giz e a conta. (c) **Velha vencida:** o lacre bate no cartaz dela quando a Recompensa abre, uma vez por Velha, com uma batida seca e baixa. (d) **Recompensa:** a carta levada se solta do prendedor, vira e desce para a coleção; ela é guardada antes da animação. (e) **Caderno:** a letra nova é carimbada, e a foto da Velha é colada com as fitas e o lacre, só na 1ª vez em que a caderneta mostra aquela Velha. (f) **Mascate:** a tampinha comprada voa da asa até o lugar dela e uma moeda sai do saldo; o Molde, que não ocupa lugar, só gasta a moeda. (g) Na partida, um toque pula e a animação rápida leva metade do tempo; fora dela, (c) a (f) só aparecem na velocidade normal. Com movimento reduzido ou sem animação, nada disso aparece. (h) **Sem suspense de prêmio e sem chuva de moedas** (público 13+). |
| 33 | **A cena viva e a tela cheia (24/12/2026, VEL-154):** (a) **Pitaco no menu:** pisca sozinho a cada 6 s; tocado, pisca e abre o rabo em leque (16 quadros, 0,9 s). Com recompensa no bico, o toque abre a Recompensa, e no computador ele reage ao mouse. (b) **Pitaco na partida:** é a mesma ave do menu, pousada na pedra das jogadas, só no computador (no celular não há lugar para ela). Pisca sozinha e pula na **jogada grande**: uma forma que vale 1/4 da meta ou mais, ou a que fecha a fase. (c) **Mapa:** o giz risca o caminho do prato vencido até a próxima fase quando o mapa abre; os trechos já andados ficam riscados. (d) **Cenário:** a chama do lampião treme na parede, o barbante se mexe e os folhetos do menu balançam de leve. As folhas de leitura não se mexem. (e) **Tela cheia** também no Título, na Abertura e na lousa do tutorial, com a tampinha no alto à esquerda, como no menu. No campo do tutorial ela segue na Pausa. (f) **Som do Caderno:** virar a página ou trocar de aba soa como folha, o mesmo som dos folhetos do menu, sem a nota do botão. Nada disso anda com o movimento reduzido |
| 34 | **Sons medidos (24/12/2026, VEL-158):** (a) **Volume pela importância,** medido som por som (§15.9): vitória e derrota no alto, depois pontos, lacre e moeda, depois a jogada, e o toque comum embaixo. (b) **Voz do Pitaco:** as 10 vozes na mesma altura (antes havia 10 dB entre elas) e com barra própria nas Opções; na Pausa, Efeitos cala as duas coisas. (c) **Som próprio** para escolher carta, descartar, giz que corta a forma, giz no mapa e partida vencida. (d) **Variações:** nunca a mesma duas vezes seguidas; o que não é melodia ainda muda um pouco de tom. (e) **Um som por toque:** se a ação tem som, o toque comum não toca junto. A cascata sobe pelas notas da música |
| 35 | **Campos à venda (24/12/2026, VEL-120):** o Tipógrafo vende três campos, só enfeite e sem desbloqueio antes: Lousa da feira T$150, Pano do camelô T$200 e Folheto de cordel T$250. Uma compra vale para celular e computador. O campo comprado aparece só nas fases sem Velha, porque cada Velha mantém o chão dela. Tabuleiro, cartas e botões ficam no mesmo lugar em todos; placar, lugar das tampinhas e objeto animado são próprios de cada campo: Lousa, círculos de giz e apagador que solta pó; Pano, anéis bordados e radinho que solta notas; Cordel, lampiões de querosene na corda e lua que acorda as estrelas. No Cordel do celular, os lampiões ficam mais espaçados e a feira, menor, para nada cobrir o tabuleiro; no Pano do computador, as tampinhas sobem para dar lugar ao radinho. |
| 36 | **Ver de perto (25/12/2026, VEL-162):** tocar na arte do folheto de informações abre uma janela escura. No baralho (Armazém e Escolha do baralho, também trancado), todas as cartas dele, grandes: uma de cada desenho, sem repetir. No verso (Tipógrafo), o verso grande no meio da tela. Uma lupa no canto da arte avisa que dá para tocar; fecha no botão, no Esc ou no fundo. |
| 37 | **Passivas (25/12/2026, VEL-160):** o verso continua só enfeite; a passiva é uma escolha separada, **uma por partida**, na linha "Passiva" da Escolha do baralho, e fica lembrada. Vale em todos os modos: normal, Ladeira, Feira sem fim e Desafios (no futuro desafio diário, não). Cada uma abre com uma conquista: **Troco miúdo** (vencer as 8 fases): começa com T$2 a mais. **Carta na manga** (as 6 Velhas): +1 descarte nas fases com Velha. **Toco de giz** (Dona Risca): +1 jogada na fase 8. **Boa conversa** (degrau 8 da Ladeira): 1 rerrolagem grátis por partida, que não encarece a próxima. **Pechincha** (fase 12 da Feira sem fim): a 1ª compra custa T$2 a menos, no mínimo T$1. Trancada é um círculo pontilhado com o que falta fazer, **nunca cadeado**. A escolhida aparece na Pausa, a liberada é avisada no fim da partida, e o tutorial ganha uma linha em "Fora da partida". |
| 38 | **Mais três campos à venda (25/12/2026, VEL-163):** Cajueiro, Barco da carranca e Quintal do pião, **T$200 cada**, com as mesmas regras da decisão 35. Cajueiro: placar numa folha gigante, castanhas no lugar das tampinhas, gravetos no tabuleiro, e dois cajus que balançam e soltam folhas e uma castanha. Barco: placar na escotilha, anéis de corda, tinta de barco, e a carranca, que arregala os olhos quando a água espirra. Quintal: placar na pipa, buracos de bola de gude, riscos na terra, e o pião, que gira e risca um círculo. No Tipógrafo, a aba Campos tem páginas de 4 no celular e mostra os 7 de uma vez no computador largo; o da Dona Risca é o último. Sanfona, Calçadão e Parque à noite ficam para depois (VEL-164). |
| 39 | **iPad e tablets (25/12/2026, VEL-165):** em pé (tela mais alta que larga) usam o desenho do celular; deitados (900 × 600 ou mais), o do computador. Só o celular trava em pé: o tablet gira à vontade, sem perder a partida (muda a decisão 15). O tablet não é um celular esticado: letra de leitura com 18 px ou mais, folhas, cartas e Pausa crescem com a tela, e a cena pintada vai até a borda. O destaque de mouse só vale onde há mouse. No Armazém em pé, as abas trazem o desenho e o nome. As cenas têm imagens próprias para tablet, que continuam a mesma pintura até a borda (VEL-166, 10 imagens: em pé 4:5 e deitado 5:4); a cena de sempre fica por cima, no mesmo lugar. O Evento em pé segue com a barraca do celular |
| 40 | **Versão 1.3 (25/12/2026):** é a versão oficial do jogo, com os campos à venda, as passivas e os tablets (decisões 35 e 37 a 39). "Sobre o jogo" mostra a versão do jogo, que fica no `package.json`. A das regras (`ENGINE_VERSION`, 1.19.0) é outra: serve às partidas salvas e não aparece na tela. |
| 41 | **Fauna e Espaço à venda, e a Cadeia alimentar (25/12/2026, VEL-94 e VEL-127, versão 1.4.0, regras 1.20.0):** (a) **Preços no Baralheiro:** Fauna e Espaço T$100 cada; Monocromo e Numerólogo baixam de T$60 para T$50. Sai o "Em breve". (b) **Cadeia alimentar, a regra da Fauna:** quando uma forma pontua, o carnívoro come cada herbívoro de Valor menor encostado nele, dentro da mesma forma. Soma os Valores das presas **+30 Bolas**, um bônus só por forma. Vale em toda forma, inclusive no Contraste. Na Velha Reta, a diagonal não conta. A conta mostra "Cadeia +n", e as Regras da partida explicam. Só com o Valor da presa, a regra rendia 3,5 Bolas e ninguém notaria; o +30 é o mesmo número do Alinhamento e do Contraste. (c) O Alinhamento aparece no Compêndio desde o começo. |
| 42 | **O nome próprio e os capítulos das Velhas (25/12/2026, VEL-159, versão 1.5.0):** na 1ª vitória, o Caderno passa a chamar a Velha pelo nome próprio, grande, com o nome do jogo embaixo (Dona Geada / Velha do Gelo). Cada uma das seis, e também Dona Risca, ganha uma 2ª folha com dois capítulos: o **2** abre com **3 vitórias** contra ela, e o **3** ao vencê-la com **2 baralhos diferentes** (o Inicial e o Caos bastam). Nada de história atrás de compra. O capítulo fechado diz o que falta e quanto já foi feito. As vitórias antigas contam; os baralhos contam a partir desta versão. "Apagar meus números" não fecha capítulo já aberto. Os capítulos de Dona Risca foram aprovados no mesmo dia: não falam do giz, para valer nos dois finais. Os nomes próprios são iguais nos 3 idiomas, como Dona Risca e Pitaco |
| 43 | **Baralho Fé, o presente da 1ª vitória (25/12/2026, VEL-167, versão 1.6.0, regras 1.21.0):** (a) **Não se compra.** Na primeira vitória, o Pitaco entrega no menu o baralho, o verso e o campo, juntos. Quem já venceu também recebe. (b) **Arte:** vitral desenhado a tinta, 40 cartas fixas (10 santos, 10 luzes, 10 igrejas e 10 festas). O número dos santos segue o calendário: nenhum vale mais que outro. Jesus adulto, hóstia e cruz não são carta. (c) **Vela acesa:** a carta de luz não sai do tabuleiro na 1ª vez que pontua. Fica na casa e pode entrar em outra forma; na 2ª vez, sai. A carta escurece e o símbolo perde a chama. (d) **Metas +15%,** como o Caos: no protótipo, o robô com loja vencia 25,0% sem isso. No jogo, vence 17,3% (Inicial 16,0%; 400 partidas). (e) **Carta (26/12/2026):** borda creme, fina e de uma peça só, com um leque para o número e outro para o símbolo; **sem a segunda linha fina por dentro,** que competia com os dois. A cor da Família vem do vitral e do número de cordel. Símbolos: santo, vela, igreja e violão. |
| 44 | **Os Moldes aparecem na partida (26/12/2026, VEL-168):** antes, o nível só se via no Mascate e no Banco. Agora há **uma tampinha só, azul esmaltada**, fora das 5 vagas, na pedra vizinha da bandeja: à direita dela no celular, logo abaixo no computador (no Folheto de cordel do celular, embaixo do último lampião). (a) O número é a soma dos níveis; sem Molde, nada aparece. (b) Tocar abre a lista: forma, nível e o que cada uma ganha. (c) Quando um Molde vale na jogada, ela acende como as Trapaças, sem etiqueta de valor. (d) A tampinha do Molde é azul também no Mascate e no tutorial. **Recusado:** desenhar as formas a giz ao lado do tabuleiro, porque enche um campo que já tem muita informação |

**Antes de codificar, as artes são aprovadas por imagem.** Nada de montar arte por código sem pedido.

---|---|---|
| 1 | **Estilo** | ✅ Respondida: **Rota B**, tinta e cordel |
| 2 | **Código:** reescrever tudo ou levar as regras prontas? Ver §17 | **Refazer toda a interface e copiar o `engine/`, o `content/` e os testes.** O problema está na tela, não nas regras: elas são separadas da tela, têm testes e não dependem do visual |
| 3 | **História:** aprova a Feira do Risco, as 7 letras e a Dona Risca como chefe final? Ver §3 a §5 | Sim |
| 4 | **Fim da jogada:** hoje ela fecha sozinha na 2ª carta. Passa a fechar só quando o jogador carimba? Ver §13 | **Sim.** Ele vê a conta pronta, pode desfazer as 2 cartas, e o carimbo vira o gesto forte do jogo |
| 5 | **Ordem das Trapaças:** o jogador pode reordenar no Mascate? Ver §13 | **Sim.** A ordem chega a mudar a pontuação em 58%, e hoje ele não controla isso |
| 6 | **Cascata:** hoje ela quase não acontece. Testar a "reposição", em que cada forma derruba as 2 próximas cartas do baralho? Ver §13.1 | **Sim,** nos blocos cinza, antes da arte, porque muda o que aparece na tela |
| 7 | **Primeira tela a desenhar** | **A partida, no celular em pé e no computador ao mesmo tempo.** O menu vem depois |
| 8 | **Online:** aceita as respostas recomendadas do E5? Ver §18 | Sim. Nada do online bloqueia o recomeço |

---

## 1. Visão

**Em uma frase:** um roguelike de cartas jogado sobre um jogo da velha, numa feira noturna que cabe dentro de um baú.

Você coloca cartas no tabuleiro, liga vizinhas pela cor, pelo símbolo ou pelo número, fecha formas e faz a pontuação explodir em cascatas. Entre as fases, compra Trapaças que quebram as regras a seu favor. No fim da rua, uma Velha espera.

| Item | Definição |
|---|---|
| Gênero | Puzzle de cartas + roguelike, um jogador |
| Partida | 8 fases, meta de 10 a 15 minutos |
| Plataforma | Navegador, instalável (PWA). Celular em pé e computador. Steam e lojas só depois ⏳ |
| Idiomas | Português, inglês e espanhol |
| Público | 13 anos ou mais |
| Preço | Grátis no próprio site, sem anúncio e sem compra com dinheiro real |

**Pilares.** Em caso de dúvida, eles decidem:

1. **Um toque, uma decisão.** Carta, depois casa. Nada de arrastar como único jeito de jogar, nem menus fundos.
2. **A conta é visível.** O jogador sabe quanto vai ganhar antes de confirmar. É o diferencial do jogo.
3. **Combos que surpreendem.** Trapaças, formas e cascatas se multiplicam.
4. **A mesa é o mundo.** 🆕 Tudo o que aparece na tela é um objeto da feira com uma função. Nada de painel genérico, nada de enfeite que atrapalha.
5. **Perder é justo.** A derrota explica o que faltou e o que teria resolvido.

**O que o jogo não é:** não tem combate, vida nem dano. Não é cassino: não há aposta, sorteio pago nem caixa surpresa. Não exige conta.

**Público principal:** quem joga puzzle no celular em sessões curtas. **Secundário:** quem já gosta de roguelikes de cartas. **Primeiro círculo:** amigos, família e alunos, por link.

**Metas de sucesso**

| Objetivo | Medida | Meta |
|---|---|---|
| Aprender rápido | Terminam o tutorial | 70% ou mais |
| Divertir | Jogam uma 2ª partida no mesmo dia | 40% ou mais |
| Voltar | Retornam em 1 dia / 7 dias | 30% / 12% |
| Desafiar na medida | Vencem as 8 fases | 10 a 25% |
| Ser bonito 🆕 | Na frente da tela da partida, dizem sem ajuda "é uma feira/mesa" e apontam onde jogar | 4 de 5 pessoas |

---

## 2. Por que recomeçar, e o que levar junto

### 2.1 O que não funcionou no visual

Comparei as capturas da v0.15.0 com os mocks aprovados. São 6 causas, e nenhuma é falta de capricho:

1. **O jogo fala duas línguas.** O menu é uma cena quente, com madeira e lamparina. A partida, onde o jogador passa quase todo o tempo, é um fundo azul liso com quadrados tracejados.
2. **Três tamanhos de pixel na mesma tela.** A cena tem um, as letras têm outro (3 vezes maior) e os ícones têm um terceiro. O olho percebe como colagem.
3. **Pixel art fina demais.** A regra "1 pixel de arte = 1 pixel da tela em Full HD" esconde o pixel. O projeto pagou todo o custo da grade (conversão, escala inteira, fonte especial) sem ganhar o charme dela.
4. **A cena veio antes do layout.** O texto teve de caber onde a pintura deixou. "Conquistas" estoura a etiqueta, o pé do corvo cobre o título, e o Armazém inteiro foi espremido em meia página com letra miúda.
5. **A ordem foi invertida.** A arte nova começou pelo menu e não chegou à partida.
6. **O celular ficou por último.** O plano dizia "celular primeiro", mas todos os mocks são deitados. No celular, o menu ainda é o antigo.

### 2.2 O que está bom e deve ser levado

| Levar | Por quê |
|---|---|
| **Regras** (`src/engine/`) | Puras, sem tela, com resultado sempre igual para a mesma semente. O servidor usa o mesmo código para conferir partidas |
| **Números e textos** (`src/content/`, 3 idiomas) | Tudo o que se ajusta está em arquivos de dados |
| **Progresso** (`src/meta/`) | Coleção, Armazém, estatísticas e conquistas, com validação do que vem do aparelho |
| **Testes** (`tests/`) | Garantem que a regra continua igual |
| **Conceito "mesa, caderno, corvo e lamparina"** | É a melhor ideia visual do projeto, e o mock da partida (`M2_ref_jogo.jpg`) prova isso |
| **Automação e site** | Testes no GitHub, publicação no Cloudflare Pages, regras de segurança |

### 2.3 O que deixar para trás

- `src/main.js`: 1.009 linhas densas com todas as telas, eventos e animações juntos. É a origem das refatorações.
- Todo o CSS atual e a exceção de escala só para a cena do menu.
- As peças soltas do baú (cantos, bordas, página em fatias).
- O visual azul-marinho com painéis.

---

## 3. O mundo: a Feira do Risco 🆕

> O material antigo tinha os nomes (a Velha, o Mascate, o Armazém, o Caminho da Feira, a Ladeira) e as imagens (corvo, baú, caderno, lamparina), mas nenhuma história que ligasse tudo. Esta foi criada em cima deles, sem mudar nenhuma regra.

### 3.1 A premissa

Toda vez que um jogo da velha termina sem vencedor, alguém diz "deu velha" e apaga o risco. Quase ninguém pergunta para onde vai o empate.

Vai para a **Velha**.

Dona Risca foi a primeira a riscar um `#` no chão. Desde então, vale a regra dela: **o que ninguém ganhou é meu.** No começo eram só os jogos empatados. Depois vieram as outras coisas sem fim: a carta que não foi enviada, a discussão em que os dois tinham razão, o livro emprestado que nunca voltou.

Era coisa demais para uma casa. Então ela abriu uma feira.

A **Feira do Risco** só existe de noite, à luz de lamparina, e cabe inteira dentro de um baú velho. Quem levanta a tampa encontra uma rua comprida de barracas que vende, troca e guarda tudo o que ficou sem resolver. No fim da rua há uma mesa com um `#` a giz, e uma Velha sentada do outro lado.

### 3.2 Quem é você

Você achou o baú, abriu e aceitou jogar uma partida com Dona Risca, só por diversão.

Deu velha.

E o que ninguém ganhou é dela, **inclusive quem estava jogando**. Ela ficou com o seu nome: sete letras. Deu uma para cada uma das seis comadres e guardou a última. Sem nome, ninguém sai da Feira. Lá dentro, quem não tem nome é chamado de **velhaco**.

A saída é uma só: subir a rua, vencer as Velhas no jogo delas e juntar as letras. Jogando limpo, ninguém consegue. Ainda bem que a Feira vende trapaças.

**Por que isso serve ao jogo**
- O jogador não tem nome, rosto nem gênero definidos: qualquer pessoa cabe no papel. Combina com a regra de não pedir dados pessoais.
- No online, o apelido sorteado ("Feirante Azul 42") é o apelido que a Feira dá a quem está sem nome.
- "Deu velha!", a tela de derrota, vira parte da história.
- As **7 letras formam V-E-L-H-A-C-O**, e juntá-las é o objetivo de longo prazo que faltava.

### 3.3 Os lugares

| Lugar | O que é | Onde aparece |
|---|---|---|
| **O baú** | A porta da Feira. A rua fica dentro dele | Título, menu |
| **O Caderno** | Diário de quem passou pela Feira. Anota pontos, regras e a história | Placar, Caderno, Opções |
| **A rua (Caminho da Feira)** | As 8 fases, da entrada à mesa da Velha. O jogo é riscado a giz no chão dela | Partida, mapa, Mascate, eventos |
| **O Mascate** | Vendedor que cruza o seu caminho entre as fases | Loja da partida |
| **A praça** | Banco de madeira sob uma árvore, com um velho que sabe esperar | Parada "Banco da praça" |
| **O Armazém** | Galpão fixo no fundo da Feira, com 4 vendedores | Loja fora da partida |
| **A Ladeira** | A mesma rua, cada vez mais íngreme | Dificuldade 1 a 8 |
| **A Feira sem fim** | Depois da mesa, a rua continua. Ninguém sabe até onde | Modo infinito |

**A noite anda junto com a partida.** A cada trecho, a luz e poucos objetos mudam. A regra não muda.

| Fases | Trecho | Hora | Clima |
|---|---|---|---|
| 1 a 3 | **Entrada:** portão riscado de giz, bandeirinhas, cheiro de milho | Anoitecer | Índigo claro, muita lamparina acesa |
| 4 a 6 | **Miolo:** barracas apertadas, varais, relógios fora de hora | Noite fechada | Contraste forte, luz quente e sombra |
| 7 e 8 | **Fim da rua:** poucas barracas, neblina baixa, a mesa | Madrugada | Frio e silêncio, uma lamparina só |
| 9 em diante | **Depois do fim** (Feira sem fim) | Antes do sol | Céu que nunca amanhece |

### 3.4 Tom

- **É** malandro, acolhedor, um pouco misterioso e engraçado sem esforço.
- **Não é** terror, azar, dívida com agiota de verdade, miséria nem folclore de vitrine.
- **Referências de cultura:** feira livre, cordel e xilogravura, lambe-lambe, pintura de caminhão, bandeirinha, azulejo, chita, caderneta de fiado. É uma feira inventada, com peças do Brasil todo. Não usa sotaque escrito nem caricatura regional.
- **As Velhas são poderosas, elegantes e divertidas.** Nunca são piada por serem velhas, nunca são feias por serem más. O jogo chama "velha" como título, com respeito e um pouco de medo.

---

## 4. Personagens 🆕

### 4.1 Pitaco, a gralha

**Decidido em 19/12/2026:** o corvo dá lugar a uma gralha brasileira (*Cyanocorax cyanopogon*, a gralha-cancã), que é **guia e Mascate ao mesmo tempo**. Crista e capuz pretos, nuca e barriga brancas, costas marrons, olho amarelo. Leva a tiracolo uma caixinha de madeira com as tampinhas.

- **Função:** ensina, comenta a partida, conta a história em frases curtas e, entre as fases, abre a caixa e vende Trapaças e Moldes.
- **Jeito:** seco, irônico, do seu lado. Nunca zomba de quem perdeu. Está sempre de saída, por isso vende 1 coisa por visita.
- **Segredo** 🆕: foi o velhaco antes de você. Venceu as seis Velhas e empatou com Dona Risca. No fundo da caixinha guarda um papel em branco: o nome dele, que nunca voltou.
- **Poses para a arte:** parado, piscando, cabeça inclinada (dica), asas abertas (jogada grande), cabeça embaixo da asa (derrota), olhando para trás (fase de chefe), oferecendo uma tampinha (loja), indo embora com a caixa fechada (fim da loja). As asas têm penas, e não mãos.
- **Vozes:** as 10 variações ficam, aprovadas em 19/12/2026. A frase escolhe a voz: "?" usa Pergunta; "!" uma das animadas; o resto, uma das calmas.
- **Nome:** Pitaco, escolhido em 19/12/2026. Antes era Empate. Igual nos 3 idiomas.
- **Folha das 8 poses recebida em 19/12/2026**, e serve. Parado e piscando são idênticos fora o olho, prontos para animar. Retoques para a arte final: falta a caixinha em "asas abertas" e em "olhando para trás"; barriga amarelada em "olhando para trás" e em "oferecendo"; "indo embora" ainda olha para a frente. Prompt do retoque na §16.9, item 8. No computador, ela fica à esquerda e olha para a direita: o código espelha as poses. **Em 25/12/2026 (VEL-16):** só "asas abertas" ainda aparece no jogo sem a caixinha (no tutorial, onde a pose anterior tem a caixinha). As outras três não aparecem em nenhuma tela: não precisam de retoque. Prompt novo em `referencias-design/pitaco-caixinha/`.

### 4.2 As Velhas

Seis comadres e a dona da rua. Cada uma guarda um tipo de coisa sem fim, uma letra do seu nome e uma regra do tabuleiro.

| Letra | Nome no jogo | Nome próprio | Guarda | Regra ✅ | Jeito |
|---|---|---|---|---|---|
| **V** | Velha do Gelo | **Dona Geada** | Pedidos de desculpa que ninguém disse | 2 blocos de gelo travam casas a cada fase | Educadíssima e gelada. Serve chá que nunca esquenta |
| **E** | Velha Reta | **Dona Régua** | Discussões em que os dois tinham razão | Diagonais não valem | Marceneira. Mede tudo, inclusive você |
| **L** | Velha do Eclipse | **Dona Penumbra** | Perguntas sem resposta | Ligação de Tipo (×) não multiplica | Vende velas e lunetas. Responde com outra pergunta |
| **H** | Velha Apressada | **Dona Ligeira** | Coisas começadas e largadas | Só metade das jogadas | Relojoeira. Todos os relógios dela estão adiantados |
| **A** | Velha Ladra | **Dona Mão-Leve** | Coisas emprestadas que não voltaram | Cada descarte custa T$1 | Barraca de achados e perdidos. Simpática até demais |
| **C** | Velha Desbotada | **Dona Anil** | Lembranças que perderam a cor | A cada fase, uma Família sorteada não liga | Lavadeira, com varais de pano sem cor. A mais doce e a mais triste |
| **O** | A Velha 🆕 | **Dona Risca** | Os empates | A cada fase, a regra de uma das seis (ver §9.3) | Calma. Já viu essa partida antes |

A última letra é o **O** de propósito: é a Bola, a marca que falta para fechar a linha.

O nome próprio só aparece no Caderno, depois da 1ª vitória (decisão 42).

**Direção visual das Velhas**

| Velha | Silhueta | Cor de apoio | Objeto | O que muda na mesa |
|---|---|---|---|---|
| Geada | Alta, xale em ponta, cabelo de gelo preso com agulha | Azul-claro quase branco | Bule de louça rachado | Geada cresce nas bordas e vira os 2 blocos |
| Régua | Magra, ângulos retos, coque quadrado | Madeira clara e grafite | Esquadro atrás da orelha | As diagonais do giz aparecem riscadas |
| Penumbra | Manto largo que engole a luz, um olho só visível | Roxo-escuro e prata | Luneta | A mesa escurece e os sinais × se apagam |
| Ligeira | Inclinada para a frente, lenço voando | Laranja queimado | Três relógios de bolso | Ponteiros giram. Só um espaço de carta aceso |
| Mão-Leve | Baixinha, casaco cheio de bolsos | Verde-garrafa e botões descombinados | Molho de chaves que não são dela | Uma mão discreta recolhe a moeda a cada descarte |
| Anil | Arredondada, braços fortes, lenço na cabeça | Azul-anil lavado | Bacia e prendedores | A Família sorteada fica sem cor, com o desenho visível |
| Risca | Pequena, sentada, postura perfeita, dedos brancos de giz | Preto, papel e giz | Um toco de giz | O `#` do tabuleiro se redesenha sozinho |

### 4.3 Quem trabalha na Feira

| Personagem | Papel no jogo | Jeito e visual |
|---|---|---|
| **Mestre Naipe**, o Baralheiro | Vende baralhos, monta o seu | Corta o baralho com uma mão só. Fala pouco |
| **Dona Quilate**, a Ourives | Vende e funde cartas especiais | Lupa no olho e avental chamuscado. Detesta pressa |
| **Seu Clichê**, o Tipógrafo | Vende versos de carta | Dedos de tinta. Só fala frases feitas, e tem orgulho disso |
| **Tia Traça**, do Brechó | Compra o que sobra | Pilhas de casaco. Paga pouco e conta a história de cada peça |
| **Seu Domingos**, do Banco da praça | +1 descarte ou +1 nível de Molde | Sentado no mesmo banco há anos, com um tabuleiro de damas sem adversário |
| **Zé Barganha** | Evento Troca | Quer a sua Trapaça mais barata. Sempre a mais barata |
| **Faísca**, aprendiz da Quilate | Evento Ourives ambulante | Adolescente empolgada, luvas grandes demais |
| **Mestre Amola**, o Afiador | Evento Afiador | Roda de amolar e apito. Afia Moldes como quem afia faca |

---

## 5. A história dentro do jogo 🆕

**Regra:** a história nunca segura o jogo. Nada de diálogo longo, e tudo pode ser pulado com um toque.

### 5.1 Como ela é contada

| Meio | Quando | Limite |
|---|---|---|
| Abertura | 1ª vez que abre o jogo | 4 quadros, 1 frase cada |
| Falas do Pitaco | Início de fase, jogada grande, derrota, loja | 90 caracteres |
| Fala da Velha | Ao entrar na fase dela e ao perder | 90 caracteres |
| Página do Caderno | Ao ganhar cada letra | 3 a 4 frases, lidas quando quiser |
| Final | Ao vencer Dona Risca | 4 quadros |

### 5.2 Abertura

1. *(Um `#` a giz, duas mãos, nenhuma linha fechada)* "Quando ninguém ganha, a gente diz: deu velha."
2. *(O giz escorre da mesa para dentro de um baú)* "O que ninguém ganhou tem dona."
3. *(Sete letras voam de uma página e viram borrão)* "Você empatou com ela. Agora o seu nome é dela."
4. *(A gralha pousa, o Caderno se abre)* "Quer de volta? Então aprende a trapacear."

### 5.3 O arco

1. **Chegada.** 1ª partida, em linha reta, com o Pitaco ensinando.
2. **A rua se abre.** Da 2ª partida em diante, mapa, Mascate e Armazém.
3. **As seis letras.** Cada Desafio da Velha vencido devolve uma letra. Ela aparece na folha de rosto do Caderno: `V _ L _ _ C _`.
4. **A mesa de Dona Risca.** Com as 6 letras, abre o desafio final.
5. **O nome.** Com a 7ª letra, o jogador lê o que juntou: não é o nome antigo. É **VELHACO**. "Uotro'nome se perdeu no empate. Esse você ganhou." O papel da caixinha do Pitaco, enfim, tem algo escrito.
6. **Depois.** Dona Risca oferece o giz. O jogador escolhe **apagar o risco** ou **ficar com o giz**. A escolha só muda a última página do Caderno. A rua continua, e é a Feira sem fim.

### 5.3.1 Final

Frases aprovadas em 20/12/2026, escritas como se fala. A grafia é de propósito: não corrigir.

1. *(Dona Risca olha a linha fechada)* "Faz tempo que ninguém chega'qui."
2. *(Sete faíscas de giz pousam nas páginas em branco)* "Uotro'nome se perdeu no empate. Esse você ganhou."
3. *(O Pitaco olha o papel da caixinha)* "O Pitaco não passa mais em branco."
4. *(Dona Risca oferece o giz)* "O giz agora tá na sua mão."

A escolha do quadro 4 fica gravada no aparelho e acrescenta uma frase à página da letra O (frases aprovadas em 20/12/2026):
- **Apagar o risco:** "Apaguei o risco. A madeira ficou limpa, e a rua continuou acesa."
- Ao rever o final pelo Caderno, a escolha guardada fica, e o quadro 4 só traz "Voltar ao Caderno".
- **Ficar com o giz:** "Fiquei com o giz. Agora, quando dá velha, é pra mim que olham."

### 5.4 Páginas do Caderno (texto pronto para revisar)

| Letra | Página |
|---|---|
| **V**, Geada | "Ela guarda os pedidos de desculpa num armário frio, para não estragar. São milhares. Perguntei qual era o mais antigo. Ela disse que era dela e mudou de assunto." |
| **E**, Régua | "Na barraca dela, duas pessoas discutem há quarenta anos. As duas têm razão. Ela já mediu. Deu empate por um fio de cabelo, e ela guardou o fio." |
| **L**, Penumbra | "Perguntei se existe saída. Ela perguntou se eu tinha procurado a entrada. Passei a noite pensando nisso. Quando vi, a letra estava na minha mão." |
| **H**, Ligeira | "Tem um cachecol pela metade, uma ponte pela metade e uma música sem refrão. Ela diz que termina tudo amanhã. Os relógios dela já estão em amanhã." |
| **A**, Mão-Leve | "Ela devolveu a minha letra com um sorriso. Só na outra esquina dei falta do chapéu. Eu nem usava chapéu. Agora sinto falta." |
| **C**, Anil | "Cada pano no varal é uma tarde que alguém esqueceu. Ela lava todo dia, para ver se a cor volta. Às vezes volta um pouco. Ela me mostrou." |
| **O**, Risca | "Ela não ficou brava. Guardou o giz, olhou a linha fechada e disse: faz tempo que ninguém chega'qui. Acho que era só isso que ela queria." |

**Capítulos 2 e 3 (decisão 42), aprovados em 24/12/2026** (os de Dona Risca, em 25/12/2026)

| Velha | Capítulo 2: 3 vitórias | Capítulo 3: 2 baralhos diferentes |
|---|---|---|
| Dona Geada | "Ela tem uma irmã. Brigaram por causa de um bule rachado, e cada uma esperou a outra falar primeiro. Já são trinta invernos. Ela ainda põe duas xícaras na mesa." | "Ela abriu o armário e tirou o pedido mais antigo. Leu baixinho, para a outra xícara. Não ouvi o que dizia. Mas, naquela noite, o chá esquentou." |
| Dona Régua | "Ela fez uma mesa para a família inteira, doze lugares. Saiu torta por quase nada. Ela adiou o jantar até acertar. Continua medindo." | "A mesa ficou pronta. O que faltava num dos pés era a grossura de um fio de cabelo, e ela tinha um guardado. Chamou as duas pessoas da discussão para jantar. Agora elas discutem a sobremesa." |
| Dona Penumbra | "Quando era menina, perguntou ao avô o que tem atrás da lua. Ele disse: amanhã eu conto. Não deu tempo. Foi por isso que ela fez a primeira luneta." | "Perguntei o que ela vê na luneta. Pela primeira vez, não veio outra pergunta. Ela disse: a mesma lua que você, só que mais perto. Depois apagou a vela e me deixou olhar." |
| Dona Ligeira | "Uma vez ela chegou atrasada. O trem já tinha saído, e ela nunca me disse quem estava nele. Naquela noite, adiantou todos os relógios da casa." | "Ela terminou o cachecol. Levou a noite inteira e não olhou a hora nenhuma vez. Depois me deu um relógio parado e disse: esse está certo. Falta a ponte." |
| Dona Mão-Leve | "Ela começou emprestando. Emprestou a escada, o guarda-chuva, a chave de casa. Ninguém devolveu. Um dia ela saiu para buscar o que era dela e voltou com coisa demais." | "Achei um chapéu no meu caminho, com um bilhete: acho que é seu. Serviu. No molho dela faltava uma chave. Naquela noite, acendeu a luz de uma casa que vivia fechada." |
| Dona Anil | "Um dos panos do varal é dela. Fica na ponta, branco de tanto lavar. Ela lembra que tinha música e que alguém a tirou para dançar. Do rosto, não lembra mais." | "Passou alguém cantando uma música sem refrão. Ela largou a bacia e cantou o refrão inteiro. Depois olhou o pano dela. Tinha um azul na barra, bem clarinho. Eu vi." |
| Dona Risca | "Perguntei com quem ela jogou a primeira vez. Ela disse: com ninguém. A pessoa não veio. Escureceu, e ela acendeu uma lamparina ao lado da cadeira vazia, para ninguém errar o caminho. A rua começou ali." | "Jogamos mais uma, sem valer nada. Deu velha. Esperei ela guardar o empate, como sempre. Ela não guardou. Disse: esse a gente divide. Depois levou a cadeira dela para o meu lado da mesa." |

### 5.5 Voz do jogo: exemplos

| Situação | Quem fala | Fala |
|---|---|---|
| Começo da fase 1 | Pitaco | "Carta, casa. O resto é malandragem." |
| Primeira linha | Pitaco | "Três em linha. Isso você já sabia fazer." |
| Cascata | Pitaco | "Deixa cair. Deixa cair." |
| Jogada de 1.000 ou mais | Pitaco | "Essa eu vou anotar com caneta." |
| Falta pouco para a meta | Pitaco | "Falta um tiquinho. Respira." |
| Mascate | Pitaco | "Uma coisa só, que eu já estou indo." |
| Fase da Pressa | Dona Ligeira | "Uma carta. Rápido. Já era para ter sido." |
| Derrota | Pitaco | "Deu velha. Acontece com os melhores. Aconteceu comigo." |
| Vitória | Pitaco | "Ganhou. Finge costume." |

---

## 6. Regras da partida

Tudo nesta seção é ✅, conferido no código, salvo quando marcado.

### 6.1 A carta

Toda carta numerada tem **3 atributos**. Os nomes são fixos em todos os baralhos; só o desenho muda.

| Atributo | No baralho Inicial | Ligação | Efeito na conta |
|---|---|---|---|
| **Família** | Cor: Vermelho, Amarelo, Verde, Azul | **+** | Soma o Valor da carta |
| **Tipo** | Símbolo: ● ▲ ■ ◆ | **×** | Multiplica pelo Valor da carta |
| **Valor** | Número de 0 a 9 | **=** | Soma +10 |

**Cartas de ação**

| Carta | Efeito | Ocupa casa? | Gasta jogada? |
|---|---|---|---|
| **Pular** | Nenhum. Entra no tabuleiro com a Família dela, sem Tipo nem Valor | Sim | **Não** |
| **Comprar (+2)** | Compra 2 cartas na hora (mão até 8). Também fica no tabuleiro com a Família dela | Sim | Sim |
| **Coringa** | O jogador escolhe a Família. Sem Tipo nem Valor | Sim | Sim |
| **Limpar** | Remove qualquer carta ou bloco do tabuleiro | Não | Sim |

Cartas sem Valor contam como 0 na soma. Elas ajudam a fechar formas por Família, mas não somam pontos.

### 6.2 O tabuleiro

- Grade **3×3**. A Trapaça Mapa 4×4 a aumenta para **4×4** a partir da fase seguinte. O 4×4 é o maior que existe.
- A carta pode ir em **qualquer casa vazia**, mesmo no alto. Ela fica "flutuando" até algo mexer no tabuleiro.
- ✅ **Queda** (decidida em 19/12/2026): só acontece quando uma forma se completa e some. Cada carta desce **1 linha para cada casa que sumiu embaixo dela**, na mesma coluna. Quem não está acima da forma fica parado, mesmo solto. **Limpar só limpa a casa:** nada desce. O gelo que derrete também não faz nada descer.
- **Bloco fixo** (gelo ou Pedra): não liga, não forma e não cai. As cartas acima param nele. Só o Limpar o remove. O gelo some ao fim da fase; a Pedra fica.
- O tabuleiro, a mão e a pontuação **continuam** de uma fase para a outra.

### 6.3 O turno

1. O jogador escolhe uma carta da mão e toca numa casa. As casas mostram antes as ligações e os pontos que a carta faria.
2. **Cada carta na mesa é uma jogada** e não volta para a mão. Pular não gasta jogada.
3. A mão volta a **5 cartas**.
4. O tabuleiro procura formas, pontua na hora e derruba as cartas. Se surgirem novas formas, repete.

**Outra ação**
- **Descartar:** troca 1 carta da mão por outra. São 3 por fase. Não gasta jogada. Com o tabuleiro cheio e sem Limpar na mão, é a única saída. Com a mesa vazia e só Limpar na mão, sem descartes, o jogo dá 1 (regras 1.18.0).

### 6.4 Ligações

Duas cartas **vizinhas** (também na diagonal) se ligam por tudo o que têm em comum. Podem ter mais de uma ligação ao mesmo tempo. O jogo mostra o sinal entre elas: `+`, `×`, `=`, ou `≠` quando tudo é diferente.

### 6.5 Formas

Para ser forma, **todas as cartas precisam ter o mesmo valor em pelo menos um atributo**: todas da mesma Família, ou todas do mesmo Tipo, ou todas do mesmo Valor. Uma corrente misturada não vale.

| Forma | Desenho | Bônus |
|---|---|---|
| **Linha de 3** | 3 em fila, em qualquer direção | nenhum |
| **Linha de 4** | 4 em fila (só no 4×4) | +20 Bolas |
| **T** | Linha de exatamente 3, deitada ou em pé, mais 1 carta encostada no meio, de qualquer lado, com algo em comum com as 3 (regras 1.17.0). Com os dois lados valendo, conta a de maior Valor | A encostada multiplica pelo Valor dela |
| **Quadrado** | 2×2 | +20 Bolas, +1 Xis |
| **Z** | 4 em zigue-zague, deitado ou em pé, para os 2 lados | +25 Bolas, +1 Xis |
| **Contraste** | 3 cartas numeradas em fila com Família, Tipo **e** Valor todos diferentes | Conta própria: ver §6.7 |

**Como o jogo escolhe as formas**
- Na mesma direção, duas linhas não usam a mesma carta: fica a mais longa e, no empate, a que tem mais atributos em comum.
- Formas diferentes **podem usar a mesma carta**, e todas pontuam. Esse é o principal combo do jogo.
- Coringa, ações e blocos não entram no Contraste.
- 🔧 O código prevê Linha de 5 (+50), mas ela não cabe no 4×4. Retire da ajuda do jogo.

### 6.6 Cascata

Formas pontuam, somem, as cartas caem e o jogo procura de novo. Cada rodada depois da primeira vale **+1 Xis** a mais que a anterior. "Cascata 3" quer dizer 3 rodadas na mesma jogada. 🔧 Na prática quase não acontece: ver §13.1.

### 6.7 A conta: Bolas × Xis

**Pontos = Bolas × Xis**, arredondado. O `O` e o `X` são as marcas do jogo da velha, e o X já é o sinal de multiplicar.

**Bolas, nesta ordem:**
1. Começa com o Valor da 1ª carta.
2. Da 2ª à última, compara com a anterior: mesma Família soma o Valor; depois, mesmo Tipo multiplica pelo Valor (0 vale ×1); depois, mesmo Valor soma 10.
3. Trapaças de posição e Gêmeos, **na ordem da bandeja**, que o jogador troca no Mascate.
4. No T, multiplica pelo Valor da carta encostada no meio (mínimo 1).
5. Bônus da forma.
6. Molde: Bolas por nível.
7. Acabamento Brilho: +30 para cada.

**Xis, nesta ordem:**
1. Base pelas Famílias na forma (tabela abaixo) + nível da cascata + bônus da forma + Molde.
2. Trapaças de Xis e os acabamentos Holo e Prisma, **na ordem da bandeja**.
3. ×2 para cada carta de Vidro que não quebrou.

| Famílias na forma | Nome | Xis |
|---|---|---|
| 1 | Mono | ×3 |
| 2: Vermelho+Verde ou Amarelo+Azul | Complementar | ×2 |
| 2: outra dupla | Análogo | ×1,5 |
| 3 | Trio | ×2 |
| 4 | Arco-íris | ×4 |

**Contraste:** Bolas = soma dos 3 Valores + 30. Xis = 4 + cascata. Ignora ligações, Moldes e Trapaças de posição, mas aproveita as Trapaças de Xis, os acabamentos e o Vidro.

**Ordem de leitura:** linhas, da esquerda para a direita ou de cima para baixo. Quadrado, em volta, no sentido do relógio a partir do canto superior esquerdo.

### 6.8 Casos de ouro

Saíram do código atual. Se o projeto novo reescrever as regras, estes casos têm de dar o mesmo resultado. Cores: R vermelho, Y amarelo, G verde, B azul.

| # | Situação | Conta | Pontos |
|---|---|---|---|
| 1 | Linha: R●5, R▲2, R■4 | 5 +2 +4 = 11 × 3 | **33** |
| 2 | Linha: B▲3, G▲4, Y▲5 | 3 ×4 ×5 = 60 × 2 | **120** |
| 3 | Linha: R●4, G▲4, B■4 | 4 +10 +10 = 24 × 2 | **48** |
| 4 | Linha: R▲2, R▲3, R▲4 | 2 +3 ×3 +4 ×4 = 76 × 3 | **228** |
| 5 | T: G●2, G■6, G▲3 e G●6 em cima | 11 ×6 = 66 × 3 | **198** |
| 6 | Quadrado vermelho 1, 2, 3, 4 | 10 +20 = 30 × 4 | **120** |
| 7 | Z vermelho 1, 2, 3, 4 | 10 +25 = 35 × 4 | **140** |
| 8 | Contraste: R●2, G▲5, B■8 | 15 +30 = 45 × 4 | **180** |
| 9 | Diagonal R 5, 2, 4 com Esquadro e **depois** Rei do meio | (11 +30) ×2 = 82 × 3 | **246** |
| 10 | O mesmo, com a ordem trocada | 11 ×2 +30 = 52 × 3 | **156** |
| 11 | Caso 1 na 2ª rodada da cascata | 11 × 4 | **44** |
| 12 | Caso 1 com uma carta de Vidro e uma Dourada | 11 × 6 | **66** e T$1 |
| 13 | Caso 1 com Molde de Linha Nv 2 | 31 × 5 | **155** |
| 14 | Linha de 4: R 1, 2, 3, 4 | 10 +20 = 30 × 3 | **90** |
| 15 | Linha: B▲3, G▲0, Y▲5 | 3 ×1 ×5 = 15 × 2 | **30** |
| 16 | R5, Pular vermelho, R4 | 5 +0 +4 = 9 × 3 | **27** |

### 6.9 Fim de fase e de partida

- **Venceu a fase:** os pontos bateram a meta ao fim de uma jogada. A conta da cascata inteira entra.
- **Venceu a partida:** bateu a meta da fase 8.
- **Perdeu ("Deu velha!"):** acabaram as jogadas sem bater a meta, ou o tabuleiro encheu sem Limpar na mão e sem descartes.
- **Tela de derrota:** diz quantos pontos faltaram e dá 1 dica, nesta prioridade: tabuleiro cheio; descartes que sobraram; dinheiro parado sem nenhuma Trapaça; só fez formas de 3; tente cascatas.

---

## 7. Estrutura da partida

### 7.1 As 8 fases ✅

Cada fase tem **12 jogadas e 3 descartes**. As metas são **acumuladas**: os pontos não zeram.

| Fase | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Meta total | 90 | 270 | 580 | 1.080 | 1.800 | 2.900 | 4.500 | 6.700 |
| Pontos que a fase pede | 90 | 180 | 310 | 500 | 720 | 1.100 | 1.600 | 2.200 |
| Meta se for difícil | – | – | 673 | 1.230 | 2.016 | 3.230 | 4.980 | – |

### 7.2 Caminho da Feira (mapa) ✅

**Decidido em 22/12/2026 (VEL-123):** o mapa pintado fica, agora como um objeto: uma folha de papel aberta no chão da rua, presa por duas pedrinhas. As escolhas são duas pedras da rua escritas a giz, e uma tábua confirma. Imagens: `campo-ideias/mp2-celular-novo.jpeg`, `mp2-parada-novo.jpeg` e `mp2-computador-novo.jpeg`. A fase com opção difícil tem um lampião vermelho ao lado do prato. A ideia da amarelinha (`mp1`) ficou guardada.

- A **1ª partida** do jogador é em linha reta, com Mascate depois de cada fase. O mapa entra da 2ª em diante.
- A **fase 8 é sempre uma Velha** sorteada.
- Da fase 3 à 7, há 1 chance em 2 de aparecer também uma **fase difícil**: regra de uma Velha, meta 30% maior *no que a fase pede* e **+T$5** ao vencer.
- Entre duas fases, o jogador escolhe **1 de 2 paradas**.

| Parada | Peso no sorteio | O que dá |
|---|---|---|
| **Mascate** | 40 | A loja (§7.4) |
| **Evento** | 25 | Uma troca com custo e ganho claros (§7.5) |
| **Banco da praça** | 25 | +1 descarte na próxima fase **ou** +1 nível no Molde que você escolher |
| **Tesouro** | 10 | Sorteio: 1 nível de Molde **ou** 1 carta do baralho vira Dourada ou Vidro (nunca passa de 54 cartas) |

**O 1º intervalo sempre tem o Mascate** entre as 2 paradas ✅ (23/12/2026, VEL-73): é a loja que ensina. Medido em 3.000 mapas: ele aparece em 75% dos intervalos, cerca de 5 vezes por partida (antes, 71%). Em 6% das partidas, aparece 3 vezes ou menos (antes, 11%).

### 7.3 Dinheiro: Tostões (T$) ✅

**Ganho ao vencer uma fase** = T$4 + T$1 a cada 2 jogadas que sobraram + juros + T$5 se a fase era difícil.

**A Velha da fase 8 nunca é pulada** (decidido em 23/12/2026, regras 1.17.0): nas partidas com mapa, o pulo abaixo para na fase 7. Quem chega com pontos de sobra encontra uma meta mais alta: os pontos da chegada + metade do degrau da fase 8.

**Passou várias fases de uma vez** (decidido em 19/12/2026): se os pontos já batem a meta das fases seguintes, todas passam na hora. Cada fase pulada paga o prêmio dela (T$4) **+ T$5**, e o Mascate seguinte tem **1 rodada de seleção por fase vencida**: compra 1, vê ofertas novas, compra mais 1. No mapa, o Mascate é garantido nesse caso.

**Juros:** T$1 para cada T$5 guardados *antes* do prêmio, até T$3.

**No fim da partida,** vencendo ou perdendo, os Tostões que sobraram vão para o **Banco** do jogador e servem no Armazém. Partida abandonada, tutorial e Feira sem fim não dão nada.

### 7.4 Mascate ✅

- Mostra **3 Trapaças + 1 Molde**. O jogador faz **1 compra por rodada**; as outras ofertas travam. A visita tem 1 rodada, ou mais se várias fases passaram de uma vez (§7.3).
- **Pular** não dá bônus, só os juros.
- **Rerrolar:** T$1 na 1ª vez, +T$1 a cada nova vez na mesma rodada. Não dá depois de comprar. Pede confirmação (decisão 20).
- **Vender Trapaça:** devolve metade do que foi pago, arredondado para baixo.
- **5 espaços** de Trapaça. Com tudo cheio, é preciso vender uma. O Molde não ocupa espaço.
- **Ordem das Trapaças** ✅ (23/12/2026, VEL-100): elas agem da esquerda para a direita. Com uma sua escolhida, tocar em outra sua troca as duas de lugar, de graça e sem confirmação, porque dá para desfazer. As Bolas contam sempre antes dos Xis; a ordem só pesa dentro de cada parte: quem soma rende mais antes de quem multiplica. O capítulo 8 do tutorial explica (lousa "A ordem").
- Na loja da fase 1, sempre há uma Trapaça comum de **Posição ou Cascata**, para ensinar.
- **Preço** = base × (1 + 0,2 × (fase − 1)), arredondado, mais o custo do acabamento.

| Preço por fase | Base | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Comum | 4 | 4 | 5 | 6 | 6 | 7 | 8 | 9 |
| Incomum | 6 | 6 | 7 | 8 | 10 | 11 | 12 | 13 |
| Rara | 9 | 9 | 11 | 13 | 14 | 16 | 18 | 20 |
| Molde | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 7 |

**Sorteio de raridade:** fases 1 a 3, comum 70 / incomum 25 / rara 5. Da fase 4 em diante, 60 / 30 / 10.

### 7.5 Eventos ✅

| Evento | Opção 1 | Opção 2 |
|---|---|---|
| **Troca** (Zé Barganha) | Dar a Trapaça mais barata por T$8 | Dar a Trapaça mais barata por +1 nível de um Molde sorteado |
| **Ourives ambulante** (Faísca) | 1 carta do baralho vira Dourada, e −1 descarte na próxima fase | Pagar T$5: 1 carta vira Dourada |
| **Afiador** (Mestre Amola) | Pagar T$4: +1 nível de um Molde sorteado | Pagar T$8: +2 níveis de um Molde sorteado |

Sempre dá para seguir sem escolher. Nenhum evento é aposta. A Trapaça Mapa 4×4 nunca é dada na Troca.

---

## 8. Trapaças, Moldes e cartas especiais

### 8.1 As 25 Trapaças ✅

A coluna **Objeto** é 🆕: é o que a arte desenha na tampinha. Cada Trapaça é uma coisa que caberia no bolso.

| Trapaça (id) | Grupo | Raridade | Efeito | Objeto |
|---|---|---|---|---|
| Soma dupla (`plus`) | Família | Comum | Cada + soma o dobro | Ábaco pequeno |
| Arlequim (`arco`) | Família | Incomum | +1 Xis por Família diferente na forma (era +2 até a 1.17.0) | Retalho de losangos |
| Clã fechado (`mono`) 🔒 | Família | Rara | Forma de uma Família só: Xis ×2 | Lacre de cera |
| Dobro de × (`sym`) | Tipo | Comum | Cada × multiplica por 1 a mais | Tesoura aberta |
| Zero à esquerda (`zero`) | Tipo | Incomum | O Valor 0 multiplica por 2, em vez de 1 | Rosquinha de feira |
| Bis (`eco`) 🔒 | Tipo | Rara | O 1º × de cada forma vale duas vezes | Sino |
| Cartas marcadas (`igual`) | Valor | Comum | Cada = soma +5 a mais | Carta de canto dobrado |
| T turbo (`tee`) | Valor | Incomum | O T multiplica por 2 a mais | Martelo |
| Gêmeos (`trio`) 🔒 | Valor | Rara | Todos os Valores iguais: Bolas ×3 | Par de cerejas |
| Prumo (`vert`) | Posição | Comum | Formas verticais: Bolas ×2 | Fio de prumo |
| Esquadro (`diag`) | Posição | Comum | Linhas diagonais: +30 Bolas | Esquadro |
| Rei do meio (`centro`) | Posição | Incomum | Forma que passa pelo centro: Bolas ×2 | Pião com coroa |
| Quatro cantos (`canto`) | Posição | Comum | Cada carta da forma num canto: +T$1 | Cantoneira de latão |
| Pé no chão (`chao`) 🔒 | Posição | Incomum | Forma que toca a fileira de baixo: Bolas ×2 | Alpargata |
| Torre de vigia (`torre`) 🔒 | Posição | Rara | Forma que toca a fileira de cima: +3 Xis | Luneta de papelão |
| Efeito dominó (`casc`) | Cascata | Comum | +1 Xis a mais por nível de cascata | Dominó |
| Cofrinho (`cofre`) 🔒 | Cascata | Incomum | Cada cascata rende T$1 | Porquinho de barro |
| Reprise (`repete`) 🔒 | Cascata | Rara | Da cascata 3 em diante, a forma pontua duas vezes | Vitrola de manivela |
| Bolso fundo (`bolso`) | Economia | Comum | As jogadas que sobram rendem o dobro de T$ | Bolso remendado |
| Agiota (`agio`) | Economia | Incomum | Juros até T$5, em vez de T$3 | Caderneta de fiado |
| Troca de mãos (`reembolso`) 🔒 | Economia | Rara | Vender Trapaça devolve o preço cheio | Par de luvas |
| Fôlego (`mv`) | Regra | Comum | +4 jogadas por fase | Fole de sanfona |
| Reserva (`dc`) | Regra | Incomum | +2 descartes por fase | Cantil |
| Mapa 4×4 (`big`) 🔒 | Regra | Rara | Tabuleiro 4×4 a partir da próxima fase. Não se vende | Toalha de mesa dobrada |
| Impulso (`mult`) | Geral | Incomum | +1 Xis em toda forma | Estilingue |

Os efeitos valem **na ordem da bandeja**: a da compra, ou a que o jogador fizer no Mascate. Ver o caso de ouro 9. O que cada uma combina e a força medida estão em `docs/MECANICAS.md`.

**🔒 Trapaças que começam fechadas.** 16 já nascem liberadas. As outras 9 abrem por um marco, ao fim de uma partida terminada:

| Trapaça | Marco |
|---|---|
| Clã fechado | Fazer uma forma Mono |
| Bis | Vencer uma Velha nos Desafios |
| Gêmeos | Fazer um Contraste |
| Torre de vigia | Fazer uma Cascata 3 |
| Reprise | Fazer uma Cascata 4 |
| Mapa 4×4 | Fazer uma forma de 4 cartas |
| Troca de mãos | Vencer com o Monocromo |
| Pé no chão | Chegar à fase 5 com o Numerólogo |
| Cofrinho | Juntar T$20 numa partida |

### 8.2 Acabamentos ✅

Uma Trapaça pode vir com acabamento. **Visual** (decidido em 23/12/2026, VEL-118): a tampinha inteira muda. Brilho = ouro polido com raios largos; Holo = prata com anéis; Prisma = cristal lapidado. O padrão se reconhece sem a cor, e o desenho da Trapaça é o mesmo. Folhas em `src/arte/mesa/tampas-*.webp`, feitas por `ferramentas/recortar-acabamentos.py`. **Só nas tampinhas por enquanto** (decidido em 23/12/2026): as cartas numeradas seguem com Dourada e Vidro.

O efeito vale 1 vez por forma que pontua. **Mudou em 23/12/2026** (regras 1.17.0): o Prisma é o mais raro, o mais caro e o mais forte; antes o Holo rendia quase o dobro dele.

| Acabamento | Chance | Efeito | Custo extra |
|---|---|---|---|
| Base | 84% | – | – |
| **Brilho** | 10% | +30 Bolas | T$2 |
| **Holo** | 5% | +3 Xis | T$3 |
| **Prisma** | 1% | Xis ×3 | T$8 |

### 8.3 Moldes ✅

Cada nível vale até o fim da partida e não tem limite.

| Molde | Por nível |
|---|---|
| Linha | +10 Bolas, +1 Xis |
| T | +15 Bolas, +1 Xis |
| Quadrado | +15 Bolas, +1 Xis |
| Z | +20 Bolas, +2 Xis |

O Contraste não tem Molde.

### 8.4 Dourada e Vidro: acabamentos de carta

**Decidido em 19/12/2026:** Dourada e Vidro **melhoram uma carta numerada que já está no baralho**. Não são cartas a mais, e o total continua 54. São até **6 cartas com acabamento** por baralho, no máximo **2 iguais**.

| Acabamento | Efeito |
|---|---|
| **Dourada** | Rende T$1 cada vez que pontua |
| **Dourada+** | Rende T$2 |
| **Vidro** | Xis ×2 na forma. 1 chance em 4 de quebrar antes de pontuar (aí não dá o ×2) |
| **Vidro+** | O mesmo, com 1 chance em 8 de quebrar |

**Presente inicial:** 2 Douradas e 2 Vidros no baralho Inicial.

**A Pedra deixou de ser especial:** agora são 2 em todo baralho (§10). Ela sai do Ourives, do Brechó, das recompensas e do presente inicial.

---

## 9. As Velhas e os Desafios

### 9.1 Regras ✅

| Velha | id | Regra exata |
|---|---|---|
| do Gelo | `gelo` | No começo da fase, 2 casas vazias sorteadas viram gelo |
| Reta | `reta` | Formas na diagonal não contam |
| do Eclipse | `eclipse` | A ligação de Tipo não multiplica. Ainda serve para fechar a forma |
| Apressada | `pressa` | Metade das jogadas (6 em vez de 12) |
| Ladra | `ladra` | Cada descarte tira T$1 (nunca abaixo de zero) |
| Desbotada | `desbotada` | A cada fase, uma Família sorteada, entre as que o baralho tem, não liga nem forma por Família |

### 9.2 Onde elas aparecem ✅

- **Fase 8** de toda partida normal, e nas **fases difíceis**.
- **Desafios da Velha:** item próprio do menu. A partida inteira, 8 fases, com a regra de uma Velha. Sem mapa e sem Ladeira.
- **1ª vitória contra cada Velha:** 1 carta especial, à escolha entre 3, e 🆕 uma letra do nome.
- **3 Velhas vencidas** liberam o baralho Caos.

### 9.3 Dona Risca, a Velha final

**Feito em 20/12/2026 (VEL-63).** Fica nos Desafios, na folha, e o retrato toma o lugar das seis molduras. O verso vem pela conquista "Dona Risca" (difícil, T$20), como os outros exclusivos. Não dá carta especial: dá a escolha de 1 verso entre 3 (decisão 23).

- Abre com as 6 letras.
- 8 fases, sem mapa. **Cada fase usa a regra de uma das seis Velhas**, em ordem sorteada. As fases 7 e 8 repetem duas regras sorteadas.
- Ao começar cada fase, a Velha daquela regra aparece por trás de Dona Risca.
- Prêmio: a letra **O**, o final da história, um verso exclusivo (**Risco**) e a escolha de 1 entre 3 versos sorteados, de graça (decisão 23).
- Não cria regra nova: só combina as que existem.
- **Campo próprio** ⏳ (decidido em 22 e 23/12/2026, VEL-63 e VEL-120). **Celular:** a mesa dela, de toalha preta, com as mãos cruzadas e o lampião (`campo-ideias/dr1-celular-novo`). **Computador:** o chão dos empates, as pedras da rua cobertas de jogos da velha empatados e quase apagados, com uma mão dela ao lado do tabuleiro (`dr3-4 o chão dos empates`). Até a arte do computador ficar pronta, a luta usa o chão da rua.
- **Prêmio de campo** ⏳ (decidido em 23/12/2026): quem vence libera um campo para usar sempre: no celular, a mesa de toalha preta; no computador, a sombra dela (`dr3-5 a sombra`). Não é vendido.
- **O chão das outras seis Velhas** ⏳ (decidido em 23/12/2026): o mesmo chão, com as marcas e um objeto de cada uma no lugar dos empates, e uma mão dela (a arte já recortada) ao lado do tabuleiro, sem cobrir casa nem texto. Prompts na Rodada 14.

---

## 10. Baralhos

**Decidido em 19/12/2026. Todo baralho tem no máximo 54 cartas, e elas são fixas.** Antes eram 62, com valores sorteados a cada partida. Agora o jogador conhece o baralho e pode contar cartas.

**Baralho Inicial: 54 cartas**

| Grupo | Cartas |
|---|---|
| Numeradas | 0 a 9 em cada uma das 4 Famílias = **40** |
| Ação por Família | 1 Pular e 1 +2 em cada = **8** |
| Sem Família | 2 Coringas, 2 Limpar, 2 Pedras = **6** |

**Símbolos das 40 numeradas.** São 10 de cada, e cada número aparece uma vez com cada símbolo:

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| **Vermelho** | ◆ | ▲ | ■ | ● | ◆ | ▲ | ■ | ● | ◆ | ▲ |
| **Azul** | ▲ | ◆ | ● | ■ | ▲ | ◆ | ● | ■ | ▲ | ◆ |
| **Verde** | ● | ■ | ▲ | ◆ | ● | ■ | ▲ | ◆ | ● | ■ |
| **Amarelo** | ■ | ● | ◆ | ▲ | ■ | ● | ◆ | ▲ | ■ | ● |

**Regras do limite**
- Carta nova **entra no lugar de outra** quando o baralho já tem 54.
- Acabamento não conta como carta.
- **Quando o baralho acaba, embaralha-se o descarte.** Vão para ele as cartas que pontuaram, foram trocadas ou foram limpas. Se o descarte também estiver vazio, a partida acaba.

**Os outros baralhos** precisam caber em 54. Composições aprovadas em 19/12/2026: 40 numeradas + 14 que dão a personalidade.

| Baralho | 40 numeradas | 14 restantes | Regra | Como conseguir |
|---|---|---|---|---|
| **Inicial** | 4 Famílias | 8 de ação + 2 Coringas, 2 Limpar, 2 Pedras | – | Desde o começo |
| **Monocromo** | Só **Preto e Branco**, 0 a 9 duas vezes em cada | Como o Inicial | Mono vale ×4; Preto + Branco vale ×1,5 | T$50 no Baralheiro |
| **Numerólogo** | Como o Inicial | Mais 14 numeradas, nenhuma ação | A ligação = vale +15 | T$50 no Baralheiro |
| **Caos** | Como o Inicial | 7 Coringas e 7 Limpar | Metas 15% maiores | Vencer 3 Velhas |
| **Fauna** | 40 animais fixos (§20.1) | Como o Inicial | Cadeia alimentar | T$100 no Baralheiro |
| **Espaço** | 40 astros fixos (§20.1) | Como o Inicial | Alinhamento | T$100 no Baralheiro |
| **Fé** | 40 vitrais fixos (§20.1) | Como o Inicial | Vela acesa, metas 15% maiores | Presente do Pitaco na 1ª vitória |

**Símbolos do Monocromo.** O Preto junta as linhas Vermelho e Verde da tabela acima; o Branco junta Azul e Amarelo. Cada cor fica com 5 de cada símbolo, e as duas cópias de um número têm símbolos diferentes: são 40 cartas sem repetição. As 8 de ação são 2 Pular e 2 +2 em cada cor. A medição da §14 usou esta divisão.

A medição nova está na §14.

**Visual de cada baralho.** A posição de Família, Tipo e Valor nunca muda:

| Baralho | Estilo |
|---|---|
| Inicial | Feira: papel creme, moldura na cor da Família |
| Monocromo | Xilogravura de cordel. A carta preta é toda preta com desenho claro, e a branca é o contrário. **Borda simples:** um só fio fino na cor oposta, igual em todas as 48, sem moldura desenhada. O usuário recusou as molduras da primeira versão em 19/12/2026, porque atrapalhavam a leitura. A hachura não faz falta aqui: preto e branco se distinguem sem cor. **Sem cinza** (decisão de 22/12/2026): Pedra e Limpar, sem Família, têm a metade de cima branca e a de baixo preta; o Coringa se divide de lado, e, jogado como Branco, a metade preta fica à direita da gralha. No Pular e no +2, a figura inteira é da cor oposta à da carta: sapo e mão pretos na branca, brancos na preta (3 imagens, recebidas em 22/12/2026, `cartas-monocromo/`). Prompts na §16.9, itens 9 e 10 |
| Numerólogo | Caderno quadriculado: moldura de régua na cor da Família e janela de papel quadriculado, com o desenho embaixo à direita. Só numeradas; Pedra e as ações vêm do Inicial. Arte em alta desde 22/12/2026: papel, desenho e régua são camadas soltas (§16.5), e cada Família tem uma estampa própria na régua (listras, bolinhas, malha, linhas) |
| Caos | Azulejo quebrado: moldura de azulejos rachados, um padrão por Família (listras, bolinhas, xadrez, ondas). Desenhos recoloridos pelas 4 Famílias; sapo, mão de cartas e fundo do Coringa próprios; gralha, vassoura e pedras são as do Inicial (decisão de 22/12/2026). As folhas 7 e 8 são a referência; a arte em alta está no jogo desde 22/12/2026 (`cartas-caos/`, 16 imagens). Ação, Coringa, Limpar e Pedra têm moldura de lascas. A moldura não se repete: há uma imagem para a mão e outra para a mesa. **Número e símbolo** são escritos pelo jogo, como em todo baralho, e aqui saem trincados como os azulejos: uma trinca fina, uma por Tipo, por onde aparece o fundo |

---

## 11. Modos e progressão

### 11.1 Modos

| Modo | Abre | Como é | Estado |
|---|---|---|---|
| **Partida** | Desde o começo | 8 fases, com mapa da 2ª partida em diante | ✅ |
| **Tutorial** | Desde o começo | Cartas fixas, 18 passos | 🔧 Encurtar (§13) |
| **Desafios da Velha** | Desde o começo | 8 fases com a regra de uma Velha | ✅ |
| **Ladeira 1 a 8** | 1ª vitória normal | Dificuldade, por baralho | ✅ |
| **Feira sem fim** | 1ª vitória normal | Infinito | ✅ |
| **Dona Risca** | 6 letras | Desafio final | 🆕 |
| **Desafio do dia** | – | Mesma partida para todos, 1 tentativa valendo por dia, resultado em emojis para compartilhar | Só a semente existe |

### 11.2 Ladeira ✅

Os degraus se somam. Vencer um abre o próximo **naquele baralho**.

| Degrau | O que entra |
|---|---|
| 1 | Metas +15% |
| 2 | Juros pela metade |
| 3 | A Velha da fase 8 sai das difíceis: Eclipse, Apressada, Ladra ou Desbotada |
| 4 | −1 descarte por fase |
| 5 | Metas +30%, no lugar dos 15% |
| 6 | Mascate com 1 oferta a menos |
| 7 | Mais 1 fase difícil no mapa |
| 8 | −2 jogadas por fase |

### 11.3 Feira sem fim ✅

- As 8 primeiras fases são iguais. Depois, cada meta é a anterior × 1,5, arredondada a 10: 10.050, 15.080, 22.620, 33.930…
- Uma Velha na fase 8 e a cada 4 depois: 12, 16, 20…
- Acaba na 1ª derrota. O recorde é a fase mais longe, por baralho.
- Não dá Tostões e não usa a Ladeira.

### 11.4 Conquistas (21) ✅

Cada uma é dada uma vez só, em partida terminada. "Fundir uma carta" sai na hora, no Armazém.

| Prêmio | Conquistas |
|---|---|
| **Comum, T$5** | Contraste · Cascata 3 · Vencer as 8 fases · Fundir uma carta |
| **Média, T$10** | Linha de 4 · Arco-íris (4 Famílias numa forma) · Z em cascata · 1.000 numa jogada · Vencer com Monocromo · Vencer com Numerólogo · Vencer sem descartar · Vencer sem comprar Trapaça · 3 Velhas · Degrau 4 |
| **Difícil, T$20** | Cascata 5 · 10.000 numa jogada · Vencer com Caos · As 6 Velhas (verso Luto) · Dona Risca (verso Risco) · Degrau 8 (verso Cume) · Fase 12 na Feira sem fim (verso Roda-gigante) |

### 11.5 Armazém ✅

| Vendedor | Faz | Números |
|---|---|---|
| **Baralheiro** | Vende baralhos e abre a mesa de montagem | Monocromo e Numerólogo, T$50; Fauna e Espaço, T$100. Trocar 1 espaço custa T$1 |
| **Ourives** | Vende e funde cartas especiais | 3 ofertas por dia, iguais para todos (dia UTC). Dourada e Vidro T$15, +25% por cópia já comprada. Até 3 compras por dia. 3 iguais e livres viram 1 versão + |
| **Tipógrafo** | Vende versos e campos, só enfeite | **T$40:** Noite, Bandeirinhas, Cata-vento, Fuxico, Calçadão · **T$60:** Chita, Caju, Pião, Losango · **T$80:** Cordel, Tampinhas, Sanfona, Lampião · **T$100:** Carrossel, Boi-bumbá, Carranca · **T$150:** Azulejo, Pitaco · **Campos (decisões 35 e 38):** Lousa T$150, Pano, Cajueiro, Barco e Quintal T$200, Cordel T$250 · **Não se compram (decisão 43):** verso Cálice e campo Igreja, do presente da 1ª vitória |
| **Brechó** | Compra cartas livres | Paga 20% da base: Dourada e Vidro T$3, versões + T$9 |

**Passivas (decisão 37):** não se compram. Abrem com conquistas e são escolhidas na Escolha do baralho, uma por partida.

### 11.6 Caderno ✅

Caderneta pautada na parede, com letra de mão e páginas que viram (decisão 31).

- **Números:** estatísticas locais. Partidas, vitórias, sequências, tempo, recordes, formas feitas, derrotas por fase, uso de cada baralho, Velha e Trapaça, economia. Botão "Apagar meus números".
- **Conquistas:** as 20, com progresso.
- **Compêndio:** cartas, formas, Trapaças, Velhas e baralhos, como álbum de figurinhas. O que ainda não apareceu fica como "?", com dica.
- **História** 🆕: as 7 letras no alto, uma página por Velha e, nas vencidas, a folha dos capítulos 2 e 3 (decisão 42).

---

## 12. Regras de negócio

| Código | Regra |
|---|---|
| **RN-01** | O jogo é grátis no site próprio. Sem anúncio, sem dinheiro real, sem rastreador de terceiros. A versão paga, se houver, é só na Steam ⏳ |
| **RN-02** | **Nada aleatório se compra.** Sem caixa surpresa, pacote fechado ou roleta. Toda compra mostra exatamente o que é |
| **RN-03** | Sem aposta. Nenhum evento pode fazer o jogador arriscar dinheiro num sorteio |
| **RN-04** | Sem punição por faltar: nada de sequência diária que zera, nem notificação insistente |
| **RN-05** | Público de 13 anos ou mais. Seguir a LGPD (art. 14) e o ECA Digital (Lei 15.211/2025). **Revisão jurídica antes de abrir ao público geral** |
| **RN-06** | Sem login para jogar. Tudo funciona sem internet depois da 1ª visita |
| **RN-07** | Estatísticas ficam no aparelho: só contagens e o dia (UTC). Nada de nome, hora exata, localização ou texto digitado |
| **RN-08** | Online, só apelido gerado por listas, código de amigo e partidas. Sem chat, foto, idade ou e-mail obrigatório. "Apagar minha conta" remove tudo |
| **RN-09** | O servidor nunca confia na pontuação enviada. Ele refaz a partida com semente, ações e opções |
| **RN-10** | O que vem do aparelho é validado ao carregar. Dado inválido volta ao padrão, e item desconhecido sai |
| **RN-11** | Compra é definitiva. Toda compra, venda e fusão pede confirmação, com o produto grande na tela ✅ (19/12/2026: antes, só a partir de T$60; como o botão agora mostra só o preço, vale para todas). No Mascate, o 1º toque escolhe a tampinha e mostra o que ela faz no cavalete; o 2º, na etiqueta grande COMPRAR ou VENDER, vale (22/12/2026). Rerrolar segue o mesmo gesto (23/12/2026) |
| **RN-12** | Carta que está num espaço de baralho fica reservada: não se vende nem se funde |
| **RN-13** | Recompensa de Velha não se perde: se fechar o jogo, ela espera no menu, com as mesmas 3 opções |
| **RN-14** | Cada conquista, letra e Trapaça liberada sai uma única vez. Apagar os números não tranca nada |
| **RN-15** | Partida abandonada conta como abandonada, não dá Tostões e não dá conquista |
| **RN-16** | Todo número de equilíbrio fica em arquivo de conteúdo, nunca solto na regra nem na tela |
| **RN-17** | Mudou a pontuação ou o sorteio, sobe a versão das regras. Rankings se separam por versão |
| **RN-18** | Todo texto sai nos 3 idiomas. Nenhum texto dentro da arte, só o logo. Um JSON por idioma, registro único e plural ICU: `docs/TRADUCAO.md` |
| **RN-19** | O menu de desenvolvedor nunca entra na versão pública |
| **RN-20** | Nome VELHACO: buscar no INPI (classes 9 e 41), nas lojas e nos domínios antes de registrar |

**Principais números ajustáveis:** metas, jogadas, descartes, tamanho da mão (5, até 8), espaços (5 Trapaças, 6 especiais), preços, juros, raridades, acabamentos, pesos das paradas, degraus da Ladeira e prêmios.

---

## 13. O que mudar nas regras 🔧

As regras funcionam, mas o recomeço é a hora certa de corrigir estes pontos. Os números vêm da simulação da §14.

| # | Problema | Evidência | Proposta |
|---|---|---|---|
| 1 | **A cascata quase não existe.** É um dos pilares do jogo, e 3 Trapaças, 3 conquistas e 2 marcos dependem dela | 0,3% das jogadas têm uma 2ª rodada. Em 1.000 partidas, nenhuma chegou à Cascata 3 | Ver §13.1 |
| 2 | **A jogada fecha sozinha** na 2ª carta. Não dá para ver a conta final nem desfazer essa carta | Código | ✅ **Resolvido de outro jeito** (regras 1.12.0). Cada carta é uma jogada e pontua na hora. A casa mostra os pontos antes de jogar |
| 3 | **A ordem das Trapaças decide pontos**, mas o jogador não a controla | 246 contra 156 pontos com as mesmas peças (casos de ouro 9 e 10) | Reordenar no Mascate, tocando em duas para trocar. Vira uma ação gravada (`order`), para o replay continuar certo ✅ (23/12/2026) |
| 4 | **Os baralhos pagos são bem mais fáceis** que o Inicial, e o Caos é bem mais difícil | Vitórias do bot: Numerólogo 67%, Monocromo 58%, Inicial 24,5%, Caos 9,5% | Ajustar as metas por baralho, para ficarem diferentes, e não melhores. Ver §14 |
| 5 | **O T quase nunca aparece** | Menos de 1 a cada 20 partidas | Aceitar o T nas 4 direções, não só de pé ✅ (23/12/2026, regras 1.17.0: 1 a cada 10 partidas do robô, sem mudar a dificuldade) |
| 6 | **Cartas marcadas não faz nada no Numerólogo**: as duas levam o = para +15, e não somam | Código | Trocar o efeito para "cada = soma **+5 a mais**" ✅ (23/12/2026, regras 1.17.0) |
| 7 | A loja que ensina pode não vir | 29% dos intervalos não têm Mascate | Mascate garantido no 1º intervalo ✅ (23/12/2026) |
| 8 | **Tutorial longo:** 18 passos antes de jogar de verdade | Código | 6 passos dentro da 1ª fase: colocar, ligar por Família, ligar por Tipo, ler a conta, limpar, descartar. O resto em balões, na 1ª vez que cada coisa aparecer **Substituído em 22/12/2026, ver §15.5** |
| 9 | Toques demais entre as fases | 6 toques | ✅ Feito (§15.7) |

**Ordem segura:** primeiro a interface nova com as regras atuais, depois um ajuste por vez, cada um com teste e nova versão das regras. A exceção é o item 1: decida nos blocos cinza, porque ele muda o que aparece na tela.

### 13.1 Como fazer a cascata existir

**A causa provável:** no 3×3, uma forma leva quase tudo o que está na mesa. Não sobra o que cair.

**A proposta: reposição.** Cada forma que some derruba as **2 próximas cartas numeradas do baralho** nas colunas mais vazias. Essas 2 cartas ficam **à vista**, ao lado da pilha. Assim a conta continua previsível (pilar 2), e planejar a queda vira estratégia.

Testei numa cópia das regras, com o baralho Inicial, sem mapa. Foram 120 partidas por linha, e só 40 na do 4×4, então leia como direção, não como número final:

| Variação | Jogadas que pontuam | Com 2ª rodada | Partidas com Cascata 3 ou mais | Bot vence |
|---|---|---|---|---|
| **Hoje** (3×3) | 51% | 0,3% | 0% | 37,5% |
| Cai 1 carta por forma | 75% | 3,5% | 1% | 66% |
| **Caem 2 cartas por forma** | 88% | **40%** | **52%** | 100% |
| 4×4 desde o começo, sem reposição | 51% | 0,4% | 0% | 30% |

- Aumentar o tabuleiro **não resolve**. A reposição resolve.
- Com 2 cartas, as metas atuais ficam fáceis demais: **todas precisam subir**.
- O bot enxerga as cartas que vão cair. Por isso o resultado só vale para pessoas se elas também enxergarem.
- Na tela, as 2 próximas cartas entram em miniatura: na linha de jogadas e descartes, no celular, e ao lado da pilha, no computador.

**Recomendo testar nos blocos cinza, com pessoas, antes de adotar.** Se não agradar, o caminho é outro: assumir que o jogo é de combinação, e não de cascata, e refazer as 3 Trapaças, as 3 conquistas e os 2 marcos.

---

## 14. Equilíbrio medido

Medido em 19/12/2026 com os **baralhos de 54 cartas**, numa cópia das regras: 300 partidas por linha, com mapa, 2 Douradas e 2 Vidros. Margem de cerca de 5 pontos.

**O bot** testa todas as jogadas possíveis do turno e escolhe a melhor, sem planejar as seguintes. Compra a Trapaça mais rara que puder pagar e foge das fases difíceis. Não usa bem os descartes nem as cartas de ação. Serve para **comparar**, e não para prever o resultado de uma pessoa.

| Baralho | 62 cartas, antes | **54 cartas, agora** | Pontuação mediana |
|---|---|---|---|
| **Inicial** | 24,5% | **21%** | 2.708 |
| Monocromo | 58% | **58%** | 6.959 |
| Numerólogo | 67% | **70%** | 7.560 |
| Caos | 9,5% | **12%** | 2.061 |

- O **Inicial** está na faixa desejada (10 a 25%).
- O descarte é reembaralhado em cerca de 1 a cada 10 partidas.
- Metade das jogadas pontua, como antes. A cascata continua rara: ver §13.1.

**Metas que aproximam cada baralho do Inicial (21%)**

| Baralho | Testado | Recomendação |
|---|---|---|
| Monocromo | ×1,6: 36% · ×1,8: 22% · ×2: 18% | **×1,8** |
| Numerólogo | ×2: 37% · ×2,5: 28% · ×3: 19% | **×2,8** (estimado) |
| Caos | ×1: 19% (hoje ×1,15: 12%) | **×1**, sem aumento |

**Decidido:** no Monocromo, uma forma com Preto + Branco vale Xis ×1,5 (Análogo). Foi assim na medição. Não fixe os números antes de decidir a reposição da §13.1: ela muda tudo.

---

## 15. Telas e HUD 🆕

### 15.1 A partida: o que importa, em ordem

A arte só começa depois que esta ordem estiver resolvida em blocos cinza, jogável.

| Ordem | Informação | Como aparece | Regra |
|---|---|---|---|
| 1 | Tabuleiro | `#` de giz no chão da rua  | O maior elemento da tela. Nada passa por cima dele |
| 2 | Mão | Cartas deitadas na pedra, embaixo do tabuleiro | Ao alcance do polegar |
| 3 | Pontos / meta | Giz direto na pedra | Número grande e barra. Muda de cara perto da meta |
| 4 | Prévia da conta | Giz direto na pedra | `Linha · O 60 × X 2 = 120`. Sempre no mesmo lugar |
| 5 | Pontuou | **Carimbo** | Bate sozinho quando uma forma fecha, e só aí fica violeta. Não é botão. **Desligado no jogo desde 19/12/2026:** código e arte ficam guardados, e o menu DEV o liga para teste |
| 6 | Jogadas que sobram | **Riscos de giz**, em grupos de cinco, e o número | Some um risco por jogada. Precisa funcionar com **5 a 16** (Pressa, Ladeira e Fôlego) |
| 7 | Descartes | **Saco** pintado na pedra do Descartar | No celular, número e riscos; no computador, só o número. Precisa funcionar com **1 a 6** (Ladeira, Reserva, Banco e Faísca). Toque com uma carta escolhida |
| 8 | Trapaças | 5 **tampinhas** | Toque mostra o efeito. **A que agiu** (VEL-132) fica maior, com anel de giz, 3 riscos e etiqueta de papel com o valor (×2, +6, T$1; em cima no computador, embaixo no celular), as outras apagadas; fica até a próxima carta. Na prévia (Dicas ligadas), anel nas que valeriam. Efeito fixo (Mão extra, descarte extra, 4×4): risco de giz embaixo. No Extrato, Bolso fundo e Agiota têm linha própria |
| 9 | Fase, Tostões, menu e ajuda | Giz na pedra, no alto | Pequeno |
| 10 | Velha da fase | Nome e regra a giz, e o chão com as marcas e um objeto dela. No computador, também uma mão dela ao lado do tabuleiro (§16.7) | Só quando existe |
| 11 | Próximas 2 cartas | Presas com **pregador no varal** | Só se a reposição da §13.1 for aprovada |
| 12 | Baralho | O monte virado para baixo e o número, na pedra | Discreto |

**Regra do chão:** se um objeto não tem função, ele sai no celular e fica discreto no computador.

| Medida do tabuleiro | Valor |
|---|---|
| Celular: largura | **62% a 68%** da tela (o tamanho do `#` na 01b, decisão 16 da §0) |
| Computador: altura | 60% da tela |

A moldura da carta tem sempre a cor da Família até a borda, igual na mão e na casa.

### 15.2 Celular em pé (390 × 844, a referência)

O chão da rua, visto de cima, com tudo escrito a giz (decisão 16 da §0). Imagem aprovada: `campo-ideias/01b-chao-da-rua-novo.jpeg`.

```
┌──────────────────────────────┐
│ ≡ ?      FASE 1/8       T$ 0 │
│           35 / 90            │
│        ▓▓▓▓▓───────          │
│   (◎)  (◎)  ( )  ( )  ( )    │
│          │       │           │
│    ──────┼───────┼──────     │
│          │       │           │
│    ──────┼───────┼──────     │
│          │       │           │
│     frase ou conta em giz    │
│  [ 1 ][ 2 ][ 6 ][ 7 ][ 3 ]   │
│  JOGADAS 9      DESCARTES 3  │
│  DESCARTAR   │   BARALHO 46  │
└──────────────────────────────┘
```

- **Posições:** medidas na 01b, em % da tela, em `src/estilo/campo-pe.css`.
- **Aparelho pequeno (360 × 640):** tudo encolhe junto, e os alvos de toque seguem com 44 px.
- **Tabuleiro 4×4:** casas menores na mesma largura.
- **Mão com 8 cartas:** em leque, com pelo menos 44 px visíveis de cada carta.
- **Deitado:** não existe. O celular mostra o aviso para virar (decisão 15 da §0).
- **Tablet em pé:** o mesmo desenho, maior (decisão 39).

### 15.3 Computador (16:9)

O chão da rua, visto de cima, com tudo escrito a giz (22/12/2026, VEL-119). Imagem aprovada: `referencias-design/campo-ideias/01f-rua-computador-novo.jpeg`. Substitui a mesa de madeira com bandeirinhas, plaquinha, saco e caixote (`v2_campo2_pc.jpg`, 19/12/2026).

```
┌───────────────────────────────────────────────────────────┐
│ ≡ ?  VELHA: regra │        │                    caixote   │
│ FASE 1/8 │ T$ 99  │        │           EXTRATO            │
│                ───┼────────┼───     Linha          +15    │
│    35/90          │        │        Quadrado       +12    │
│ ▓▓▓▓───────    ───┼────────┼───     T               +8    │
│ (◎)(◎)( )( )( )   │        │                      gralha  │
│                   │        │           JOGADAS 9          │
│  DESCARTAR    frase ou conta em giz       BARALHO         │
│    saco 3     [ 1 ] [ 2 ] [ 6 ] [ 7 ] [ 3 ]   46   monte  │
└───────────────────────────────────────────────────────────┘
```

- **Posições:** centro e tamanho medidos na 01f, em % da tela, aplicados em `src/estilo/campo-pc.css`; os testes conferem as peças principais. A pintura estica com a tela; as peças não deformam.
- **Extrato:** o nome da forma e os pontos das 3 últimas jogadas que pontuaram na fase, a mais nova em cima. Fica só em memória: depois de recarregar a página, uma linha soma o que já havia. A conta (`Linha · 60 × 2 = 120`) aparece embaixo do tabuleiro enquanto pontua, como no celular.
- **Gralha:** pousada na pedra, parada e sem balão. As mensagens saem na faixa embaixo do tabuleiro, com a mesma regra do celular (decisão 16 da §0). No tutorial ela volta a falar, no lugar das tampinhas.
- **Velha:** o nome e a regra ficam na pedra ao lado do ?.
- **Descartes:** só o número, ao lado do saco. No celular continua o contador com riscos.
- **Caixote de milho:** só enfeite do chão. A 01e (chão vazio) veio com ele no canto errado; o fundo do jogo usa o canto da 01d.

### 15.4 Os estados que toda tela precisa ter

- **Carta da mão:** normal, escolhida (sobe e brilha), sem uso agora, especial.
- **Casa:** vazia, alvo possível, **fantasma da ligação** (mostra `+ × =` antes de jogar), forma pronta, completa um Contraste (`≠` aceso), gelo, pedra.
- **Carimbo:** parado, batendo.
- **Pontos:** normal, perto da meta (faltam menos de 10%), meta batida.

### 15.5 Lista de telas

| Tela | Onde acontece | Precisa mostrar |
|---|---|---|
| **Título** | A feira à noite, longe, com luzes fracas (decisão 21) | Logo com o Pitaco no O, "Toque para começar" |
| **Menu** | Folhetos de cordel presos a um barbante, na parede de tábuas (decisão 21) | Folheto do meio: a gravura da feira, Continuar ou Jogar com a fase, Nova partida. Os outros: Desafios, Armazém, Caderno, Regras. Nos cantos: Opções, som, tela cheia e saldo |
| **Escolha do baralho** | 4 baralhos sobre a mesa | Baralho, regra em 1 linha, 6 espaços, degrau da Ladeira |
| **Partida** | O chão da rua | §15.1 |
| **Tutorial: explicação** | A rua da Feira, o Pitaco apontando para um cavalete de giz largo (decisões 17 e 22 da §0) | Capítulo e progresso (✓, barra por passo e anel), título, desenho, texto; Pular capítulo no alto, Voltar e SEGUIR no pé da lousa. São 22 explicações, 10 delas só com texto |
| **Fase completa** | A folha do Extrato, carimbada (§16.3) | Ganhos linha a linha, ir ao mapa |
| **Mapa** | O mapa de papel aberto no chão da rua (§7.2) | Onde estou, 2 paradas, próxima fase, meta e prêmio |
| **Mascate** | Pitaco de asas abertas na rua, com as tampinhas penduradas, e um cavalete de giz (22/12/2026, VEL-122). Imagens: `campo-ideias/ms4-celular-novo.jpeg` e `ms4-computador-novo.jpeg` | 4 ofertas com preço; no cavalete, nome, tipo, efeito, COMPRAR ou VENDER e minhas Trapaças; embaixo, rerrolar e seguir. O nível do Molde aparece na linha dele |
| **Evento / Banco** | Barraca na rua da Feira (22/12/2026, VEL-121), no celular em pé e no computador (`campo-ideias/ev1-computador-novo.jpeg`: a pessoa à esquerda, a lousa e as tábuas à direita): nome no toldo, a pessoa atrás do balcão, a frase na beirada, as opções a giz na lousa e as ações nas 2 tábuas de baixo. Uma barraca para os quatro. Imagens: `campo-ideias/ev1-barraca-novo.jpeg` e `ev2-barraca-novo.jpeg` | Custo e ganho de cada opção, seguir sem escolher |
| **Tesouro** | Personagem + balão | O que veio |
| **Vitória** | O `#` com a linha fechada a giz no chão da rua, Pitaco de asas abertas (22/12/2026, VEL-58). Imagens: `campo-ideias/fm1-vitoria-novo.jpeg` e `fm1-vitoria-computador.jpeg` | Folha de papel (§16.3, `campo-ideias/fm-papel-*`): pontos, conquistas com o total, Trapaças liberadas; botão de tinta NOVO JOGO e, embaixo, Menu. Com recompensa pendente: botão RECOMPENSA e os links Novo jogo e Menu. No celular em pé, quando as linhas não cabem, a folha sobe e cobre a última fileira do `#`; o que ainda sobrar rola dentro dela (vale também na derrota) |
| **Derrota** | O `#` empatado e meio apagado no chão da rua, "Deu velha!" (22/12/2026, VEL-58). Imagens: `campo-ideias/fm1-derrota-novo.jpeg` e `fm1-derrota-computador.jpeg` | Folha de papel: pontos e meta, fase, quanto faltou, 1 dica; botão de tinta TENTAR DE NOVO e, embaixo, Menu. Com recompensa pendente: botão RECOMPENSA e os links Tentar de novo e Menu |
| **Recompensa** | A Velha oferece 3 cartas | As 3, com o efeito de cada |
| **Desafios** | Retratos das Velhas na parede | Regra, letra, já vencida |
| **Armazém** | Galpão com 4 balcões | Um vendedor por vez, saldo |
| **Mesa de montagem** | Balcão do Baralheiro | 6 espaços, cartas livres, custo |
| **Caderno** | Caderneta pautada no barbante, abas embaixo (decisão 31) | História, Números, Conquistas, Compêndio |
| **Opções** | Contracapa do Caderno | Som, idioma, animação, ajuda de campo, vibração, tela acesa, tela cheia, tutorial, progresso e sobre (decisão 27) |
| **Ajuda** | Folha solta | Regras com desenho, não só texto |

**Estado em 19/12/2026:** todas as telas da lista existem em blocos cinza, sobre a arte já aprovada (madeira, peças da mesa e poses da gralha, recortadas por `ferramentas/recortar-mesa.py`). **Em 20/12/2026** entraram a arte das Velhas, Dona Risca e o final. No mesmo dia, Opções, Ajuda, Recompensa, Mesa de montagem e o menu da partida saíram dos blocos cinza, com a arte já aprovada. A tela de Título também entrou: com ela, toda a lista tem arte final. O som da v0.15.0 está ligado: efeitos na partida, no Mascate e nos menus, música da partida e música calma no resto. Volume e mudo nas Opções; o mudo também no menu da partida.

**Topo no celular (substituído em 22/12/2026 pelo giz na pedra, decisão 16 da §0; as peças do tutorial continuam):** peças pintadas, pela referência `v2_topo_ref.jpg`: botões ☰ e ?, placa entalhada com a fase (no tutorial, o nome do capítulo), moeda com os T$ e o placar num pergaminho com o trilho de latão em seis partes. No tutorial, "Pular capítulo" (placa entalhada) e SEGUIR (couro com selo) ficam lado a lado sob o balão. Substitui a ardósia única. O computador não muda.

**Títulos do menu (decidido em 22/12/2026):** fonte Charman Serif Black (nome interno: Kalheuh Display), com Fraunces de reserva. Nos títulos de tela, botões e topo, letra creme com contorno grosso de tinta e um degrau curto embaixo. O usuário confirmou que tem a licença.

**Tutorial (decidido em 22/12/2026, substitui o item 8 do §13; VEL-116):** 9 capítulos com a gralha: Fundamentos, Bolas e Xis, Cores, Símbolos, Números, Formas, Cartas de ação, Mascate/Tostões/termos e A Feira. Na 1ª vez rodam todos (pedido do usuário em 22/12/2026), sempre com "pular capítulo"; depois cada um se revê na lista "Aprender" das Regras. Mascate e termos são lousas estáticas com as peças reais. O visual da lousa muda pelas decisões 17 e 22 da §0. Depois de toda jogada guiada vem uma explicação, com o campo pausado até SEGUIR. Começa sozinho depois da abertura, na primeira vez. Roteiro em `src/content/tutorial.js`, lousa em `src/pecas/lousa.js` (VEL-117).

### 15.6 Regras de usabilidade

- Alvo de toque de pelo menos **44 × 44 px**. Ações principais na metade de baixo.
- Texto de pelo menos **14 px** no celular (12 só em legenda) e **18 px** no computador. Contraste de 4,5:1 em texto e 3:1 em ícone.
- Nenhuma informação só pela cor.
- **Caixas de texto medidas com a frase mais longa dos 3 idiomas, mais 20%.** Foi isso que faltou nas etiquetas do menu.
- Jogável só com teclado: setas, Enter, `D` descarta, `Esc` solta. Leitor de tela anuncia jogada e pontos.
- Respeitar "reduzir movimento" do sistema.

### 15.7 Menos toques entre as fases ✅

Feito em 23/12/2026 (VEL-57). Passando pelo Mascate, o caminho é: **ir ao mapa, parada, comprar, seguir**.
- **Com uma só fase possível, o jogo entra nela direto** ao sair da parada (Mascate, evento, Banco ou Tesouro). O mapa só volta quando há escolha: a fase normal ou a difícil.
- **A fase abre com uma faixa de 1 segundo** de giz sobre o tabuleiro: número da fase, meta e nome da Velha. Ela não segura o toque, e o que diz continua escrito na tela. Voltar do mapa ou da pausa não a repete.
- **O que a parada deu** ("Você levou: …") aparece na linha de aviso da partida até a 1ª jogada, já que o mapa não volta para contar.
- Parada e compra continuam em dois toques cada (escolher e confirmar, VEL-135). Na conta toque a toque, são 6; sem esta mudança, seriam 7.

### 15.8 Sensação de jogo

| Momento | O que acontece | Tempo |
|---|---|---|
| Escolher carta | Sobe 12 px, som curto | 80 ms |
| Colocar | Cai, bate na pedra, levanta pó de giz | 120 ms |
| **Carimbar** 🆕 | Carimbo desce, a mesa treme de leve, marca violeta nas formas | 180 ms |
| Conta ✅ | Um passo por vez sobre a forma (`5`, `+2`, `×4`), tom subindo | 150 ms por passo, 90 na cascata |
| Xis entra ✅ | Pancada com tremor proporcional aos pontos | 300 ms |
| Trapaça atua 🆕 | A tampinha dela pula no mesmo instante do passo | Junto do passo |
| Total ✅ | O placar sobe até o valor depois da conta (decisão 32) | 360 ms |
| Forma cortada ✅ | O giz risca a forma, com poeira (decisão 32) | 600 ms, 1.100 no fim da fase |
| Velha vencida ✅ | O lacre bate no cartaz (decisão 32) | 900 ms |
| Jogada grande ✅ | O Pitaco pula, pisca e abre o rabo, no computador (decisão 33) | 900 ms |
| Mapa abre ✅ | O giz risca até a próxima fase (decisão 33) | 1.400 ms |
| Formas somem ✅ | Viram pó de giz na cor da Família | 250 ms |
| Queda ✅ | Cartas caem com quique curto | 250 ms |
| Contraste ✅ | Contorno nas 4 cores, palavra e 3 notas próprias | 600 ms |
| Perto da meta ✅ | Barra pulsa, música ganha chimbal, uma batida por jogada | Contínuo |

Um toque pula a animação. Velocidades 1×, 2× e pular.

### 15.9 Som

- **Hoje:** tudo sintetizado no navegador, sem arquivo. Música com 2 climas (partida e loja) que acelera com a cascata e perto da meta.
- **Voz da gralha** (19/12/2026): ela canta quando fala algo novo. É sintetizada em `falar` (`src/som/efeitos.js`), a partir do canto da gralha-cancã que o usuário enviou: de 3 a 6 notas curtas, conforme o tamanho do texto, uma oitava abaixo da ave e na escala da música. O áudio original não entra no jogo.
- **10 vozes da gralha** (19/12/2026): `VOZES` em `src/som/efeitos.js`, todas na pentatônica de lá menor e com o mesmo timbre. A mesma frase soa sempre igual: termina em "?" é a Pergunta; com "!" é uma das animadas; o resto, uma das calmas. O menu DEV tem uma linha para ouvir cada uma.

| # | Voz | Quando toca |
|---|---|---|
| 1 | Conversa | Fala comum (o motivo vem das letras) |
| 2 | Pergunta | Frase que termina em "?" |
| 3 | Afirmação | Fala comum, desce e repousa |
| 4 | Risada | Fala com "!" |
| 5 | Cochicho | Fala comum, baixinho |
| 6 | Espanto | Fala com "!" |
| 7 | Resmungo | Fala comum, grave e lento |
| 8 | Cantoria | Fala com "!" |
| 9 | Pressa | Fala com "!" |
| 10 | Pregão | Fala comum, chamada de vendedor |

- **Volume e variações** (decisão 34): altura percebida de cada som, em dB, com o volume no máximo (o maior trecho de 100 ms, com o peso do ouvido humano). Mais perto de zero = mais alto. Ao mexer num timbre, medir de novo.

| Som | Onde | Antes | Agora | Variações |
|---|---|---|---|---|
| `vitoria` | Partida vencida (antes usava o da fase) | −23 | −22,5 | 1 |
| `win` | Fase fechada | −23 | −24 | 3 |
| `lose` | Derrota | −24 | −25 | 2 |
| `score` | Forma pontua; sobe com a cascata | −26 | −26 | 3 |
| `contraste` | As 4 cores; agora depois dos pontos | −25 | −26 | 2 |
| `lacre` | Velha vencida, letra nova | −28 | −27 | 1 |
| `coin`, `buy` | Tostão entra, compra | −21 e −22 | −27 e −28 | 3 e 2 |
| `place` | Carta na pedra | −27 | −28,5 | 3 |
| `bad` | Não pode | −28 | −29,5 | 2 |
| Voz do Pitaco | Falas | −22 a −32 | −28 a −30; Cochicho −32 | 10 vozes |
| `page` | Título e Abertura | −29 | −30 | 1 |
| `descarte` | Troca de carta (antes, `page`) | −29 | −31 | 2 |
| `beat` | Quase na meta | −24 | −31 | 1 |
| `carta` | Escolher na mão (antes, `sel`) | −30 | −32 | 2 |
| `giz` | O risco que corta a forma | sem som | −33 | 3 |
| `sel` | Toque comum | −30 | −34 | 1, com tom que varia |
| `caminho` | Giz no mapa | sem som | −36 | 1 |
| `folha` | Virar página no Caderno; passar o mouse no menu | −50 | −40; −50 | peso sorteado |
| Músicas (volume 5) | Partida, Mascate, Feira, Velha | −40 a −44 | −40 a −42 | |

- **Alto-falante de celular** quase não toca abaixo de 300 Hz: todo som grave leva uma camada acima disso.

- **Proposta** 🆕: manter o sistema e trocar o timbre. A feira pede **sanfona, viola, triângulo e palma**, em gravações curtas e repetíveis. Efeitos de coisa real: giz, madeira, papel, carimbo, moeda, sino.
- **Três climas,** um por trecho da rua (§3.3), mais um tema para as Velhas com o mesmo desenho de notas.

---

## 16. Direção de arte

### 16.1 A escolha do estilo

| Critério | **Rota A: pixel art de verdade** | **Rota B: tinta e cordel** (recomendada) |
|---|---|---|
| Ideia | Grade baixa e única, pixel grande e visível | Traço solto de nanquim, sombra chapada em 2 tons, textura de papel e xilogravura, rostos expressivos de anime |
| Palco | 640 × 360 no computador, cerca de 270 × 585 no celular, sempre em escala inteira | Livre: a arte se ajusta a qualquer tela |
| Carta | 64 × 84 pixels de arte na mão, 64 × 64 na casa | Desenhada em 600 × 800, reduzida pela tela |
| IA ajuda? | Só no rascunho. A grade que ela gera não é exata, então cada peça precisa ser refeita à mão (Aseprite) | Sim, até perto do final. Acabamento: recorte, cor e consistência |
| Texto em 3 idiomas | Fonte pixel, poucos tamanhos. O problema "5 parece S" continua | Fonte comum, legível em qualquer tamanho |
| Celular | Limitado: 10 pixels de arte é o menor texto legível | Sem limite especial |
| Personalidade | Bonita, mas muito disputada por jogos independentes | Cordel com anime é raro, e nasce da história da Feira |
| Aproveita a arte atual | Pouco: a densidade é outra | Composição, personagens e objetos servem de referência direta |
| Maior risco | Nunca terminar o acabamento à mão | Peças de mãos diferentes não combinarem |

**Minha recomendação: Rota B.** O que deu certo nos mocks (luz da lamparina, madeira, corvo, caderno) é ilustração, não pixel. E o que atrapalhou em todas as tentativas foi a grade: conversão, escala inteira, fonte e tamanhos que não combinam. O cordel já estava no projeto, como estilo do baralho Monocromo e como verso.

**Escolha a Rota A se** você quer o pixel acima de tudo **e** alguém vai finalizar as peças à mão. Nesse caso, use a grade baixa da tabela, uma densidade só para tudo, inclusive as letras, e uma paleta fechada.

**O que não fazer em nenhuma rota:** gerar "pixel art" em alta resolução por IA e tentar converter. Foi o caminho até aqui.

**Se escolher a B, o pixel não morre:** as cartas já feitas (habitats, espaço) podem virar um estilo de baralho no Tipógrafo. Fica dentro da moldura da carta, e não misturado com a cena.

### 16.2 A prova de estilo

Antes de produzir qualquer coisa, desenhar **a mesma tela** (a partida no celular, §15.2) nas duas rotas, com os prompts de §16.9. Abrir no celular de verdade e mostrar a 5 pessoas, sem explicar:

1. Onde você tocaria primeiro?
2. Qual carta vale mais?
3. Que lugar é esse?
4. Qual das duas você baixaria?

Vence a que ganhar em 1 a 3. A pergunta 4 só desempata.

### 16.3 Sistema de design

Revisado em 23/12/2026. Reúne o que as telas aprovadas já fazem. Tela nova parte daqui; se precisar quebrar uma regra, a mudança é decidida antes e entra aqui.

Bolas e Xis têm símbolo próprio desenhado (para não se lerem como o número 0 e a letra X), sempre antes da palavra nos textos e no lugar dela na faixa da conta, que usa a letra de texto.

#### Princípios

1. **Cor forte = dá para jogar.** Vermelho, amarelo, verde e azul saturados aparecem **só nas cartas**. Cenário, papel e botões nunca usam essas 4 cores cheias.
2. **Uma luz só.** Quente do alto à esquerda, índigo longe. Fora da partida ela vem do lampião de querosene; na rua, também dos varais de lâmpadas. Nunca lanterna de papel.
3. **60 / 30 / 10.** 60% noite, pedra e madeira escura; 30% papel, giz e latão; 10% cor de carta e de ação.
4. **O centro descansa.** Atrás do tabuleiro e de todo texto, a superfície é lisa e calma. Detalhe e enfeite vão para as bordas.
5. **Primeiro a silhueta.** Se o objeto não é reconhecido todo preto e pequeno, redesenhe.
6. **Texto é do código.** A arte tem superfícies vazias, com o tamanho definido pelo layout.
7. **Giz é o jogo falando** (19/12/2026). O que é de tinta é objeto; o que é de giz é informação. Rabisco de enfeite fica bem apagado e só nas bordas.
8. **Cada texto tem um suporte.** Lousa, pedra, papel ou tábua. Nada de texto solto no meio da cena nem de placa criada só para segurar um texto.

#### Os dois lugares

| | **Fora da partida** | **Dentro da partida** |
|---|---|---|
| Telas | Título, menu, Caderno, Opções, Regras, escolha do baralho, Armazém, montagem, Desafios, recompensa | Partida, mapa, Mascate, eventos, tutorial, vitória, derrota |
| Chão | Madeira | Pedra da rua da Feira, à noite |
| Onde se lê | Papel, com tinta | Pedra ou lousa, com giz. Papel só na folha que o jogador tira (Pausa, Regras, Extrato) e na do fim da partida |
| Botão principal | **Faixa de tinta**, dentro do papel | **Tábua acesa**. Na folha de papel, faixa de tinta; na lousa do tutorial, faixa de giz |
| Sensação | Em casa, com calma | Na rua, jogando |

A pedra tem dois pontos de vista: **de cima** quando se joga ou se escolhe no chão (partida, mapa, vitória e derrota) e **de frente** quando alguém fala com você (Mascate, eventos, tutorial). Tabuleiro, cartas e lousas ficam sempre retos, sem perspectiva.

#### O que cada material quer dizer

| Material | Quer dizer | Onde | Não usar para |
|---|---|---|---|
| **Giz na pedra** | O estado do jogo agora | Placar, fase, jogadas, conta, tabuleiro | Explicação comprida |
| **Lousa** com moldura de madeira | Alguém explica ou oferece algo | Mascate, eventos, tutorial | Placar |
| **Tábua** | Ação dentro da partida, presa a um objeto da cena | As ações da barraca dos eventos | Título ou informação; botão solto no chão |
| **Faixa de tinta** | Seguir em frente, no papel | Jogar, Continuar, Salvar e voltar | Ação secundária, que é só o contorno de tinta |
| **Papel** | Fora da partida, a folha de leitura. Na rua, uma **fala**, um **objeto** ou a **folha que você tira para anotar** | Folhas e livro; balão do Pitaco, mapa, etiqueta de preço; Pausa, Regras, Extrato e o fim da partida (vitória e derrota) | A aula do Pitaco e as ofertas: isso é lousa |
| **Moeda de latão**, com T$ | Tostões | Ao lado de todo saldo. Na partida, pousada na pedra | Enfeite ou botão |
| **Tampinha de latão** | Trapaça ou Molde | Partida, Mascate, Caderno | Tostão, que é a moeda |
| **Violeta** | Carimbo: aprovado | Extrato da fase | Botão, luz ou enfeite |

A lousa é **preta** no cavalete do Pitaco (Mascate e tutorial) e **verde** na barraca dos feirantes (eventos).

#### Ações

- **Uma ação acesa por tela.** É a que faz seguir em frente ou confirmar. As outras ficam na tábua escura.
- **A principal fica à direita,** a secundária à esquerda, as duas embaixo. Com uma tábua só, ela fica no centro no celular.
- **Escolher e confirmar são dois toques** (mapa, eventos, recompensa, compra). A tábua só acende depois da escolha.
- **Saída discreta** pode ser texto a giz sem tábua (MENU na vitória e na derrota), com área de toque de 44 px.
- **Escolhido** = círculo ou contorno de giz, mais um sinal de forma (✓ ou brilho). **Indisponível** = apagado, com o motivo escrito.

#### A folha de papel na partida

- Vale para **Pausa, Regras e Extrato da fase**. É uma folha arrancada do caderninho, por cima do jogo escurecido.
- **Papel e tinta, sem couro, sem selo e sem tábua.** O botão principal fica **dentro da folha**, no pé: uma faixa cheia de tinta (`#17131F`) com letra creme em Fraunces. A tábua embaixo da folha foi testada e recusada em 23/12/2026.
- **Do tamanho da tela.** No computador, Pausa e Regras usam a folha larga, com duas colunas, e o Extrato uma folha estreita e alta, como uma nota de feira; no celular a folha é alta, com uma coluna.
- Interruptor de latão, sem verde: as cores vivas são das cartas. Ligado e desligado se distinguem **sem palavra e sem depender da cor**: ligado é cheio de tinta, com ✓ creme e a bolinha de latão à direita; desligado é só o contorno, com um anel oco à esquerda (`ds-interruptor-novo`, linha de cima); o leitor de tela continua dizendo o estado.

#### A moeda

Um desenho só, em todo lugar: latão, com T$. O número fica ao lado, nunca dentro. Na partida ela fica parada na pedra, com sombra curta, no lugar da moeda de giz: é pequena e de latão fosco, para não disputar com a carta amarela. A moeda com estrela e as de giz saem.

#### Um tom de giz, três forças

O giz é sempre `#F7F1E3`. O que muda é a transparência da cor (nunca a da sombra, que segura a leitura).

| Força | Transparência | Para | Pedra na sombra | Lousa preta |
|---|---|---|---|---|
| **Forte** | 100% | O que muda ou decide: pontos, conta, título, escolhido. **Todo texto pequeno na pedra iluminada** | 8,5:1 | 12,2:1 |
| **Normal** | 80% | Rótulo, texto corrido, linhas do tabuleiro | 6,2:1 | 8,4:1 |
| **Apagado** | 50% | Indisponível, vaga vazia, passo que falta, enfeite | 3,5:1 | 4,3:1 |

- **Na pedra iluminada tudo sobe um degrau.** Texto com menos de 24 px usa o Forte (5,0:1). O Normal (3,9:1) só vale para letra de 24 px ou mais e para traço grosso. O Apagado (2,5:1) não é usado ali: o indisponível fica no Normal, com contorno tracejado ou o motivo escrito. A sombra escura do giz fica sempre inteira.
- **Informação necessária nunca fica no Apagado.** O motivo de algo estar indisponível é escrito no Normal.
- **Um destaque por vez.** O halo quente é só do momento: meta batida, conta batendo. Nada ao lado de uma carta brilha mais que ela.

#### Composição

| | Celular em pé | Computador |
|---|---|---|
| Cena com alguém falando | Personagem e lousa, um em cima do outro. A lousa ocupa quase toda a largura | Personagem à **esquerda**, lousa à **direita**, ações embaixo da lousa |
| Lousa com desenho e texto | Título, desenho, texto | Desenho à esquerda, texto à direita |
| Ações | No pé da tela, ao alcance do polegar | Embaixo do que elas confirmam |
| Cabeçalho | ☰ ou ← à esquerda, título no centro, T$ à direita | Igual. Exceção: na partida, tudo segue a 01f |

- **O computador não é o celular centralizado.** Se as laterais sobram vazias, a tela precisa de desenho próprio.
- Toda tela nova nasce com as duas imagens, a do celular e a do computador.
- Bloco de texto alinhado à esquerda. Centralizado só título, placar e frase de até 2 linhas.

#### Quem fala

- **Pitaco** fala em balão de papel e explica na lousa preta. Uma ideia por balão, até 4 linhas.
- **Feirante** fala na beirada do balcão e oferece na lousa verde.
- **O jogo** fala a giz, curto e sem personagem.
- **A Velha** não fala na partida: a presença dela é o chão, o objeto e a mão (§16.7).

#### Sinais de giz

Cada sinal tem a sua cor (pedido do usuário, 19/12/2026, pela foto `v2_giz_cores_ref.png`): `+` azul-céu `#79C8F2`, `×` rosa `#FF86AD`, `=` amarelo-limão `#E6EC62`, `≠` laranja `#FFA45C`. São tons claros, para não parecer cor de Família, e não há violeta, que é do carimbo. Sem fundo atrás: só um contorno escuro fino. O desenho do sinal continua dizendo tudo a quem não vê a cor. Números e linhas do tabuleiro seguem brancos.

#### O que o código ainda não segue (24/12/2026)

- **Final do jogo:** já usa o folheto da Abertura, mas com as pinturas coloridas; falta virar gravura.
- **Couro:** Título, menu, Abertura, Escolha do baralho e os avisos já seguem a decisão 25. Desafios, Opções, Armazém, Montagem, Recompensa, Regras e Caderno também. Mapa e Evento ainda usam a placa de couro e trocam junto com o desenho novo de cada um.
- **18 px no computador, exceções:** a setinha ▶ depois dos botões e o que é desenhado dentro das cartas e miniaturas.

### 16.4 Paleta

Contraste medido pela fórmula da WCAG.

| Uso | Nome | Cor | Observação |
|---|---|---|---|
| Contorno e texto | Nanquim | `#17131F` | 14,4:1 sobre papel |
| Fundo | Noite | `#232046` | |
| Fundo claro | Índigo | `#34366B` | |
| Fora da partida | Madeira escura | `#4A2A22` | Giz sobre ela: 11,3:1 |
| Fora da partida, na luz | Madeira | `#7A4630` | |
| Detalhe | Barro | `#B5623C` | |
| Caderno, carta e balão | Papel | `#F3E3C3` | |
| Papel na sombra | Papel velho | `#D9BE93` | Nanquim sobre ele: 10,2:1 |
| Tabuleiro, números, texto na rua | Giz | `#F7F1E3` | |
| Metal, saldo | Latão | `#D9A441` | 6,8:1 sobre noite |
| Luz | Lamparina | `#FFC65C` | 9,9:1 sobre noite |
| **Carimbo** | **Violeta de carimbo** | `#6B3FA8` | Giz sobre ele: 6,4:1. Não é cor de Família, e é a cor da tinta de carimbo antiga |

**Superfícies da rua.** São pintura, não cor chapada: o valor é a mediana medida nas imagens aprovadas em 23/12/2026, para conferir contraste.

| Superfície | Cor medida | Giz `#F7F1E3` | Cuidado |
|---|---|---|---|
| Céu da feira | `#121B2D` | 15,3:1 | |
| Lousa preta | `#2D2D32` | 12,2:1 | |
| Lousa verde | `#26362C` | 11,3:1 | |
| Tábua escura | `#4A2E23` | 10,9:1 | |
| Pedra na sombra | `#3E464B` | 8,5:1 | |
| Pedra na luz | `#7F6145` | 5,0:1 | Giz Forte em letra pequena (§16.3). Os sinais coloridos ficam entre 2,5 e 3,1:1 e dependem do contorno escuro |
| Tábua acesa | `#985F2C` | 4,7:1 | O creme `#F3E3C3` dá 4,1:1: só em letra grande |

**Famílias: cor + desenho, sempre juntos**

| Família | Cor | Desenho da moldura (hachura) |
|---|---|---|
| Vermelho | `#D8343F` | Riscos diagonais |
| Amarelo | `#F2A71B` | Pontos |
| Verde | `#3E9B4F` | Escamas, como folhas |
| Azul | `#2477C9` | Ondas |

Simulei o daltonismo mais comum (deuteranopia). A diferença entre **vermelho e verde cai de 107 para 12**; a menor das outras duplas fica em 40. Por isso o desenho da moldura vale **para todo mundo**, e não só num "modo daltônico". A hachura também é a linguagem da xilogravura.

Nunca escreva direto sobre a cor da Família: giz sobre amarelo dá 1,8:1. O número fica numa janela de papel.

### 16.5 A carta

```
MÃO (3:4)                 TABULEIRO (quadrada)
┌─────────────────┐       ┌───────────────┐
│ 7               │       │ 7             │
│ ▲   ┌───────┐   │       │ ▲  ┌──────┐   │
│     │       │   │       │    │ arte │   │
│     │ arte  │   │       │    └──────┘   │
│     └───────┘   │       └───────────────┘
│                 │       moldura = Família
└─────────────────┘       (cor + hachura)
```

**Visual aprovado em 18 e 19/12/2026.** Moldura na cor da Família com hachura, janela de papel e um objeto da feira para cada Tipo: ● pandeiro, ▲ barraca, ■ azulejo, ◆ pipa.

| Carta | Arte escolhida na folha 2 |
|---|---|
| **Pular** e **+2** | Sapo saltando e mão com duas cartas, na cor da Família (folha 1) |
| **Coringa** | **A:** gralha de pé com a caixinha, sobre as 4 cores |
| **Limpar** | **B:** vassoura apagando um jogo da velha a giz |
| **Pedra** | **B:** três pedras empilhadas com um matinho |
| **Dourada** | **A:** borda de latão em volta da moldura, 1 estrela |
| **Dourada+** | Borda de latão trabalhada, 2 estrelas |
| **Vidro** | **A:** janela pálida, reflexos na diagonal, trinca no canto |
| **Vidro+** | Vidro polido com cantoneiras de latão, sem trinca |

As 2 cópias de Coringa, Limpar e Pedra usam **o mesmo desenho**.

**Versos:** 28, em 3:4 (decisão 23). Um por baralho (o do Inicial é o Clássico), 18 à venda no Tipógrafo e 4 de conquista (Roda-gigante, Cume, Luto e Risco). A mesma imagem plana serve para o monte da partida, a escolha do baralho e o Armazém.

**Guardado para o futuro:** o Vidro B, um vitral (§20.3).

**No jogo desde 19/12/2026.** `ferramentas/recortar-cartas.py` recorta moldura e desenho das folhas aprovadas; o número e o símbolo são texto do jogo, porque as combinações ainda são sorteadas (VEL-30). Os ajustes 1 a 4 abaixo já valem. Desde 22/12/2026, a Dourada+ e o Vidro+ têm moldura própria.

**Camadas (22/12/2026).** A carta é uma pilha, do fundo para a frente: z0 papel, z1 desenho, z3 moldura, z4 vidro e latão, z5 Valor, Tipo e selo. Cada desenho tem posição e tamanho em % da largura da carta (`src/estilo/pecas.css`). A moldura passa por cima do desenho, então o braço do +2 some por baixo dela. **Sem nome escrito na carta**, na mão e na mesa: ele aparece na fala quando ela é escolhida. Os 4 Tipos são desenhados no CSS, do mesmo tamanho em todo aparelho.

**Arte em alta (22/12/2026).** O usuário decidiu gerar de novo as peças do Inicial, uma por imagem, porque os recortes das folhas ficam no limite da resolução (a carta chega a 390 px reais). **Prontos em 22/12/2026:** Inicial (19 imagens), Numerólogo (9 imagens: 4 réguas, o papel e 4 desenhos), Monocromo (3 imagens novas, os dois sapos e a mão preta; o resto usa os desenhos do Inicial numa tinta só; a carta preta é o negativo da branca, e o fio da borda é CSS), Caos (16 imagens) e Fauna (11 pinturas com as 40 cartas, §20.1). Os cinco baralhos estão prontos.

Ajustes para a arte final:
1. **Número e símbolo maiores**, para ler no celular. O objeto fica centrado embaixo deles na mão, e à direita na mesa.
2. **Hachura maior, com menos repetições,** também nas cartas de ação, que saíram sem ela.
3. Barraca verde com cortina **verde**, e não azul. Amarelo com bolinhas **cheias**, e não anéis.
4. No Vidro e no Vidro+, o reflexo passa **por trás** do número e do símbolo.

- **Valor** no alto à esquerda, grande: pelo menos 1/4 da altura da carta no tabuleiro.
- **Tipo** logo abaixo, com forma cheia.
- **Família** é a moldura inteira.
- 🔧 **Sem o canto de baixo invertido.** Hoje o número aparece 3 vezes na mesma carta, e em tela pequena isso só suja.
- **Acabamentos** são uma camada por cima de qualquer carta numerada: Dourada e Vidro, com as versões +.
- **Ação** não tem janela: um desenho grande (Pular, +2, Coringa, Limpar).
- **Baralhos temáticos** trocam a arte da janela e o ícone do Tipo, e nunca as posições.

### 16.6 Letras

Decisão 13 da §0. Todas servidas pelo próprio site.

| Letra | Uso | Limite |
|---|---|---|
| **Charman** Serif Black | Títulos de tela e botões fora da partida | Fraunces de reserva |
| **Kalam** 400 e 700 | O que está escrito à mão dentro do Caderno (decisão 31) | Só ali. Nunca abaixo de 13 px no celular |
| **Fraunces** 700 | Títulos e botões principais, inclusive o texto das tábuas. Na rua, só letreiro (MASCATE e o toldo) e tábua | |
| **Scapholene** | O que é escrito a giz, inclusive os títulos em pedra e lousa | Só com 20 px ou mais. Menor que isso, Nunito. O 0 e o 1 vêm da Nunito itálica |
| **Nunito** 400, 600 e itálico | Texto corrido, falas, menus e giz pequeno | |
| **Zilla Slab** 700, `tabular-nums` | Números, preços e T$ | |

O logo segue desenhado, com as **7 letras separadas**, porque elas são ganhas uma a uma (VEL-67).

### 16.7 Como a Velha aparece na partida

Pelo lugar, e não por um retrato (22 e 23/12/2026, §9.3): o chão da rua ganha as marcas e **um objeto** dela, e a luz muda. No computador entra também **uma mão** ao lado do tabuleiro, sem cobrir casa nem texto. No celular não há mão, a não ser na mesa de Dona Risca. O retrato completo fica para os Desafios, a recompensa e o Caderno.

### 16.8 Lista de peças para a fatia jogável

> Histórico: lista da época da mesa de madeira. As peças da rua estão nas imagens de `referencias-design/campo-ideias/`.

Só o necessário para 1 fase + Mascate + 1 Velha, com acabamento final:

| Grupo | Peças |
|---|---|
| Mesa | Madeira (clara no centro), vinheta de noite, halo da lamparina, `#` de giz 3×3 |
| Placar | Plaquinha de preço em 2 larguras, varal, bandeirinha, pregador |
| Ações | Carimbo (3 estados), saco (2 estados), fitinha, desfazer, marca do carimbo, caixote |
| Cartas | 4 molduras de Família, 4 Tipos, janela de papel, 4 ações, 3 especiais, 1 verso |
| Trapaças | Tampinha vazia, tampinha base, 6 objetos |
| Personagens | Gralha (8 poses), Dona Geada (mãos e retrato) |
| Loja | Bandeja, etiqueta de preço, placa de rerrolar |
| Efeitos | Pó de giz, faísca, gelo, brilho |
| Ícones | Menu, ajuda, som, Tostão, fase |

### 16.9 Prompts para os concept arts (Gemini)

> Histórico. Desde 22/12/2026 os prompts ficam em `referencias-design/campo-ideias/prompts.md`, por rodada.

Anexe `Downloads\VELHACO\menu\M2_ref_jogo.jpg` **só como referência de objetos**. Gere 4 variações de cada, e nunca corrija no meio: escolha e refine a escolhida.

**1. Prova de estilo, Rota B (celular)**

```text
Concept art of a mobile card game screen, PORTRAIT 9:16. Use the attached image only as a reference for the OBJECTS, not for the style.

STYLE: hand-inked illustration with loose, confident brush lines of varying thickness, flat cel shading with only two tones per color, subtle woodcut hatching and paper grain inspired by Brazilian woodblock prints, expressive anime-like character acting. NOT pixel art, NOT 3D, NOT photorealistic, no soft airbrush gradients.

SCENE: the top of an old wooden chest used as a game table at a night fair, seen from directly above. One single warm light source: an oil lantern at the top-left. Deep indigo night at the edges.

LAYOUT from top to bottom:
- Top 6%: a thin empty dark strip.
- Next 9%: a torn strip of cream notebook paper, EMPTY.
- Next 6%: five round bottle caps in a row: three with a simple object painted inside (a plumb bob, a bell, a domino), two just chalk outlines.
- Center 42%: a large chalk tic-tac-toe grid drawn on calm, plain, darker wood, filling almost the full width. Four square cards placed on it.
- Below it: a thin empty paper strip.
- Bottom 25%: five cards in a row, then a small burlap sack on the left and a wooden rubber stamp with violet ink on the right.
- A black crow with a jester collar peeks in from the top-right corner, holding a blank paper card in its beak.

CARDS: cream paper window, thick frame in a single color (red with diagonal hatching, yellow with dots, green with scales, blue with waves). Red, yellow, green and blue appear ONLY on the cards.

No text, no letters, no numbers anywhere.
```

**2. Prova de estilo, Rota A (celular)**

```text
Same screen, same layout and same objects as described below, but in TRUE LOW-RESOLUTION PIXEL ART: the whole image is designed on a 270 x 480 pixel grid, every pixel clearly visible as a large square, one single pixel size for everything, limited palette of 32 colors, hard edges, no anti-aliasing, no gradients, dithering only in the lantern glow.
[cole aqui SCENE, LAYOUT, CARDS e a última linha do prompt 1]
```

A imagem da Rota A serve para **julgar o estilo**. As peças finais são desenhadas na grade, à mão.

**3. O campo no computador** (usado na imagem aprovada em 19/12/2026). Anexe as cartas e, depois, a gralha.

```text
Desktop card game screen, LANDSCAPE 16:9. The FIRST attached image is the exact style and card design. The SECOND is the character.

STYLE: loose black brush lines, flat two-tone cel shading, carved woodcut hatching, wood grain, Brazilian cordel print crossed with anime key art. NOT pixel art, NOT 3D, no soft gradients.

SCENE: old wooden chest lid used as a game table at a night fair, seen straight from above. Warm lantern light from the top-left, deep indigo at the edges.

THE BOARD IS THE HERO: one huge chalk tic-tac-toe grid in the exact center of the image, made of ONLY FOUR LINES, two vertical and two horizontal, like a # sign, open on the outside, with NO outer border. The grid is square and takes up 60% of the image height. Calm, darker wood under it. Large SQUARE cards fill their cells: three cards in the bottom row, crossed by one thick confident chalk stroke, and one card in the center. One empty cell has a dashed chalk square. The other cells are completely empty.

TOP EDGE, a thin band, 12% of the image height:
- A cord stretched from edge to edge. On it, six small cream and indigo pennants in the center and, at the right, two small cards held by wooden clothespins.

LEFT COLUMN, 25% of the image width, never touching the board:
- Only the lower part of a small lantern, cut off by the top-left corner.
- Below it, a wide market price sign: a black slate with a scalloped edge, blank.
- Below the sign, a row of five slots: three brass bottle caps with ink drawings (plumb bob, bell, domino) and two chalk circles.
- In the bottom-left corner, the character stands on the table, looking at the board, about one third of the image height, covering nothing.

RIGHT COLUMN, 25% of the image width, never touching the board:
- At the top, a blank smudge of erased chalk directly on the wood.
- In the middle, a large wooden stamp with violet ink, its side completely plain. It is the most inviting object outside the board.
- Below it, side by side: a burlap sack with three ribbons tied around its neck, and a face-down deck inside a small wooden crate.

BOTTOM EDGE, centered under the board:
- Five portrait cards in a gentle fan, the middle one raised, the lower third of the cards cut off by the bottom edge of the image.

CHALK DETAILS: very faint, half-erased doodles only near the corners: tiny finished tic-tac-toe games, a sun, a star, tally marks, a small bird. Fine chalk dust around the stroke.

CHARACTER RULE: keep the same bird as the second image: black crest and hood, white nape and belly, brown back, yellow eyes, wooden box with bottle caps on a leather strap. Its wings have feathers, never human hands.

COLOR RULE: saturated red, yellow, green and blue only on the cards. Violet only on the stamp. No text, no letters, no numbers. No buttons, no panels, no phone or monitor frame.
```

**4. As seis Velhas** (uma folha). **Substituído pelo item 22.**

```text
Character line-up, six elderly women who own stalls at a magical night fair, full body, standing side by side on a plain cream background, same scale. Style: exactly the attached approved style reference. They are elegant, powerful, witty and dignified; never ugly, never frail, never witches. Each one must be recognizable by silhouette alone:
1. Tall, pointed shawl, frosted hair pinned with a needle, holding a cracked porcelain teapot, pale ice blue accents.
2. Thin and angular, square bun, carpenter apron, set square behind her ear, light wood and graphite accents.
3. Huge dark cloak that swallows the light, only one eye visible, holding a spyglass, deep purple and silver accents.
4. Leaning forward mid-step, scarf flying, three pocket watches, burnt orange accents.
5. Short, coat full of mismatched buttons and bulging pockets, a big ring of keys, sly friendly smile, bottle green accents.
6. Round, strong arms, headscarf, holding a wash basin with clothespins, faded indigo accents.
No text, no letters, no numbers.
```

**5. Dona Risca** **Substituído pelo item 26.**

```text
Character concept, one small elderly woman sitting perfectly upright at a wooden table, seen from across the table at eye level. Black dress, white hair in a simple low knot, calm knowing half-smile, fingertips white with chalk, holding a small stub of chalk over a half-drawn tic-tac-toe grid. A single oil lantern lights her from the upper left; the night fair is only a blur of small lights behind her. She looks like someone who has already seen how this game ends. Style: exactly the attached approved style reference. No text, no letters, no numbers.
```

**6. A gralha** (folha de poses). Anexe a imagem aprovada da gralha.

```text
Pose sheet of ONE character, landscape 16:9, flat plain cream background. The attached image is the exact character and the exact style: a white-naped jay (Cyanocorax cyanopogon) with a black crest and hood, small blue brow, yellow eyes, white nape, white belly, dark brown back, long tail with a white tip, and a small open wooden box of brass bottle caps on a leather strap.

Use the LEFT bird of the attached image as the base for proportions. The belly is always white, never yellow. The wings always have feathers, never human hands or fingers. No collar, no branch.

Eight poses in 2 rows of 4, same size, well separated, nothing overlapping:
1. Standing idle, relaxed.
2. Same pose, eyes closed (blink).
3. Head tilted, curious, about to give a hint.
4. Wings spread wide, beak open, thrilled.
5. Head tucked under one wing, sad.
6. Looking over its shoulder, wary, feathers raised.
7. Offering a bottle cap held in its beak, leaning forward.
8. Walking away with the box closed, looking back.

No text, no letters, no numbers.
```

**7. Cartas, versão 2.** Anexe as cartas aprovadas e, depois, a gralha.

```text
Edit the FIRST attached image. Keep EVERYTHING the same (style, line, colors, paper grain, card sizes, positions and background), with only these changes:
1. The numbers and the small black symbols below them are TWICE as large, still in the top-left corner of each card. Shift the central object down and to the right, slightly smaller if needed, so nothing touches them. Do the same with "+2".
2. The carved patterns inside the frames are THREE TIMES larger and bolder, with far fewer repetitions, so each one is still recognizable when the card is very small: red has thick diagonal stripes, blue has big waves, green has big leaf-like scales, yellow has large round dots. No two patterns look alike.
3. On the four-color card, replace the crow with the bird from the SECOND attached image: black crest and hood, white nape and belly, brown back, yellow eyes, wooden box on a leather strap, no collar. Each quarter of the frame uses its own color and its own pattern.

The only characters allowed are 7, 4, 5, 2 and +2. No other text.
```

**8. Retoque das poses da gralha.** Anexe a folha de poses.

```text
Edit the attached pose sheet. Keep the same eight birds, the same poses, style, line, sizes and positions, with only these changes:
1. The bird with open wings and the bird looking over its shoulder also wear the leather strap and the small open wooden box with three brass caps, exactly like the first bird.
2. The belly of the bird looking over its shoulder and of the bird holding the cap is pure white, like the first bird, never yellow.
3. The last bird, walking away with the closed box, turns its head back to look behind it.
The wings always have feathers, never hands. Flat plain cream background. No text.
```

**9. Monocromo: as 48 cartas, versão 2.** Recebida em 19/12/2026 (`v2_folha4_monocromo.jpg`), com os 40 números e símbolos certos. O número cresceu menos do que o pedido; no jogo ele é uma camada separada, com o tamanho da §16.5.

Prompt usado: Anexe a primeira versão (`v2_folha4_monocromo_v1.jpg`). Os 40 números e símbolos dela estão certos; só muda a borda e o tamanho do número.

```text
Edit the attached card sheet. Keep exactly the same grid, card sizes, positions, background, carving style, and on every card the SAME number, the SAME symbol and the SAME object. Change only this:

1. REMOVE ALL DECORATED FRAMES from the 40 numbered cards: no flowers, no stripes, no zigzag, no ornaments, no second line. Every numbered card now has exactly the same simple frame as the frog and +2 cards in the last two columns: ONE single thin line with rounded corners, close to the edge of the card, and nothing else.
   - Black cards (rows 1 and 3): warm white line #F7F1E3 on solid black #17131F.
   - White cards (rows 2 and 4): black line #17131F on solid warm white #F7F1E3.
   All 48 cards have the same line thickness and the same distance from the edge.

2. The space inside the line is completely plain. On the 40 numbered cards, the number and the symbol are TWICE as tall as now, in the top-left corner, inside the line, with clear empty space around them. The symbol sits directly below the number.

3. On the 40 numbered cards, the object is centered in the lower part of the card and never touches the number, the symbol or the line.

Only two inks on the cards: black and warm white. No gray and no yellow tint, not even inside the tiles.

The last two columns, frog and +2, stay exactly as they are. The only characters allowed are the digits 0 to 9 and "+2". No other text.
```

**10. Monocromo: especiais e acabamentos.** Só depois de aprovar o item 9. Anexe a folha do item 9 e depois a folha 2 (`v2_folha2_especiais.jpg`).

```text
Six playing cards in ONE single row, LANDSCAPE 21:9, highest resolution, all upright, same size (3:4 portrait), same rounded corners, evenly spaced, on a flat medium brown background (#8A6A4A).

REFERENCES: the FIRST attached image is the exact style, black and white card design, with one single thin line as frame. The SECOND image is the reference for what cards 1 to 6 show.

STYLE: authentic Brazilian cordel woodcut print, hand-carved irregular lines, bold contrast. Only deep black #17131F and warm white #F7F1E3, except where another color is named below. No gradients.

1. WILD: the card is split vertically, left half black, right half warm white, with one single thin line as frame, in the opposite color on each half. In the center, the crested jay standing with its small open wooden box on a strap, black and white only, with a thin outline of the opposite color so that it reads on both halves.
2. CLEAR: a flat mid gray card #8C8C8C with one single thin black line as frame. A broom sweeping away a chalk tic-tac-toe game.
3. STONE: the same flat mid gray card #8C8C8C with one single thin black line as frame. Three stacked stones with a small sprig.
4. GOLDEN: a black card, number 7 with a circle below it, tambourine, surrounded by a polished brass border #D9A441, one brass star in the top-right corner.
5. GLASS, WHITE: a white card, number 4 with a triangle below it, market tent. Pale icy window, diagonal reflections passing BEHIND the number and symbol, a small crack in the bottom-right corner.
6. GLASS, BLACK: a black card, number 7 with a circle below it, tambourine. Dark smoky window, the same diagonal reflections BEHIND the number and symbol, the same crack.

The only characters allowed are 7 and 4 on cards 4, 5 and 6. No other text.
```

**11. Peças do campo, uma por imagem.** A folha única com 18 peças foi recusada em 19/12/2026, porque redesenhou os objetos. Agora cada imagem é **uma peça e suas variações**, com um recorte do campo aprovado como anexo. Os recortes estão em `referencias-design\ref_pecas\`. O fundo é marrom liso, da cor da mesa: se sobrar um fio na borda do recorte, ele some na madeira.

Faltam o caderninho e o **apagador de giz**, aprovado para o botão Desfazer em 19/12/2026. O botão saiu do jogo no mesmo dia, então o apagador não é mais necessário. Eles não existem no campo aprovado, então usam as peças prontas como referência de estilo.

**Recebidas em 19/12/2026** (`v2_peca_*.jpg`): carimbo, saco e fitinhas, bandeirinhas e pregador, plaquinha, caixote e tampinhas. Todas fiéis ao campo. Observações para a montagem:
- **Plaquinha baixa:** veio com 3,8 de largura para 1 de altura, e a barra do celular pede perto de 7 para 1. O código estica só o meio e mantém os cantos.
- **Bandeirinha creme:** contorno marrom, e o das outras é quase preto. Igualar no recorte.
- **Fundos:** verde ou marrom, tanto faz. O contorno fechado permite recortar dos dois.

**11a. Carimbo.** Anexe `carimbo.png`.

```text
The attached image is a crop of an approved game illustration. Copy THE SAME wooden rubber stamp from it: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign it and do not make it cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Four items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

1. READY: exactly the stamp of the crop, violet ink #6B3FA8 on its base, WITHOUT the ink stain on the table.
2. PRESSED: the same stamp, same angle, pushed down flat against the table, a little squashed, only a thin violet line visible under the wood.
3. DRY: exactly the same as number 1, but with no violet anywhere, the base plain wood, all colors slightly duller.
4. The ink stain alone, without the stamp: the rough violet splash of the crop.

No text, no letters, no numbers, no labels.
```

**11b. Saco e fitinhas.** Anexe `saco.png`.

```text
The attached image is a crop of an approved game illustration. Copy THE SAME burlap sack from it: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign it and do not make it cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Four items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

1. The sack exactly as in the crop, with the ribbon band tied around its neck and three ribbon tails hanging from the knot. Change only the ribbon colors: one tail cream #F3E3C3, one brass yellow #D9A441, one dark indigo #232046, and the band brass yellow. No red, no green.
2. The same sack with only the band and the knot, no tails.
3. The same sack as number 2, squeezed from the sides, its mouth wide open, as if something just jumped out of it.
4. Three loose ribbon tails, separate from each other, without the sack: one cream, one brass yellow, one dark indigo. Each is a single short strip with a forked tip, exactly like the tails of the crop, slightly wavy. Not loops and not bows.

No text, no letters, no numbers, no labels.
```

**11c. Bandeirinhas e pregador.** Anexe `bandeirinhas.png` e depois `pregador.png`.

```text
The FIRST attached image is a crop of an approved game illustration with small cloth pennants. The SECOND is another crop, with wooden clothespins. Copy THE SAME pennants and THE SAME clothespin: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign them and do not make them cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Five items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

1. One cream pennant, hanging straight. Short and almost square, with a forked bottom, plain cloth, a few ink folds at the top. No stitching, no border, no rope.
2. The same cream pennant, its bottom blown to the right by the wind.
3. One dark indigo pennant #232046, hanging straight, same shape as number 1.
4. The same indigo pennant, its bottom blown to the right by the wind.
5. One closed wooden clothespin seen from the front, narrow, exactly as in the second crop, without rope and without card.

No text, no letters, no numbers, no labels.
```

**11d. Plaquinha de preço.** Anexe `plaquinha.png`.

```text
The attached image is a crop of an approved game illustration. Copy THE SAME black slate sign from it: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign it and do not make it cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Four items in a grid of 2 by 2, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

TOP LEFT: the slate exactly as in the crop, completely blank, with its thin chalk border.
TOP RIGHT: the same slate with the chalk border thicker and glowing in lantern yellow #FFC65C, as when the goal is almost reached.
BOTTOM LEFT: the same slate, but a long low strip, five times wider than tall, with the same notched corners and the same border thickness.
BOTTOM RIGHT: the same long low strip, with the thicker lantern yellow border.

No text, no letters, no numbers, no labels.
```

**11e. Caixote com o baralho.** Anexe `caixote.png`.

```text
The attached image is a crop of an approved game illustration. Copy THE SAME small wooden crate with a deck of cards from it: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign it and do not make it cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Four items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

1. The crate exactly as in the crop, full: the thick deck almost reaches the rim.
2. The same crate, the deck at half its height, more of the inner walls visible.
3. The same crate, only three thin cards at the bottom.
4. The same crate, completely empty, showing its plank floor.
The top card always has the same dark indigo back with the tic-tac-toe grid of the crop: two X and one O, in the same places.

No other text, no letters, no numbers, no labels.
```

**11f. Tampinhas.** Anexe `tampinhas.png`.

```text
The attached image is a crop of an approved game illustration. Copy THE SAME brass bottle caps from it: same shape, same proportions, same viewing angle, same thick loose black outline, same woodcut hatching, same colors, same warm light from the top-left. Do not redesign it and do not make it cleaner or more realistic. Ignore everything else in the crop.

LANDSCAPE 16:9, highest resolution. Five items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain dark brown #5A4030, no wood grain, no shadows, no glow around the objects.

1. Cap with the plumb bob, exactly as in the crop.
2. Cap with the bell, exactly as in the crop.
3. Cap with the domino, exactly as in the crop.
4. The same cap, completely blank in the center.
5. The same blank cap, turned face down, showing its hollow inside and crimped edge.
All caps seen straight from above, same size, same crimped edge.

No text, no letters, no numbers, no labels.
```

**11g. Caderninho (mapa e ajuda).** Anexe `v2_peca_carimbo.jpg`.

```text
The attached image is only the STYLE reference: same thick loose black outline, same woodcut hatching, same flat two-tone cel shading, same warm light from the top-left, same viewing angle. Do NOT draw the stamp. Draw a new object that clearly belongs to the same set: a small, worn pocket notebook with a dark brown leather cover, slightly bent corners, cream pages and a cream cloth bookmark.

LANDSCAPE 16:9, highest resolution. Three items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain green #33CC33, no texture, no shadows, no glow around the objects.

1. CLOSED: the notebook lying on the table, plain cover, the bookmark hanging out at the bottom.
2. CLOSED WITH NEWS: the same notebook, same position, with one loose cream page sticking out of it and the cover slightly lifted.
3. OPEN: the same notebook, open flat, two completely blank cream pages with slightly worn edges.

No text, no letters, no numbers, no labels.
```

**11h. Apagador de giz (Desfazer).** Anexe `v2_peca_carimbo.jpg`.

```text
The attached image is only the STYLE reference: same thick loose black outline, same woodcut hatching, same flat two-tone cel shading, same warm light from the top-left, same viewing angle. Do NOT draw the stamp. Draw a new object that clearly belongs to the same set: a chalkboard eraser, a block of light wood with a thick dark felt pad under it, dusty with white chalk.

LANDSCAPE 16:9, highest resolution. Three items in ONE row, same scale, centered, wide empty space between them, nothing cut off. Background: one flat plain green #33CC33, no texture, no shadows, no glow around the objects.

1. READY: the eraser resting on its felt, seen from the same angle as the stamp, a little chalk dust on the felt edge.
2. IN USE: the same eraser, tilted, sweeping to the left, with a short smear of white chalk behind it and a few specks of dust.
3. OFF: exactly the same as number 1, but clean, with no chalk dust, all colors slightly duller.

No text, no letters, no numbers, no labels.
```

**12. Madeira da mesa (fundo).** O fundo de hoje foi montado por código com duas tábuas do campo e tem defeitos: nós espelhados, pó de giz repetido e veio esticado. Agora são duas imagens pintadas inteiras, uma por formato. A luz da lamparina e a noite já vêm pintadas, e o código deixa de somar a sua. **Recebidas em 19/12/2026** (`v2_madeira_pc.jpg` e `v2_madeira_celular.jpg`) e já no jogo.

**12a. Computador, 2K (2560 × 1440).** Anexe `v2_campo_pc.jpg`.

```text
The attached image is an approved game illustration. Paint ONLY its wooden table, completely EMPTY, as a finished background. Remove every object and every drawing: no lantern, no bird, no cards, no flags, no rope, no slate, no bottle caps, no stamp, no sack, no box, no chalk lines, no chalk dust, no doodles. Where an object was, paint the wood that would be under it, with no shadow or outline left behind.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. No border, no frame, no table edge visible. Seen from directly above, perfectly flat, no perspective.

STYLE: exactly the same as the attached image: hand-inked illustration, loose ink lines of varying thickness for the grain, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain. NOT photorealistic, NOT 3D, NOT pixel art, no blur, no plastic shine.

WOOD: four wide horizontal planks of slightly different heights, running the full width. Thin dark uneven seams between them. Long flowing grain lines, every plank different. Only four small knots in the whole image, each one unique, all of them near the left and right edges, never in the center. A few short cracks and worn scratches near the edges. Nothing mirrored, nothing repeated, no tiling.

CENTER: the middle 50% of the width and the middle 70% of the height is the calmest area: low contrast, few thin grain lines, even dark brown around #5A3A2A. White chalk lines and white text will be placed there and must be easy to read.

LIGHT: one warm oil-lamp glow coming from outside the top-left corner, amber brown #8A5A34, fading softly before it reaches the center. The right side and the bottom fall into deep indigo night, dark brown-violet #2A1E2C in the corners. Soft transitions, no visible lamp, no hard light beam, no hard shadows.

COLORS: only browns, amber and indigo. No red, yellow, green or bright blue.

No text, no letters, no numbers, no symbols, no watermark.
```

**12b. Celular, Full HD em pé (1080 × 1920).** Só depois de escolher a 12a. Anexe a 12a escolhida e depois `v2_campo_celular.jpg`.

```text
The FIRST attached image is the approved wooden table. The SECOND is only a reference for the framing and the light of the phone version. Paint the SAME table as the first image, in PORTRAIT, completely EMPTY: same wood, same ink line, same colors, same hatching. Do not crop, rotate, stretch or mirror the first image: repaint it for this format.

Ignore every object and drawing of the second image: no lantern, no bird, no cards, no flags, no rope, no slate, no bottle caps, no stamp, no sack, no box, no chalk lines, no chalk dust, no doodles, and no shadow left behind by them.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. No border, no frame, no table edge visible. Seen from directly above, perfectly flat, no perspective.

WOOD: seven wide HORIZONTAL planks of slightly different heights, running the full width. Thin dark uneven seams. Grain at the same scale as the first image, every plank different. Only three small knots, each one unique: one near the top right, two in the bottom quarter, close to the side edges. Nothing mirrored, nothing repeated, no tiling.

CENTER: from 20% to 80% of the height is the calmest area: low contrast, few thin grain lines, even dark brown around #5A3A2A. White chalk lines and white text will be placed there and must be easy to read. Keep the outer 10% of the left and right sides free of important details: tall phones crop them.

LIGHT: one warm oil-lamp glow from outside the top-left corner, amber brown #8A5A34, covering only the top quarter and fading softly. The bottom and the right side fall into deep indigo night, dark brown-violet #2A1E2C in the corners. Soft transitions, no visible lamp, no hard light beam, no hard shadows.

COLORS: only browns, amber and indigo. No red, yellow, green or bright blue.

No text, no letters, no numbers, no symbols, no watermark.
```

**13. Sinais das junções, em giz.** Hoje `+ × = ≠` são plaquinhas pretas com letra comum. Viram giz, escritos na junção entre duas cartas. O fundo preto liso é de propósito: o código transforma o brilho em transparência, e o pó de giz sai inteiro no recorte. Na mesa, o código apaga um pouco a linha do tabuleiro atrás do sinal, para o giz não ficar em cima de giz. **Recebidas em 19/12/2026** (`v2_giz_sinais.jpg` e `v2_giz_numeros.jpg`) e já no jogo.

**13a. Os quatro sinais.** Anexe `v2_campo2_pc.jpg`.

```text
The attached image is an approved game illustration. Use it ONLY as the reference for the WHITE CHALK: the same dry, grainy stroke of the tic-tac-toe grid lines, with small gaps, rough edges and a little dust. Do not draw the table, the cards or any object.

FORMAT: LANDSCAPE 16:9, highest resolution. Background: one flat pure black #000000, perfectly uniform. No wood, no texture, no gradient, no vignette, no frame, no grid lines between the items.

CONTENT: hand-drawn chalk math signs in a table of 4 columns and 3 rows, 12 drawings in total. All of them the same height, centered in their own space, with wide empty black space around each one. Nothing touches, nothing is cut off.
- Column 1: PLUS sign +
- Column 2: MULTIPLICATION sign ×, two diagonal strokes crossing in the middle, both the same length
- Column 3: EQUALS sign =, two parallel horizontal strokes with a clear gap between them
- Column 4: NOT EQUAL sign ≠, the same equals sign crossed by one single diagonal stroke
The three rows are three different handwritten versions of the same four signs: same size, same thickness, only small natural differences of the hand.

STROKE: thick and bold, about one fifth of the height of the sign, confident single strokes with blunt ends. The signs will be shown very small, about 20 pixels tall, so each one must be recognized at a glance: solid in the middle of the stroke, grainy only at the edges. A very light touch of chalk dust close to the strokes, never filling the gaps of = and ≠.

COLOR: only warm white chalk #EFE6D6 on black. No other color, no glow, no outline, no shadow, no 3D.

No other letters, no numbers, no words, no labels, no watermark.
```

**13b. Algarismos em giz (opcional).** Serve para o `+120` que aparece na casa e para os pontos da jogada, com a mesma letra dos sinais. Anexe a 13a escolhida.

```text
The attached image shows approved chalk signs. Draw new characters with EXACTLY the same chalk: same warm white #EFE6D6, same stroke thickness, same grain, same blunt ends, same handwriting.

FORMAT: LANDSCAPE 16:9, highest resolution. Background: one flat pure black #000000, perfectly uniform. No texture, no gradient, no frame, no lines between the items.

CONTENT: 12 characters in a table of 6 columns and 2 rows, all the same height, sitting on the same baseline, centered in their own space, with wide empty black space around each one:
- Row 1: 0 1 2 3 4 5
- Row 2: 6 7 8 9 + ×
Each character appears exactly once, upright, not tilted.

SHAPES: simple, rounded, handwritten and very easy to read at small size. The 1 is a single stroke with a small flag. The 4 is open at the top. The 6 and the 9 are clearly different. The 7 has no crossbar. The holes of 0, 4, 6, 8 and 9 stay open and clean.

No other letters, no words, no labels, no glow, no outline, no shadow, no watermark.
```

**14. Menu inicial.** **Trocado em 23/12/2026 pela decisão 21.** É a mesma mesa em outra posição, com o **Caderno aberto** no meio, como na referência antiga do menu (`velhaco_design_menuprincipal_v2.jpeg`). As páginas vêm **vazias**: o código escreve os itens, porque eles mudam com o idioma e com a partida salva. A gralha também não vem na pintura: ela entra por cima, com as poses aprovadas, para piscar e falar. Página da esquerda: Continuar e Jogar. Página da direita: Desafios da Velha, Armazém, Caderno, Tutorial, Regras e Opções. O Banco fica no pé da página, com uma tampinha. **Recebidas em 19/12/2026** (`v2_menu_pc.jpg`, `v2_menu_celular.jpg` e `v2_logo.jpg`) e já no jogo. O logo entra inteiro; separar as 7 letras, para ganhar uma a uma, fica no VEL-67.

**14a. Menu no computador, 2K.** Anexe, nesta ordem: `v2_campo2_pc.jpg` e `v2_peca_caderninho.jpg`.

```text
The FIRST attached image is the approved game table: use it as the exact reference for the STYLE, the wood, the oil lantern, the light and the colors. The SECOND image is the approved notebook: use it as the exact reference for the notebook's cover, paper, corners and drawing style. Paint a new finished scene with them: the main menu background of the same game.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- NOTEBOOK: one large open notebook, the hero of the image, perfectly straight, not tilted. It goes from 24% to 76% of the width and from 25% to 95% of the height. Two big cream pages #F3E3C3 of the same size, with very faint ruled lines, a soft fold in the middle, slightly worn corners and the same dark cover showing as a thin edge around them. Both pages are completely BLANK and calm: dark text will be written on them later. A thin ribbon bookmark comes out at the bottom.
- TITLE AREA: from 28% to 72% of the width and from 3% to 22% of the height, only calm dark wood, nothing on it. The logo goes there later.
- LANTERN: the same lit oil lantern of the first image, same size and same place, cut by the top-left corner.
- LEFT SIDE, under the lantern, from 3% to 21% of the width and from 45% to 95% of the height: a small loose group of fair objects lying on the table: a small tambourine, a folded paper kite with a string, and two plain brass bottle caps. They do not touch the notebook.
- RIGHT SIDE, from 79% to 98% of the width and from 35% to 97% of the height: EMPTY wood. A character will stand there later.
- TOP-RIGHT: a short piece of rope with three small cream and dark indigo pennants, cut by the corner.
- A few faint white chalk doodles only near the edges: one tiny tic-tac-toe, one star. A little chalk dust.

LIGHT: one warm light from the lantern at the top-left, reaching the left page softly. Deep indigo night on the right and at the bottom corners. The two pages stay evenly lit and easy to read, with no dark shadow across them.

COLORS: browns, amber, cream, brass and indigo. Strong red, yellow, green and blue appear only in small touches on the tambourine and the kite.

Do NOT draw: any bird, any person, any playing card, any dice, any button, any icon, any pencil, any writing on the pages.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**14b. Menu no celular, Full HD em pé.** Só depois de escolher a 14a. Anexe, nesta ordem: a 14a escolhida e `v2_campo2_celular.jpg`.

```text
The FIRST attached image is the approved main menu of the game. The SECOND is the approved phone screen of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME menu scene in PORTRAIT: same wood, same notebook, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

LAYOUT (percent of the image). Tall phones crop the outer 9% of the left and right sides, so keep everything important inside:
- NOTEBOOK: the same notebook, now showing ONE single tall page, perfectly straight, not tilted, from 13% to 87% of the width and from 27% to 94% of the height. Cream paper #F3E3C3 with very faint ruled lines, the dark cover showing as a thin edge around it, the spine on the left side. The page is completely BLANK and calm: dark text will be written on it later. The ribbon bookmark comes out at the bottom.
- LANTERN: the same lit oil lantern, cut by the top-left corner, from 0% to 24% of the width and from 0% to 14% of the height.
- TITLE AREA: from 26% to 88% of the width and from 4% to 14% of the height, only calm dark wood, nothing on it. The logo goes there later.
- From 55% to 88% of the width and from 15% to 27% of the height: EMPTY wood. A character will stand there later, on the top edge of the page.
- Bottom strip, under the notebook: only wood, with one plain brass bottle cap near the left side.
- One faint chalk star and a little chalk dust near the edges. No other objects: the phone version is cleaner.

LIGHT: the warm lantern light covers only the top quarter and fades softly. Deep indigo night at the bottom and on the right edge. The page stays evenly lit and easy to read, with no dark shadow across it.

COLORS: browns, amber, cream, brass and indigo.

Do NOT draw: any bird, any person, any playing card, any dice, any button, any icon, any pencil, any writing on the page.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**14c. Logo.** As 7 letras vêm separadas, porque no jogo elas são ganhas uma a uma. Anexe, nesta ordem: `v2_campo2_pc.jpg` e `Downloads\VELHACO\menu\F1_logo.png`.

```text
Design the logo of a card game: the single word VELHACO, spelled exactly V-E-L-H-A-C-O, seven capital letters, in this order, in ONE row.

REFERENCES: the FIRST attached image gives the drawing style: loose black ink outline, flat two-tone shading, light woodcut hatching. The SECOND image is the old logo: keep only its idea, hand-painted fairground letters with small curled serifs, a larger V at the start and a long brush stroke under the word. Redraw it completely. Not pixel art.

LETTERS: hand-painted Brazilian street fair sign lettering, bold, wide and very easy to read even when small. Warm cream paint #F3E3C3 with a thick dark ink outline #17131F, and a flat amber shade #C98A3A on the lower right of each letter. A little uneven, like real brush work, but all letters sit on the same baseline. The V is about 20% taller than the others.

SPACING: the seven letters are SEPARATE objects. Leave a clear empty gap between every two letters, about one fifth of a letter wide. No letter touches another letter, and the serifs do not cross the gaps.

UNDER THE WORD: one single brush stroke in the same cream paint with the same outline, a little curved, thicker in the middle. It does not touch any letter.

FORMAT: LANDSCAPE 16:9, highest resolution. The word is centered and fills about 85% of the width, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no texture, no shadow, no glow around the letters.

Only the word VELHACO. No other text, no symbols, no icons, no subtitle, no watermark.
```

**15. Armazém.** Galpão fixo no fundo da Feira, com 4 vendedores: um de cada vez na tela. É o balcão visto de cima, com a mesma madeira e a mesma luz. A pintura traz **superfícies vazias**: 4 placas de madeira (os vendedores, que são as abas) e uma folha grande de papel (a lista, que rola). O código escreve nomes, preços e botões. Cada vendedor é representado pelas suas ferramentas, sem pessoas: elas vêm numa folha à parte (15c), para aparecer na placa e no alto da lista. Nada de caixa fechada nem embrulho, para não parecer caixa surpresa (RN-02). **Recebidas e no jogo em 19/12/2026** (`v2_armazem_pc.jpg`, `v2_armazem_celular.jpg`, `v2_armazem_ferramentas.jpg`): placa, folha, rolo de corda e ferramentas são peças soltas nas medidas da imagem, para a folha crescer com a tela. A placa do vendedor aberto fica clara e sublinhada. **Prévia** (pedido do usuário, 19/12/2026): toda linha tem miniatura, e o toque abre a ficha com o leque de cartas do baralho, o verso ou a carta especial, mesmo do que está trancado. O rolo de corda deu lugar a um monte de Tostões com o saldo escrito na ardósia do meio. A barra de rolagem não aparece; a lista some aos poucos embaixo quando continua.

**15a. Armazém no computador, 2K.** Anexe, nesta ordem: `v2_menu_pc.jpg` e `v2_campo2_pc.jpg`.

```text
The two attached images are approved screens of the same card game. Use them as the exact reference for the STYLE, the wood, the paper, the oil lantern, the light and the colors. Paint a new finished background for another screen of this game: the counter of an old warehouse at the end of a night fair.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks, a little older and more worn than in the menu.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- FOUR SIGNS, on the left: four identical wooden signboards stacked in one column, perfectly straight, from 4% to 25% of the width. First sign from 29% to 43% of the height, second from 46% to 60%, third from 63% to 77%, fourth from 80% to 94%. Light brown wood with a thick dark ink outline, a thin cream painted line as a border and a small nail at each end. Completely BLANK.
- PRICE LIST, in the center and right: one single very large sheet of cream paper #F3E3C3, perfectly straight, from 29% to 96% of the width and from 17% to 95% of the height, held by four brass tacks in the corners, with slightly torn and worn edges. No ruled lines. The sheet is completely BLANK, calm and evenly lit: a long list in dark ink will be written on it later.
- TITLE AREA: from 29% to 72% of the width and from 2% to 14% of the height, only calm dark wood, nothing on it.
- TOP-RIGHT, from 76% to 97% of the width and from 2% to 14% of the height: one small coil of rope and one plain brass bottle cap.
- A little sawdust and chalk dust only near the edges.

LIGHT: one warm light from the lantern at the top-left, reaching the signs softly. Deep indigo night on the right and at the bottom corners. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no prices, no logo, no watermark anywhere.
```

**15b. Armazém no celular, Full HD em pé.** Só depois de escolher a 15a. Anexe, nesta ordem: a 15a escolhida e `v2_menu_celular.jpg`.

```text
The FIRST attached image is the approved warehouse screen of the game. The SECOND is the approved phone menu of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME warehouse counter in PORTRAIT: same wood, same signs, same paper, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

LAYOUT (percent of the image). Tall phones crop the outer 9% of the left and right sides, so keep everything important inside:
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 88% of the width and from 1% to 9% of the height, only calm dark wood, nothing on it.
- FOUR SIGNS: the same blank wooden signboards in 2 columns and 2 rows, perfectly straight. Left column from 12% to 49% of the width, right column from 51% to 88%. First row from 11% to 17% of the height, second row from 18.5% to 24.5%. Completely BLANK.
- PRICE LIST: the same single large sheet of cream paper #F3E3C3, perfectly straight, from 11% to 89% of the width and from 27% to 98% of the height, held by two brass tacks at the top corners. No ruled lines. Completely BLANK, calm and evenly lit.
- Nothing else. The phone version is cleaner.

LIGHT: the warm lantern light covers only the top quarter and fades softly. Deep indigo night at the bottom and on the right edge. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no prices, no logo, no watermark anywhere.
```

**15c. As ferramentas dos 4 vendedores.** Anexe, nesta ordem: `v2_peca_caixote.jpg` e `v2_peca_carimbo.jpg`.

```text
The attached images show approved objects of a card game. They are the STYLE reference: same thick loose black outline, same woodcut hatching, same flat two-tone cel shading, same warm light from the top-left, same viewing angle. Draw four NEW objects that clearly belong to the same set. Do not draw the objects of the references again, except where asked.

LANDSCAPE 16:9, highest resolution. Four items in ONE row, all the same visual size, centered in their own space, wide empty space between them, nothing touches, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no texture, no shadows, no glow around the objects.

1. THE DECK SELLER: three decks of cards side by side in a small open wooden tray, seen from the back. The card backs are dark indigo with a simple cream border, with no symbols.
2. THE GOLDSMITH: a small brass balance scale with two empty plates, and a jeweler's magnifying glass leaning on its base.
3. THE PRINTER: a wooden ink roller with dark indigo ink, lying next to a small carved woodblock that shows one simple sun.
4. THE SECOND-HAND SHOP: a small old leather suitcase, wide open and empty, with one blank paper price tag tied to its handle by a string.

Each object must be recognized at a glance even when shown very small, about 60 pixels: clear silhouette, few details. Avoid any green on the objects.

No people, no hands, no birds, no dice, no coins, no text, no letters, no numbers, no labels, no watermark.
```

**16. Monte de Tostões com ardósia.** Hoje o saldo do Armazém usa um monte montado por código com as tampinhas aprovadas. Esta é a versão pintada. **Recebida e no jogo em 19/12/2026** (`v2_tostoes_banco.jpg`): placa de madeira com ardósia, uma peça só (`saldoT`), em toda tela em que se gasta (Armazém, mesa de montagem, Mascate, eventos e mapa) e dentro do Caderno, no menu. O "T$ 9.999" pintado foi apagado, e o código escreve o saldo. Anexe, nesta ordem: `v2_peca_tampinhas.jpg` e `v2_peca_plaquinha.jpg`.

```text
The FIRST attached image shows the approved bottle caps that are the money of a card game. The SECOND shows the approved black slate signs of the same game. Draw ONE new object that joins them: a generous pile of these bottle caps with a blank slate sign resting in the middle of it. Same thick loose black outline, same woodcut hatching, same flat two-tone cel shading, same warm light from the top-left.

LANDSCAPE 16:9, highest resolution. Three versions of the object in ONE row, same scale, centered, wide empty space between them, nothing touches, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no texture, no shadows, no glow around the objects.

THE OBJECT: seen from directly above, almost flat. A wide blank slate sign, exactly 2.6 times wider than tall, perfectly straight, with notched corners and a thin cream chalk border. Brass bottle caps lie all around it and slightly under its edges, at different angles, some face up and some upside down. The slate is completely BLANK, calm and evenly dark: a number will be written on it later. No cap covers the slate.

1. FEW: five caps around the slate.
2. SOME: twelve caps around the slate.
3. MANY: more than twenty caps, piled in two layers around the slate.

The caps that are face up are plain, with no symbol. Avoid any green on the objects.
No people, no hands, no real coins, no bank notes, no text, no letters, no numbers, no watermark.
```

**17. Escolha do baralho.** É a mesa onde o jogador pega o baralho antes de entrar na partida. A tela já está no jogo com as peças prontas; esta arte dá lugar próprio a cada coisa: 5 bandejas vazias, onde o código põe os montes de cartas, a folha da prévia e a tabuleta do JOGAR. **Recebidas e no jogo em 19/12/2026** (`v2_escolha_pc.jpg`, `v2_escolha_celular.jpg`, `v2_escolha_pecas.jpg`). O letreiro é montado lâmpada por lâmpada, para servir a qualquer largura, e apaga quando o baralho está trancado. O cadeado aberto ficou guardado.

**17a. Escolha do baralho no computador, 2K.** Anexe, nesta ordem: `v2_armazem_pc.jpg` e `v2_peca_caixote.jpg`.

```text
The FIRST attached image is an approved screen of a card game: use it as the exact reference for the STYLE, the wood, the paper, the signboards, the oil lantern, the light and the colors. The SECOND shows the approved wooden crate of the same game: use it only for how small wooden boxes are drawn. Paint a new finished background for another screen: the table where the player picks a deck of cards before the game starts.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- TITLE AREA: from 24% to 94% of the width and from 2% to 15% of the height, only calm dark wood, nothing on it.
- FIVE TRAYS: five identical shallow wooden trays in one row, perfectly straight and upright, each 13% of the width and 32% of the height, taller than wide. Their centers are at 13%, 32%, 50%, 69% and 87% of the width. All go from 18% to 50% of the height. Thin wooden rim with a thick dark ink outline, the inside lined with dark indigo cloth. All trays are completely EMPTY: a deck of cards will be placed in each one later.
- NAME AREA: from 50% to 55% of the height, only calm dark wood below the trays.
- SHEET: one large sheet of cream paper #F3E3C3, perfectly straight, from 6% to 71% of the width and from 57% to 94% of the height, held by four brass tacks in the corners, with slightly torn edges. No ruled lines. Completely BLANK, calm and evenly lit.
- PLAY SIGN: one big wooden signboard, perfectly straight, from 75% to 95% of the width and from 66% to 84% of the height. Light brown wood, thick dark ink outline, a cream painted border, and a row of small round lit fairground bulbs all around the edge. Completely BLANK.

LIGHT: one warm light from the lantern at the top-left, plus a soft warm glow around the play sign. Deep indigo night on the right and at the bottom corners. No dark shadow across the paper or the trays.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any playing card, any bird, any person, any hand, any dice, any coin, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**17b. Escolha do baralho no celular, Full HD em pé.** Só depois de escolher a 17a. Anexe, nesta ordem: a 17a escolhida e `v2_armazem_celular.jpg`.

```text
The FIRST attached image is the approved deck selection screen of the game. The SECOND is an approved phone screen of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME deck table in PORTRAIT: same wood, same trays, same paper, same play sign, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 95% of the width and from 1% to 10% of the height, only calm dark wood, nothing on it.
- FIVE TRAYS: the same five EMPTY trays with dark indigo cloth in one single row, perfectly straight, from 4% to 96% of the width and from 12% to 26% of the height, with a small gap between them.
- SHEET: the same single sheet of cream paper #F3E3C3, perfectly straight, from 5% to 95% of the width and from 28% to 86% of the height, held by four brass tacks in the corners. No ruled lines. Completely BLANK, calm and evenly lit.
- PLAY SIGN: the same wooden signboard with small lit bulbs around the edge, from 8% to 92% of the width and from 88.5% to 97.5% of the height. Completely BLANK.
- Nothing else. The phone version is cleaner.

LIGHT: the warm lantern light covers only the top quarter and fades softly, plus a soft warm glow around the play sign. Deep indigo night on the right edge. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any playing card, any bird, any person, any hand, any dice, any coin, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**17c. Cadeado e tabuleta do JOGAR.** O cadeado fica por cima do baralho que o jogador ainda não tem. A tabuleta apagada aparece quando não dá para jogar com ele. Anexe, nesta ordem: a 17a escolhida e `v2_peca_caixote.jpg`.

```text
The attached images show the approved look of a card game. They are the STYLE reference: same thick loose black outline, same woodcut hatching, same flat two-tone cel shading, same warm light from the top-left. Draw four objects that clearly belong to the same set.

LANDSCAPE 16:9, highest resolution. A grid of 2 by 2, each item centered in its own space, wide empty space between them, nothing touches, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no texture, no shadows, no glow around the objects. Everything seen straight from the front, perfectly straight, no perspective.

TOP LEFT: one old brass padlock, closed, with a simple keyhole.
TOP RIGHT: the same padlock, open, with its shackle raised to one side.
BOTTOM LEFT: the same blank wooden play sign as in the first image, exactly 3 times wider than tall, with a cream painted border and small round bulbs all around the edge, all bulbs LIT in warm yellow.
BOTTOM RIGHT: exactly the same sign, same size and same position of every bulb, but all bulbs are OFF, grey and dull, and the wood is darker.

The padlock must be recognized at a glance even when shown very small, about 24 pixels: clear silhouette, few details. Avoid any green on the objects.
No people, no hands, no birds, no cards, no coins, no text, no letters, no numbers, no watermark.
```

**18. Cartas do Numerólogo.** **Recebida e no jogo em 19/12/2026** (`v2_folha6_numerologo.jpg`). **Trocada em 22/12/2026** pela arte em alta (`cartas-numerologo/`), uma peça por imagem. O estilo é de caderno de aritmética: papel quadriculado, moldura de régua e os quatro objetos da feira desenhados como exercício de geometria. Só há cartas numeradas, então uma folha basta. Número e símbolo são escritos pelo jogo, por isso o canto vem vazio. Anexe, nesta ordem: `v2_cartas_aprovadas.jpg` e `v2_folha4_monocromo.jpg`.

```text
The FIRST attached image shows the approved cards of the basic deck of a card game. The SECOND shows another deck of the same game, with the same four objects redrawn in another style. Draw a NEW deck for the same game: THE NUMEROLOGIST, a deck of pure arithmetic. Keep the same card layout and the same four objects, so that the player recognizes them at once, but redraw everything as if it came from an old school geometry notebook.

STYLE: hand-inked woodcut line with thick loose dark ink #17131F, flat colors, light hatching, subtle paper grain, exactly like the attached cards. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

SHEET: LANDSCAPE 4:3, highest resolution. A perfectly regular grid of 16 cards, 4 columns and 4 rows, all exactly the same size, perfectly straight, portrait cards with proportion 3:4 and slightly rounded corners, the same gap between all of them, seen flat from the front. Background: one flat plain dark indigo #1E1B45, no shadows, no glow, no texture.

ROWS are the color of the frame: row 1 RED #D8343F, row 2 YELLOW #F2A71B, row 3 GREEN #3E9B4F, row 4 BLUE #2477C9. Only the frame and the colored parts of the drawing change from one row to another.
COLUMNS are the object: column 1 a TAMBOURINE (its shape reads as a circle), column 2 a striped FAIR TENT (reads as a triangle), column 3 a decorated square TILE (reads as a square), column 4 a diamond KITE with a short tail (reads as a diamond). The drawing in one column is exactly the same in the 4 rows.

THE SAME LAYOUT ON ALL CARDS: the colored frame takes 11% of the card width on every side, and has the same thickness on all cards. Inside it, the window. The object sits at the BOTTOM RIGHT of the window and takes about 60% of it. The TOP LEFT corner of the window, 35% of its width and 45% of its height, is completely EMPTY: the number and the suit symbol will be written there later.

WHAT MAKES THIS DECK SPECIAL:
- WINDOW: cream graph paper #F3E3C3 with thin pale blue-grey squares, the same on all 16 cards. The lines are very light, so that a dark number written on them reads perfectly.
- FRAME: a wooden school RULER painted in the color of the row, going around the card, with small dark measuring ticks along the inner edge: short ticks, and one longer tick every five. To tell the colors apart without seeing color, each row also has its own pattern on the ruler: RED has thin diagonal stripes, YELLOW has small dots, GREEN has a diagonal grid, BLUE has thin horizontal lines.
- OBJECTS: drawn in ink like a geometry exercise, with clean confident lines, one or two thin construction lines that pass a little beyond the edges, one small compass arc and flat color of the row in a few parts. The shape of each object stays bold and simple.
- The mood is neat, exact and clever. Nothing messy.

No text, no letters, no numbers, no suit symbols, no birds, no people, no logo, no watermark anywhere. The ruler has ticks only, never digits.
```

**19a. Cartas do Caos: as numeradas.** **Recebida e no jogo em 19/12/2026** (`v2_folha7_caos.jpg`). A arte veio com as cores dos desenhos trocadas (pandeiro vermelho em todas as linhas, barraca verde azul, azulejo azul verde): só os desenhos da linha vermelha foram usados e recoloridos pelas 4 Famílias; as molduras estavam certas. O estilo é azulejo quebrado: a carta parece ter caído no chão e sido colada de novo, torta. Anexe, nesta ordem: `v2_cartas_aprovadas.jpg` e `v2_folha4_monocromo.jpg`.

```text
The FIRST attached image shows the approved cards of the basic deck of a card game. The SECOND shows another deck of the same game, with the same four objects redrawn in another style. Draw a NEW deck for the same game: CHAOS, a deck of broken tiles. Keep the same card layout and the same four objects, so that the player recognizes them at once, but redraw everything as glazed Brazilian tiles that fell, broke and were glued back together crooked.

STYLE: hand-inked woodcut line with thick loose dark ink #17131F, flat colors, light hatching, subtle paper grain, exactly like the attached cards. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

SHEET: LANDSCAPE 4:3, highest resolution. A perfectly regular grid of 16 cards, 4 columns and 4 rows, all exactly the same size, perfectly straight, portrait cards with proportion 3:4 and slightly rounded corners, the same gap between all of them, seen flat from the front. Background: one flat plain dark indigo #1E1B45, no shadows, no glow, no texture.

ROWS are the color of the frame: row 1 RED #D8343F, row 2 YELLOW #F2A71B, row 3 GREEN #3E9B4F, row 4 BLUE #2477C9. Only the frame and the colored parts of the drawing change from one row to another.
COLUMNS are the object: column 1 a TAMBOURINE (its shape reads as a circle), column 2 a striped FAIR TENT (reads as a triangle), column 3 a decorated square TILE (reads as a square), column 4 a diamond KITE with a short tail (reads as a diamond). The drawing in one column is exactly the same in the 4 rows.

THE SAME LAYOUT ON ALL CARDS: the colored frame takes 11% of the card width on every side, and has the same thickness on all cards. Inside it, the window. The object sits at the BOTTOM RIGHT of the window and takes about 60% of it. The TOP LEFT corner of the window, 35% of its width and 45% of its height, is completely EMPTY: the number and the suit symbol will be written there later.

WHAT MAKES THIS DECK SPECIAL:
- WINDOW: cream glazed ceramic #F3E3C3 with two or three thin dark cracks that start at the edges. The cracks never cross the empty top left corner.
- FRAME: a border made of broken pieces of glazed tile in the color of the row, of different sizes, slightly crooked, with thin dark gaps between them and one or two small missing chips. The OUTER edge of the card stays perfectly straight and complete, with slightly rounded corners. To tell the colors apart without seeing color, the pieces of each row have their own painted pattern: RED has diagonal stripes, YELLOW has dots, GREEN has a diagonal grid, BLUE has waves.
- OBJECTS: each object is a mosaic of 6 to 9 large shards that do not fit perfectly: one piece is a little turned, one is a little out of place. The whole shape is still recognized at a glance. Flat color of the row in some shards, cream and dark ink in the others.
- The mood is mischievous and lively, never violent or sad. No blood, no weapons, no sharp objects pointed at the viewer.

No text, no letters, no numbers, no suit symbols, no birds, no people, no logo, no watermark anywhere.
```

**19b. Cartas do Caos: as de ação.** **Recebida e no jogo em 19/12/2026** (`v2_folha8_caos_especiais.jpg`). Usados: Coringa 1, Limpar 2, Pedra 1, sapo e mão com cartas. O Caos vive de Coringas e de Limpar. Só depois de escolher a 19a. Anexe, nesta ordem: a 19a escolhida e `v2_folha2_especiais.jpg`.

```text
The FIRST attached image shows the approved numbered cards of the CHAOS deck: use it as the exact reference for the style, the broken tile frame, the cracks, the card size and the colors. The SECOND shows the approved special cards of the basic deck: use it only to know what each special card shows. Draw the special cards of the CHAOS deck.

STYLE: hand-inked woodcut line with thick loose dark ink #17131F, flat colors, light hatching, subtle paper grain, exactly like the attached cards. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

SHEET: LANDSCAPE 16:9, highest resolution. A perfectly regular grid of 12 cards, 6 columns and 2 rows, all exactly the same size, perfectly straight, portrait cards with proportion 3:4 and slightly rounded corners, the same gap between all of them, seen flat from the front. Background: one flat plain dark indigo #1E1B45, no shadows, no glow, no texture.

ROW 1, from left to right:
1. WILD: the same black, white and brown jay of the second image, standing with its small wooden box, on a background of four broken tile areas in red, yellow, green and blue. Frame of mixed shards of the four colors.
2. WILD, variation: the same jay with open wings, the four colored areas more scattered.
3. CLEAR: the straw broom sweeping away small tile shards, on cream cracked ceramic. Frame of grey shards.
4. CLEAR, variation: the same broom, with a faded chalk tic-tac-toe grid being swept away.
5. STONE: three stacked rocks with a small plant, on cream cracked ceramic. Frame of dark grey shards.
6. STONE, variation: one single cracked rock.

ROW 2, from left to right:
1 to 4. SKIP: a jumping frog made of mosaic shards, centered, in cream and dark ink, on a full background of the frame color. The same drawing on four cards: RED, YELLOW, GREEN and BLUE, each with the frame pattern of its color.
5. DRAW TWO: a hand holding two small blank cards, made of mosaic shards, in cream and dark ink, on a full RED background. The top left corner is empty.
6. DRAW TWO, variation: only two small blank crooked cards, without the hand, on a full RED background. The top left corner is empty.

The jay keeps the same design, the same proportions and the same colors of the second image. Only the world around it is broken.
The mood is mischievous and lively, never violent or sad.
No text, no letters, no numbers, no suit symbols, no people except the hand, no logo, no watermark anywhere.
```

**20. Mascate.** **20a e 20b recebidas em 19/12/2026** (`v2_mascate_pc.jpg`, `v2_mascate_celular.jpg`). A caixa entra em peças, e a etiqueta cresce com o texto. A gralha abre a caixinha e mostra 4 mercadorias. A tela já está no jogo com as peças prontas; a arte dá à caixa a cara dela. Tudo vem vazio: o código põe as tampinhas, os nomes e os preços, e a gralha é a peça já aprovada.

**20a. Mascate no computador, 2K.** Anexe, nesta ordem: `v2_escolha_pc.jpg` e `v2_gralha_aprovada.jpg`.

```text
The FIRST attached image is an approved screen of a card game: use it as the exact reference for the STYLE, the wood, the paper, the light bulb sign, the oil lantern, the light and the colors. The SECOND shows the approved jay of the same game: look only at the small wooden box it carries. Paint a new finished background for another screen: that small box, now open and very large, as the counter of a traveling peddler at a night fair.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- TITLE AREA: from 24% to 70% of the width and from 2% to 18% of the height, only calm dark wood, nothing on it.
- EMPTY CORNER, top right: from 72% to 96% of the width and from 2% to 20% of the height, only calm dark wood.
- LEFT AREA: from 2% to 24% of the width and from 24% to 98% of the height, only calm dark wood: a character will stand there later.
- THE OPEN BOX: one wide shallow wooden box with brass corners and a worn leather strap at each end, perfectly straight, from 26% to 96% of the width and from 22% to 70% of the height. Inside, FOUR equal compartments side by side, lined with dark indigo cloth. In the lower half of each compartment lies one blank cream paper tag #F3E3C3, perfectly straight, as wide as the compartment, with a small punched hole and a string. Everything is completely EMPTY and BLANK.
- TRAY: one long low wooden tray, perfectly straight, from 26% to 66% of the width and from 75% to 94% of the height, with FIVE round empty hollows in one row, for bottle caps.
- SMALL SIGN: one blank wooden signboard from 68% to 80% of the width and from 78% to 91% of the height.
- BIG SIGN: one blank wooden signboard with small lit fairground bulbs around the edge, from 82% to 96% of the width and from 75% to 94% of the height.

LIGHT: one warm light from the lantern at the top-left, plus a soft warm glow around the big sign. Deep indigo night on the right and at the bottom corners. No dark shadow across the paper tags.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any bottle cap, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no prices, no logo, no watermark anywhere.
```

**20b. Mascate no celular, Full HD em pé.** Só depois de escolher a 20a. Anexe, nesta ordem: a 20a escolhida e `v2_escolha_celular.jpg`.

```text
The FIRST attached image is the approved peddler screen of the game. The SECOND is an approved phone screen of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME peddler's open box in PORTRAIT: same wood, same box, same paper tags, same signs, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TOP AREA: from 24% to 96% of the width and from 1% to 19% of the height, only calm dark wood, nothing on it.
- THE OPEN BOX: one tall shallow wooden box with brass corners, perfectly straight, from 4% to 96% of the width and from 20% to 69% of the height. Inside, FOUR equal compartments stacked in one column, lined with dark indigo cloth. In each compartment, a blank cream paper tag fills the right 78% of the width, and the left 22% shows only empty cloth.
- TRAY: the same long low tray with FIVE round empty hollows in one row, from 4% to 96% of the width and from 71% to 79% of the height.
- LOWER AREA: from 80% to 89% of the height, only calm dark wood.
- SMALL SIGN: the same blank signboard from 4% to 38% of the width and from 90.5% to 98% of the height.
- BIG SIGN: the same blank signboard with small lit bulbs from 41% to 96% of the width and from 90% to 98.5% of the height.

LIGHT: the warm lantern light covers only the top quarter and fades softly, plus a soft warm glow around the big sign. No dark shadow across the paper tags.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any bottle cap, any closed box, any gift, any button, any icon.
No text, no letters, no numbers, no prices, no logo, no watermark anywhere.
```

**21. Descida da Feira (o mapa).** **21a, 21b e 21c recebidas e no jogo em 19/12/2026** (`v2_mapa_pc.jpg`, `v2_mapa_celular.jpg`, `v2_mapa_marcas.jpg`). É a rua desenhada numa tira de papel, descendo da entrada até a mesa da Velha. A noite anda junto: entrada ao anoitecer, miolo na noite fechada, fim da rua na madrugada. As 8 paragens vêm vazias; o código escreve número, visto e tipo.

**21a. Descida no computador, 2K.** Anexe, nesta ordem: `v2_escolha_pc.jpg` e `v2_folha2_especiais.jpg`.

```text
The FIRST attached image is an approved screen of a card game: use it as the exact reference for the STYLE, the wood, the paper, the oil lantern, the light and the colors. The SECOND shows approved cards of the same game: look only at the last card of the middle row, the fair street with stalls and a lantern. Paint a new finished background for another screen: a hand-drawn map of that fair street going DOWNHILL, on a long sheet of paper lying on the table.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. The table is seen from directly above, perfectly flat, no table edge visible. The map drawn on the paper is a simple old storybook map.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- TITLE AREA: from 24% to 70% of the width and from 2% to 16% of the height, only calm dark wood. The top right corner, from 72% to 96% of the width and from 2% to 18% of the height, is also only calm dark wood.
- THE MAP: one wide sheet of cream paper #F3E3C3, perfectly straight, from 5% to 95% of the width and from 20% to 64% of the height, held by four brass tacks, with slightly torn edges. On it, one winding street goes from the TOP LEFT of the sheet down to the BOTTOM RIGHT in gentle curves, drawn in ink, about 4% of the height wide.
- EIGHT STOPS on the street, evenly spaced: eight identical round blank cream plates with a thick ink outline, each 5% of the image width. Completely EMPTY.
- Around the street, small simple ink drawings with pale flat color, never touching the plates:
  stops 1 to 3, THE ENTRANCE at dusk: a wooden gate, bunting flags, a popcorn cart, many small lit lanterns, pale warm paper;
  stops 4 to 6, THE MIDDLE at night: crowded striped stalls, clotheslines, a crooked street clock without numbers, the paper tinted light blue-grey;
  stops 7 and 8, THE END OF THE STREET before dawn: few stalls, low mist, and at the very end one small empty table with one single lamp, the paper tinted soft indigo-grey.
- TWO SIGNS below the map: two identical blank wooden signboards with a cream painted border, perfectly straight, from 12% to 49% and from 51% to 88% of the width, both from 69% to 93% of the height. Completely BLANK.

LIGHT: one warm light from the lantern at the top-left. Deep indigo night on the right and at the bottom corners. The map stays light enough for dark ink to be read anywhere on it.

COLORS: browns, amber, cream, brass, indigo and grey-blue only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any gift, any button, any arrow, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**21b. Descida no celular, Full HD em pé.** Só depois de escolher a 21a. Anexe, nesta ordem: a 21a escolhida e `v2_escolha_celular.jpg`.

```text
The FIRST attached image is the approved map screen of the game. The SECOND is an approved phone screen of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME map in PORTRAIT: same paper, same street, same little drawings, same signs, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 96% of the width and from 1% to 12% of the height, only calm dark wood.
- TWO SIGNS: the same two blank wooden signboards stacked, both from 4% to 96% of the width: the first from 14% to 24% of the height, the second from 25.5% to 35.5%. Completely BLANK.
- THE MAP: one tall sheet of cream paper, perfectly straight, from 4% to 96% of the width and from 38% to 99% of the height, held by two brass tacks at the top. The street enters at the top and goes DOWN in a wide zigzag to the bottom.
- EIGHT STOPS: the same eight identical round blank plates, each 13% of the image width, alternating between the left and the right side of the sheet from top to bottom. Completely EMPTY.
- The same three parts from top to bottom: the entrance at dusk, the middle at night, the end of the street before dawn. Fewer and smaller drawings than on the first image, only beside the street, never touching the plates.

LIGHT: the warm lantern light covers only the top quarter and fades softly. The map stays light enough for dark ink to be read anywhere on it.

COLORS: browns, amber, cream, brass, indigo and grey-blue only.

Do NOT draw: any bird, any person, any hand, any playing card, any dice, any coin, any gift, any button, any arrow, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**21c. Marcas do mapa.** Uma para cada parada e para cada tipo de fase. O Tesouro aparece aberto, com o conteúdo à vista, para não parecer caixa surpresa (RN-02). Anexe, nesta ordem: `v2_armazem_ferramentas.jpg` e `v2_gralha_aprovada.jpg`.

```text
The FIRST attached image shows approved objects of a card game: they are the STYLE reference, with the same thick loose black outline, woodcut hatching, flat two-tone cel shading and warm light from the top-left. The SECOND shows the approved jay of the same game: look only at the small wooden box it carries. Draw eight NEW small objects that clearly belong to the same set.

LANDSCAPE 16:9, highest resolution. A grid of 4 columns and 2 rows, all items the same visual size, each centered in its own space, wide empty space between them, nothing touches, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no texture, no shadows, no glow around the objects.

ROW 1, the stops:
1. PEDDLER: the jay's small wooden box with its leather strap, wide open, with three plain brass bottle caps inside.
2. ENCOUNTER: two wooden market stools facing each other with a small round table between them.
3. SQUARE BENCH: one simple wooden park bench under a small round tree, the tree in brown and dull indigo.
4. FOUND TREASURE: a small shallow tin, wide OPEN, with one golden blank playing card standing up inside it, clearly visible.

ROW 2, the phases:
5. NORMAL PHASE: one small lit oil lantern.
6. HARD PHASE: the same lantern hanging crooked from a broken post, with a red flame.
7. FINAL TABLE: one empty chair with a knitted shawl over its back, next to a small round table with a lamp.
8. PHASE COMPLETE: one round ink stamp mark in dark indigo with a simple check mark.

Each object must be recognized at a glance even when shown very small, about 32 pixels: clear silhouette, few details. Avoid any green on the objects.
No people, no hands, no birds, no closed boxes, no gifts, no dice, no text, no letters, no numbers, no watermark.
```

**22. As Velhas dos Desafios.** Substitui o item 4. São quatro passos, e cada um usa o anterior como referência: elenco, retratos, parede dos Desafios e mãos na mesa. Os retratos têm cenário próprio e ocupam a imagem toda, porque as cores das Velhas (verde-garrafa, roxo) atrapalhariam o recorte sobre fundo liso.

**22a. O elenco.** **Recebida em 19/12/2026** (`v2_velhas_elenco.jpg`). Uma folha com as seis, para aprovar rosto, roupa e silhueta. Anexe, nesta ordem: `v2_campo2_pc.jpg` e `v2_gralha_aprovada.jpg`.

```text
The FIRST attached image is an approved screen of a card game, the SECOND its approved mascot. Use both only as the exact reference for the STYLE: ink line, flat colors, hatching and warm lantern light. Draw a character line-up of six NEW characters from the same world: six elderly women who each own a stall at a magical Brazilian night fair.

FORMAT: LANDSCAPE 16:9, highest resolution. Six full-body figures side by side, same scale, well separated, nothing overlapping, nothing cut off, all feet on the same line. Background: one flat plain cream #F3E3C3, no scenery, no frames.

STYLE: hand-inked illustration with thick loose dark ink lines of varying thickness, flat cel shading in two tones, light woodcut hatching, expressive faces. NOT photorealistic, NOT 3D, NOT pixel art, no blur, no soft gradients.

WHO THEY ARE: Brazilian women between 65 and 85 years old, with different skin tones, face shapes and bodies. They are elegant, powerful, witty and dignified, like six champions of a board game. Natural wrinkles, drawn with care. Never ugly, never frail, never witches, no pointed hats, no magic.

From left to right:
1. THE ICE ONE: very tall, light brown skin, straight back, silver-white hair in a high bun held by one long needle, a pointed knitted shawl. She holds a cracked porcelain teapot. Polite cold smile. Accents: pale ice blue and white.
2. THE STRAIGHT ONE: thin and angular, dark brown skin, square grey bun, round glasses, carpenter apron with a folding ruler in the pocket, a set square behind her ear. One eyebrow raised, measuring the viewer. Accents: light wood and graphite.
3. THE ECLIPSE ONE: wide dark cloak that swallows the light, deep black skin, short white curly hair under the hood, only one eye visible, warm and mysterious half-smile. She holds a brass spyglass. Accents: very dark plum and silver.
4. THE HURRIED ONE: small and wiry, tanned skin, leaning forward in the middle of a step, short messy grey hair, long scarf flying behind her, three pocket watches hanging from her vest. Wide impatient grin. Accents: burnt orange.
5. THE THIEF ONE: short, light freckled skin, curly grey hair, big coat full of bulging pockets and mismatched buttons, a large ring of keys in one hand. Too friendly smile, eyes looking to the side. Accents: bottle green.
6. THE FADED ONE: round, strong arms, medium brown skin, headscarf, rolled sleeves, a wash basin under one arm and wooden clothespins on her apron. The kindest and the saddest face. Accents: washed-out indigo.

Each one must be recognized by her silhouette alone. Muted colors only: no bright red, yellow, green or blue.
No text, no letters, no numbers on watches or rulers, no logo, no watermark anywhere.
```

**22b. Os seis retratos, um por imagem.** **Recebidos e no jogo em 20/12/2026** (`v2_velha_*.jpg`). Só depois de escolher a 22a. Anexe, nesta ordem: a 22a escolhida e `v2_campo2_pc.jpg`. Rode o mesmo texto seis vezes, trocando só a linha `CHARACTER`.

```text
The FIRST attached image is the approved line-up of six characters: keep the face, hair, clothes, skin tone and colors of the chosen character EXACTLY the same. The SECOND is an approved screen of the same game: use it for the ink line, the lantern light and the mood. Paint a portrait of ONE of the characters.

CHARACTER: [cole aqui uma das seis linhas]

FORMAT: PORTRAIT 3:4, highest resolution, painted edge to edge. No frame, no border, no empty margin.

COMPOSITION: she stands behind her stall counter, seen from the front, from the waist up, looking straight at the viewer. Her face is in the center of the width and at 35% of the height, and takes about one quarter of the image height. Her whole head and hair fit inside the image, with 8% of free space above. Her object is clearly visible at chest height. The lowest 12% of the image is only the dark wooden counter.

LIGHT: one warm oil lantern from the upper left, deep indigo night behind her. The background is simple and darker than her, so that she is recognized even at 90 pixels wide.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

She is elegant, powerful and witty: never ugly, never frail, never a witch. Muted colors only: no bright red, yellow, green or blue.
No other people, no animals, no playing cards, no text, no letters, no numbers, no logo, no watermark anywhere.
```

As seis linhas:

```text
1. Number 1 of the line-up, THE ICE ONE. She pours tea from the cracked porcelain teapot into a small cup, and the tea is frozen in the air. Behind her, a cold cupboard full of sealed blank envelopes, with frost on the edges.
```
```text
2. Number 2 of the line-up, THE STRAIGHT ONE. She holds a wooden ruler perfectly level in front of her and checks the viewer with one eye. Behind her, straight planks, hanging set squares and two identical chairs facing each other.
```
```text
3. Number 3 of the line-up, THE ECLIPSE ONE. She lowers the brass spyglass from her visible eye. Behind her, rows of candles, most of them off, and one thin crescent of light in the dark sky.
```
```text
4. Number 4 of the line-up, THE HURRIED ONE. She is clearly an elderly WOMAN of about 75, with softer features and small earrings. The scarf ends in a plain knitted fringe, never in shapes like hands or fingers. She leans over the counter holding one open pocket watch toward the viewer, the scarf still flying. Behind her, many clocks without numbers, each with the hands in a different place, and half-finished knitting.
```
```text
5. Number 5 of the line-up, THE THIEF ONE. She is clearly an elderly WOMAN of about 75, with small mismatched earrings. She dangles the big ring of keys with one finger, and the other hand hides something behind the counter. Behind her, shelves of lost objects: umbrellas, single gloves, hats, books.
```
```text
6. Number 6 of the line-up, THE FADED ONE. She wrings a wet pale cloth over the basin with strong hands. Behind her, long clotheslines of cloths that lost their color, with only one that still keeps a little indigo.
```

**22c. Parede dos Desafios no computador, 2K.** **Recebida em 19/12/2026** (`v2_desafios_pc.jpg`). As molduras entram como peças soltas. É onde se escolhe contra qual Velha jogar: seis molduras, a folha com a regra dela e o letreiro JOGAR, do mesmo jeito da escolha do baralho. As molduras vêm vazias, porque o código põe o retrato, o visto e a letra ganha. Pode gerar junto com a 22a. Anexe, nesta ordem: `v2_escolha_pc.jpg` e `v2_menu_pc.jpg`.

```text
The FIRST attached image is an approved screen of a card game: use it as the exact reference for the STYLE, the wood, the paper, the light bulb sign, the oil lantern, the light and the colors. The SECOND is the approved menu of the same game. Paint a new finished background for another screen: an old wooden wall at a night fair with six empty picture frames.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen straight from the front, perfectly flat, no perspective, no floor, no ceiling.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks, now as a wall.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- TITLE AREA: from 20% to 70% of the width and from 2% to 16% of the height, only calm dark wood, nothing on it.
- SIX PICTURE FRAMES, in 2 rows of 3, all perfectly straight and exactly the same size, each 15% of the image width and 36% of the image height, portrait. Columns centered at 14%, 32% and 50% of the width. Rows centered at 37% and 78% of the height. Thick old carved frames in dark wood and worn brass, each with a small different carving at the top center: a snowflake, a set square, a crescent moon, a pocket watch, a key, a clothespin. Inside every frame: one flat plain dark indigo #1E1B45, completely EMPTY.
- PAPER: one blank sheet of cream paper #F3E3C3, perfectly straight, from 62% to 96% of the width and from 19% to 72% of the height, held by two brass tacks. Completely BLANK.
- BIG SIGN: one blank wooden signboard with small lit fairground bulbs around the edge, from 64% to 94% of the width and from 77% to 95% of the height.

LIGHT: one warm light from the lantern at the top-left, plus a soft warm glow around the big sign. Deep indigo night on the right and at the bottom corners. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any person, any face, any bird, any hand, any playing card, any coin, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**22d. Parede dos Desafios no celular, Full HD em pé.** **Recebida em 20/12/2026** (`v2_desafios_celular.jpg`). Só depois de escolher a 22c. Anexe, nesta ordem: a 22c escolhida e `v2_escolha_celular.jpg`.

```text
The FIRST attached image is the approved wall screen of the game. The SECOND is an approved phone screen of the same game: use it only for how the lantern and the light look in portrait. Paint the SAME wall in PORTRAIT: same wood, same six frames with the same carvings, same paper, same bulb sign, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen straight from the front, perfectly flat.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 96% of the width and from 1% to 11% of the height, only calm dark wood.
- SIX PICTURE FRAMES, in 2 rows of 3, exactly the same size, each 29% of the image width and 22% of the image height. Columns centered at 18.5%, 50% and 81.5% of the width. Rows centered at 24% and 47.5% of the height. Inside every frame: one flat plain dark indigo #1E1B45, completely EMPTY.
- PAPER: the same blank sheet, from 4% to 96% of the width and from 60.5% to 87% of the height. Completely BLANK.
- BIG SIGN: the same blank signboard with small lit bulbs, from 12% to 88% of the width and from 89% to 98.5% of the height.

LIGHT: the warm lantern light covers only the top quarter and fades softly, plus a soft warm glow around the big sign. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any person, any face, any bird, any hand, any playing card, any coin, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**22e. Mãos na borda da mesa, uma por imagem.** **Recebidas em 20/12/2026** (`v2_maos_*.jpg`), todas sobre magenta. É como a Velha aparece durante a partida (§16.7). Só depois dos retratos. Anexe, nesta ordem: o retrato dela e `v2_campo2_pc.jpg`. O fundo é magenta, para não brigar com o verde da Mão-Leve; na Penumbra, troque `#FF00FF` por verde `#33CC33`, por causa do roxo dela.

```text
The FIRST attached image is the approved portrait of a character. The SECOND is the table where the player faces her, seen straight from above. Draw only her two forearms and hands resting on the far edge of that table, as the player sees them from above.

FORMAT: LANDSCAPE 16:9, highest resolution. The forearms come in from the TOP edge of the image, cut by it, one on the left and one on the right, with the hands pointing DOWN. They stay inside the top 45% of the height. The center, from 40% to 60% of the width, is empty. Everything else is one flat plain magenta #FF00FF, perfectly uniform, no shadow, no table, no texture.

HANDS: exactly two hands, five fingers each, elderly, strong and elegant, with the same skin tone and the same sleeves of the portrait. [cole aqui a linha dela]

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, warm light from the upper left, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.
No face, no body, no playing cards, no text, no letters, no numbers, no watermark anywhere.
```

As linhas:

```text
1. ICE: ends of the pointed shawl over the wrists, frost on the fingertips, one finger on the lid of a small cracked cup.
2. STRAIGHT: carpenter cuffs, hands perfectly parallel, a wooden ruler without marks under the left hand.
3. ECLIPSE: wide dark cloak sleeves that almost hide the hands, a closed spyglass under the right hand.
4. HURRIED: orange scarf end, fingers drumming, one open pocket watch without numbers next to the left hand.
5. THIEF: big coat cuffs with mismatched buttons, the ring of keys under the left hand, two fingers of the right hand holding one plain brass bottle cap.
6. FADED: rolled sleeves, wet hands, two wooden clothespins held in the left hand and a pale cloth in the right.
```

**23. Tampinhas das Trapaças.** Hoje a tampinha mostra um sinal de texto. Cada Trapaça ganha o objeto da §8.1. Prumo, Sino e Dominó já existem (item 11f); faltam 22, em quatro folhas. **Recebidas em 20/12/2026** (`v2_tampinhas_a.jpg` a `_d.jpg`). Anexe sempre `v2_peca_tampinhas.jpg` e troque só a linha `OBJECTS`.

```text
The attached image shows approved brass bottle caps from a card game. Draw NEW caps of the same set: exactly the same cap, same shape, same crimped edge, same size, same brass color, same thick black outline, same warm light from the top-left. Only the drawing in the center changes.

FORMAT: LANDSCAPE 16:9, highest resolution. Six caps in a grid of 2 rows and 3 columns, all the same size, seen straight from above, centered in equal cells, with wide empty space between them, nothing cut off. Background: one flat plain green #33CC33, perfectly uniform, no shadows, no glow.

DRAWINGS: each cap has ONE object in the center, drawn like the bell and the plumb bob of the attached image: thick black ink outline, few inner lines, light hatching on one side, filled with the same brass color of the cap. No other colors. Each object fills about 65% of the flat center, never touches the crimped edge, and must be recognized when the whole cap is only 44 pixels wide: big simple silhouette, no small details.

OBJECTS, from left to right, top row first:
[OBJECTS]

No text, no letters, no numbers, no card suits, no extra objects, no watermark.
```

As quatro folhas:

```text
A) 1. small abacus with three rows of beads. 2. square patch of cloth with a diamond harlequin pattern. 3. round wax seal with a plain star pressed in it. 4. open scissors, blades pointing up. 5. ring-shaped doughnut. 6. blank playing card with one folded corner.
```
```text
B) 1. claw hammer, tilted. 2. pair of cherries joined by the stems. 3. triangular set square with a hole in the middle. 4. spinning top wearing a small crown. 5. L-shaped brass corner bracket with three screws. 6. rope-soled canvas espadrille shoe, side view.
```
```text
C) 1. short spyglass, tilted. 2. round clay piggy bank, side view. 3. hand-cranked gramophone with a big horn. 4. trouser pocket with a stitched patch. 5. small closed notebook tied with a string. 6. pair of gloves, one over the other.
```
```text
D) 1. accordion bellows, half open. 2. round water canteen with a strap. 3. folded checkered tablecloth. 4. Y-shaped slingshot with its rubber band. 5. one thick arrow pointing up, made of wood. 6. the same cap, completely blank in the center.
```

Ordem dos ids: A `plus, arco, mono, sym, zero, igual`; B `tee, trio, diag, centro, canto, chao`; C `torre, cofre, repete, bolso, agio, reembolso`; D `mv, dc, big, mult`, a seta dos Moldes no Mascate e a tampinha lisa.

**24. Caderno.** **Trocado em 24/12/2026 pela decisão 31** (caderneta cd-b). Pedido em 20/12/2026. **Abas trocadas no mesmo dia** pela ideia do usuário (`v2_caderno_abas_ideia.png`): pergaminho no papel do próprio livro, saindo de trás das páginas, duas em cada uma. A aberta é mais alta, clara e sublinhada. A aba é recortada da pintura do livro por `recortar-mesa.py`; as da folha 24c saíram. É o mesmo Caderno do menu, agora aberto na tela inteira, com História, Números, Conquistas e Compêndio. As páginas vêm vazias: o código escreve tudo e rola o texto por dentro. As abas, os selos e a folha solta vêm à parte (24c), para crescer com o idioma.

**24a. Caderno no computador, 2K.** **Recebida em 20/12/2026** (`v2_caderno_pc.jpg`). Anexe, nesta ordem: `v2_menu_pc.jpg` e `v2_desafios_pc.jpg`.

```text
The FIRST attached image is the approved main menu of a card game: use its open notebook, wood, lantern, ink line, light and colors as the exact reference. The SECOND is another approved screen of the same game: use it for the mood. Paint a new finished background: the SAME notebook, much closer, filling the screen.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, subtle paper grain, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner.
- TITLE AREA: from 20% to 80% of the width and from 2% to 13% of the height, only calm dark wood, nothing on it.
- NOTEBOOK: the same open notebook, perfectly straight, from 9% to 91% of the width and from 22% to 97% of the height. Two big cream pages #F3E3C3 of the same size, with very faint ruled lines, a soft fold in the middle, slightly worn corners and the same dark leather cover showing as a thin edge. Both pages are completely BLANK and calm. The ribbon bookmark lies in the fold and comes out at the bottom.
- STRIP from 13% to 22% of the height, above the notebook: only wood. Paper tabs will be placed there later.

LIGHT: one warm light from the lantern at the top-left. Deep indigo night on the right and at the bottom corners. The two pages stay evenly lit and easy to read, with no dark shadow across them.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any coin, any button, any icon, any pencil, any tab, any writing or drawing on the pages.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**24b. Caderno no celular, Full HD em pé.** **Recebida em 20/12/2026** (`v2_caderno_celular.jpg`). Só depois de escolher a 24a. Anexe, nesta ordem: a 24a escolhida e `v2_menu_celular.jpg`.

```text
The FIRST attached image is the approved notebook screen of the game. The SECOND is the approved phone menu of the same game: use it only for how the notebook, the lantern and the light look in portrait. Paint the SAME notebook screen in PORTRAIT: same wood, same paper, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 96% of the width and from 1% to 10% of the height, only calm dark wood.
- STRIP from 10% to 20% of the height: only wood. Paper tabs will be placed there later.
- NOTEBOOK: ONE single tall page, perfectly straight, from 4% to 96% of the width and from 20% to 98% of the height. Cream paper #F3E3C3 with very faint ruled lines, the dark leather cover showing as a thin edge around it, the spine on the left side. Completely BLANK and calm.

LIGHT: the warm lantern light covers only the top quarter and fades softly. The page stays evenly lit, with no dark shadow across it.

COLORS: browns, amber, cream, brass and indigo only.

Do NOT draw: any bird, any person, any hand, any playing card, any coin, any button, any icon, any pencil, any tab, any writing on the page.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**24c. Peças do Caderno.** **Recebida em 20/12/2026** (`v2_caderno_pecas.jpg`). Abas, folha da fase completa e selos das conquistas (fácil, média e difícil se distinguem pelo número de estrelas, nunca só pela cor). Pode gerar junto com a 24a. Anexe, nesta ordem: `v2_peca_caderninho.jpg` e `v2_peca_tampinhas.jpg`.

```text
The FIRST attached image is the approved notebook of a card game, the SECOND its approved brass bottle caps. Draw NEW small objects of the same set: same thick loose black outline, same flat two-tone shading, same light woodcut hatching, same paper, same brass, same warm light from the top-left.

FORMAT: LANDSCAPE 16:9, highest resolution. Six separate objects in a grid of 2 rows and 3 columns, each centered in its own cell, with wide empty space between them, nothing cut off, nothing overlapping. Background: one flat plain green #33CC33, perfectly uniform, no shadows, no glow.

OBJECTS, from left to right, top row first:
1. A wide horizontal paper index tab, like the tab of a file folder: straight flat bottom, rounded top corners, three times wider than tall, in darker aged kraft paper. Completely blank.
2. The same tab, same shape and size, in light cream paper #F3E3C3, with one thin line of brass along the top. Completely blank.
3. One loose sheet torn from the notebook, portrait 3:4, cream, very faint ruled lines, torn rough top edge, one softly folded bottom corner. Completely blank.
4. A round brass medal seal with a scalloped edge and ONE plain star in the center.
5. The same seal with TWO plain stars side by side.
6. The same seal, a little more ornate, with THREE plain stars in a triangle and two short indigo ribbon ends under it.
Seals seen straight from above, all the same size, big simple shapes that read when only 40 pixels wide.

No text, no letters, no numbers, no extra objects, no watermark.
```

**25. Fim de partida.** Pedido em 20/12/2026. Vitória e derrota são a mesma mesa em dois momentos: o `#` conta o resultado. A folha recebe os pontos, a dica e os prêmios, e o letreiro é o botão de jogar de novo. O Pitaco entra por cima, com as poses aprovadas. A fase completa não tem tela própria: é a folha solta da 24c, por cima da mesa, com a marca do carimbo já aprovada.

**25a. Vitória no computador, 2K.** **Recebida em 20/12/2026** (`v2_vitoria_pc.jpg`). Do quadro sai o `#` de giz; folha, letreiro, bandeirinhas e lamparina já são peças do jogo. Anexe, nesta ordem: `v2_desafios_pc.jpg` e `v2_campo2_pc.jpg`.

```text
The FIRST attached image is an approved screen of a card game: use its wood, blank paper, light bulb sign, lantern, ink line and colors as the exact reference. The SECOND is the approved game table: use it as the exact reference for the white CHALK lines. Paint a new finished background: the table just after the player WON.

FORMAT: LANDSCAPE 16:9, 2K, 2560x1440 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat, no perspective, no table edge visible.

STYLE: hand-inked illustration with loose ink lines of varying thickness, flat cel shading in two or three tones, light woodcut hatching, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

LAYOUT (percent of the image):
- BACKGROUND: the same dark wooden planks.
- LANTERN: the same lit oil lantern, same size and same place, cut by the top-left corner, burning strong.
- TITLE AREA: from 22% to 60% of the width and from 2% to 17% of the height, only calm dark wood.
- CHALK GAME: one big tic-tac-toe grid drawn in white chalk, from 7% to 37% of the width and from 32% to 88% of the height. Chalk crosses in the top-left, center and bottom-right cells. Chalk circles in the top-center and bottom-left cells. The other cells are empty. One bold, confident chalk stroke crosses the three crosses in a straight diagonal line, with chalk dust bursting around it.
- EMPTY WOOD: from 39% to 53% of the width and from 40% to 98% of the height. A character will stand there later.
- PAPER: one blank sheet of cream paper #F3E3C3, perfectly straight, from 55% to 95% of the width and from 12% to 72% of the height, held by two brass tacks. Completely BLANK.
- BIG SIGN: one blank wooden signboard with small lit fairground bulbs around the edge, from 58% to 92% of the width and from 77% to 95% of the height.
- A short rope with small cream and dark indigo pennants, cut by the top-right corner.

LIGHT: warm and generous, golden, from the lantern, reaching the chalk game and the paper. Deep indigo only at the far corners. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only. The chalk is white.

Do NOT draw: any person, any bird, any hand, any playing card, any coin, any trophy, any confetti, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**25b. Derrota no computador, 2K.** **Recebida em 20/12/2026** (`v2_derrota_pc.jpg`; o `#` empatado virou `velha-empate.webp`). Só depois de escolher a 25a. Anexe só a 25a escolhida.

```text
The attached image is the approved VICTORY screen of a card game. Paint the SAME table, from the same point of view, after the game ended in a TIE. Keep the wood, the grid, the paper, the bulb sign and every position and size EXACTLY the same. Same format: LANDSCAPE 16:9, 2K, 2560x1440 pixels, same ink style.

CHANGE ONLY THIS:
- CHALK GAME: the same grid, now completely full and with NO winning line. Top row: cross, circle, cross. Middle row: cross, circle, circle. Bottom row: circle, cross, cross. No stroke across them. The chalk is a little smudged, as if a sleeve passed over it.
- LANTERN: the flame is very low, almost out, with one thin curl of smoke.
- LIGHT: the warm light is now small and stays near the lantern; the calm blue indigo night covers more of the wood. The paper and the sign remain clearly lit and easy to read.
- ROPE: the pennants hang still and loose.

The mood is quiet and a little funny, never sad, never scary.
Do NOT draw: any person, any bird, any hand, any playing card, any coin, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**25c. Vitória no celular, Full HD em pé.** **Dispensada:** a tela em pé é montada com as peças. Só depois de escolher a 25a. Anexe, nesta ordem: a 25a escolhida e `v2_desafios_celular.jpg`.

```text
The FIRST attached image is the approved victory screen of the game. The SECOND is an approved phone screen of the same game: use it only for how the lantern, the paper and the sign look in portrait. Paint the SAME victory scene in PORTRAIT: same wood, same chalk game, same paper, same bulb sign, same ink line, same colors. Do not crop, rotate or stretch the first image: repaint it for this format.

FORMAT: PORTRAIT 9:16, Full HD, 1080x1920 pixels, sharp, filling the whole frame edge to edge. Seen from directly above, perfectly flat.

LAYOUT (percent of the image):
- LANTERN: the same lit oil lantern, smaller, cut by the top-left corner, from 0% to 20% of the width and from 0% to 10% of the height.
- TITLE AREA: from 24% to 96% of the width and from 1% to 11% of the height, only calm dark wood.
- CHALK GAME: the same grid with the same crosses, circles and diagonal stroke, from 8% to 56% of the width and from 13% to 39% of the height.
- EMPTY WOOD: from 60% to 96% of the width and from 15% to 40% of the height. A character will stand there later.
- PAPER: the same blank sheet, from 4% to 96% of the width and from 41% to 78% of the height. Completely BLANK.
- BIG SIGN: the same blank signboard with small lit bulbs, from 12% to 88% of the width and from 80% to 90% of the height.
- Below the sign: only wood.

LIGHT: warm and golden on the top half, soft glow around the sign. No dark shadow across the paper.

COLORS: browns, amber, cream, brass and indigo only. The chalk is white.

Do NOT draw: any person, any bird, any hand, any playing card, any coin, any trophy, any confetti, any button, any icon.
No text, no letters, no numbers, no logo, no watermark anywhere.
```

**25d. Derrota no celular, Full HD em pé.** **Dispensada,** pelo mesmo motivo. Só depois da 25b e da 25c. Anexe, nesta ordem: a 25c escolhida e a 25b escolhida.

```text
The FIRST attached image is the approved phone VICTORY screen. The SECOND is the approved landscape TIE screen of the same game. Repaint the FIRST image with the mood and the chalk game of the SECOND: same format as the first (PORTRAIT 9:16, 1080x1920 pixels), and every position and size exactly like the first.

CHANGE ONLY THIS, copying it from the second image: the full chalk grid with no winning line (top row cross, circle, cross; middle row cross, circle, circle; bottom row circle, cross, cross), the low lantern flame with its thin curl of smoke, and the calm indigo light. The paper and the sign remain clearly lit.

No people, no birds, no hands, no playing cards, no coins, no buttons, no icons, no text, no letters, no numbers, no watermark anywhere.
```

**26. Dona Risca.** Pedido em 20/12/2026. **Recebido no mesmo dia** (`v2_risca_retrato.jpg`, `v2_maos_risca.jpg`); no jogo com o desafio final (VEL-63). Substitui o item 5. Mesmo enquadramento dos retratos da 22b, para caber nas molduras e no Caderno.

**26a. Retrato.** Anexe, nesta ordem: `v2_velhas_elenco.jpg` e `v2_campo2_pc.jpg`.

```text
The FIRST attached image is the approved line-up of six elderly champions of a card game. The SECOND is an approved screen of the same game. Use both only as the exact reference for the STYLE: ink line, flat colors, hatching and lantern light. Paint a portrait of a NEW, seventh woman, the oldest one and the owner of the whole night fair. She must NOT look like any of the six.

CHARACTER: a small Brazilian woman of about 85, warm reddish-brown skin, high cheekbones, deep natural wrinkles, pure white hair parted in the middle in a simple low knot. Plain black dress with a small cream collar, no jewelry. She sits perfectly upright, completely calm, with a knowing half-smile, like someone who has already seen how this game ends. Her fingertips are white with chalk, and her raised right hand holds a small stub of white chalk at chest height.

FORMAT: PORTRAIT 3:4, highest resolution, painted edge to edge. No frame, no border, no empty margin.

COMPOSITION: seen from the front, from the waist up, sitting behind a dark wooden table, looking straight at the viewer. Her face is in the center of the width and at 35% of the height, and takes about one quarter of the image height. Her whole head fits inside the image, with 8% of free space above. The lowest 12% of the image is only the dark wooden table.

LIGHT: one warm oil lantern from the upper left, deep indigo night behind her. Background: low mist and a few tiny blurred fair lights far away, simple and darker than her, so that she is recognized even at 90 pixels wide.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

She is elegant, powerful and dignified: never ugly, never frail, never a witch, not scary. Colors: black, cream, browns, amber and indigo only.
No other people, no animals, no playing cards, no text, no letters, no numbers, no logo, no watermark anywhere.
```

**26b. Mãos na borda da mesa.** Só depois de escolher a 26a. Anexe, nesta ordem: a 26a escolhida e `v2_campo2_pc.jpg`.

```text
The FIRST attached image is the approved portrait of a character. The SECOND is the table where the player faces her, seen straight from above. Draw only her two forearms and hands resting on the far edge of that table, as the player sees them from above.

FORMAT: LANDSCAPE 16:9, highest resolution. The forearms come in from the TOP edge of the image, cut by it, one on the left and one on the right, with the hands pointing DOWN. They stay inside the top 45% of the height. The center, from 40% to 60% of the width, is empty. Everything else is one flat plain magenta #FF00FF, perfectly uniform, no shadow, no table, no texture.

HANDS: exactly two hands, five fingers each, very old, strong and elegant, with the same skin tone and the same plain black sleeves of the portrait. All fingertips white with chalk. The left hand rests flat and still. The right hand holds a small stub of white chalk.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, warm light from the upper left, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.
No face, no body, no playing cards, no text, no letters, no numbers, no watermark anywhere.
```

**27. Quadros da abertura e do final.** Pedido em 20/12/2026. **Recebidos no mesmo dia:** a abertura (`v2_abertura_1` a `4.jpg`) está no jogo; o final (`v2_final_1` a `4.jpg`) também. Oito imagens com o mesmo texto: troque só a linha `SCENE`. Uma imagem por quadro serve ao celular e ao computador, porque o essencial fica no quadrado do meio. Só depois da 26a. Anexe sempre, nesta ordem: `v2_campo2_pc.jpg`, a 26a escolhida e `v2_gralha_aprovada.jpg`. As letras nunca vêm na pintura: o código as escreve.

```text
The FIRST attached image is an approved screen of a card game: use it as the exact reference for the STYLE, the wood, the chalk, the lantern light and the colors. The SECOND is the approved portrait of the old woman: whenever she or her hands appear, keep her face, skin, white hair, black dress and chalk-white fingertips EXACTLY the same. The THIRD is the approved bird mascot: whenever the bird appears, keep its crest, colors, yellow eye and small wooden box EXACTLY the same. Paint one finished story illustration. Draw only the characters named in the scene.

SCENE: [SCENE]

FORMAT: LANDSCAPE 4:3, highest resolution, painted edge to edge. No frame, no border, no panels, no speech balloons.

COMPOSITION: one single clear idea, readable in two seconds on a phone. Everything important stays inside the central square of the image. The left and right sides have only calm background, because they may be cut.

THE PLAYER: if the scene shows the player, show only one hand and a plain dark indigo sleeve, half in shadow. Never a face or a body.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two or three tones, light woodcut hatching, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.

COLORS: browns, amber, cream, brass, black and indigo only. The chalk is white.
MOOD: mysterious, warm and a little playful, never scary.
No playing cards, no text, no letters, no numbers, no logo, no watermark anywhere.
```

As quatro cenas da abertura (frases da §5.2):

```text
ABERTURA 1. Seen from directly above: a dark wooden table with a tic-tac-toe grid in white chalk, all nine cells filled, and no line of three. Top row: cross, circle, cross. Middle row: cross, circle, circle. Bottom row: circle, cross, cross. The old woman's hand with chalk-white fingertips rests at the top edge. The player's hand rests at the bottom edge. Both hands are still.
```
```text
ABERTURA 2. An old open wooden trunk with brass corners stands in front of a wooden table at night. The white chalk lines of a tic-tac-toe grid melt off the table edge and pour down like a thin stream of milk and dust into the trunk. Inside the trunk, very small and far below, the warm lights of a night fair street are glowing.
```
```text
ABERTURA 3. An open old notebook with blank cream pages. Seven small scraps of ink-stained paper are torn away from the page and fly up in a curved line, each one with only a smeared shapeless ink blot. At the top, the old woman's open hand with chalk-white fingertips calmly waits to receive them.
```
```text
ABERTURA 4. The bird mascot, with its small wooden box, has just landed on the edge of an open trunk, wings still half open, head tilted, looking at the viewer with an ironic look. In front of it, an old brown leather notebook lies open with two blank cream pages. Behind it, the blurred lights of a night fair street.
```

As quatro cenas do final (frases da §5.3.1):

```text
FINAL 1. The old woman sits behind her wooden table, seen from the front. On the table, between her and the viewer, a tic-tac-toe grid in white chalk has three crosses in a diagonal, crossed by one bold chalk stroke, with chalk dust still in the air. She looks down at the finished line with quiet, surprised tenderness, not angry.
```
```text
FINAL 2. An open old notebook with two blank cream pages on a dark wooden table, seen from above. Seven small sparks of white chalk dust come from the corners and land in one straight horizontal row across the middle of the pages, each leaving a soft warm glow on the paper. The middle of the pages stays empty and clean.
```
```text
FINAL 3. The bird mascot stands on the table beside its open wooden box and holds one small unfolded piece of old paper with its foot. We see only the BACK of the paper, blank, with warm light shining through it. The bird stares at the paper, crest raised, eye wide, moved for the first time.
```
```text
FINAL 4. At dawn, the old woman leans over the table and offers a small stub of white chalk on her open palm, right in the center of the image. The player's hand comes from the bottom edge, open, almost touching the chalk. She smiles for real. Behind her, the fair street goes on and on, with the lanterns still lit and the first thin amber light in the indigo sky.
```

**28. Quem trabalha na Feira: os três eventos e o Banco da praça.** Pedido em 20/12/2026. **Recebidos e no jogo no mesmo dia** (`v2_evento_<troca, ourives, afiador, banco>.jpg`): atrás da folha no celular em pé, ao lado dela no computador e no celular deitado. Quatro imagens com o mesmo texto: troque só a linha `CHARACTER`. Cada um é recortado e fica atrás da folha com as opções, por isso o corpo termina reto embaixo. Anexe, nesta ordem: `v2_velhas_elenco.jpg` e `v2_campo2_pc.jpg`.

```text
The FIRST attached image is an approved character line-up from a card game. The SECOND is an approved screen of the same game. Use both only as the exact reference for the STYLE: ink line, flat colors, hatching and warm lantern light. Draw ONE NEW character from the same world, a magical Brazilian night fair. He or she must NOT look like any of the six women.

CHARACTER: [CHARACTER]

FORMAT: SQUARE 1:1, highest resolution. The character is seen from the front, from the waist up, in the center, and takes 80% of the image height. The body is cut straight by the BOTTOM edge of the image. The head, the arms and the objects fit completely inside the image, with 6% of free space above and on both sides. Everything else is one flat plain green #33CC33, perfectly uniform, no shadow, no scenery, no texture.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, closed dark outline around the whole figure, warm light from the upper left. NOT photorealistic, NOT 3D, NOT pixel art, no blur, no glow.

Friendly, witty and dignified, with a clear silhouette, recognized even at 120 pixels wide. Ordinary working clothes, no regional costume, no caricature. Muted colors only: browns, cream, brass, graphite, indigo. No green anywhere on the character.
Exactly two hands, five fingers each. No other people, no animals, no playing cards, no coins, no text, no letters, no numbers, no logo, no watermark.
```

As quatro pessoas:

```text
1. TROCA, Zé Barganha: a wiry man of about 50, light brown skin, thin mustache, flat cap, worn brown vest over a cream shirt with rolled sleeves. He leans forward with one open hand extended, asking for something, and the other hand on his chest, pretending to be offended. Sly, charming smile.
```
```text
2. OURIVES AMBULANTE, Faísca: an enthusiastic apprentice girl of about 16, dark brown skin, short curly hair tied with a cloth band, brass goggles on her forehead, scorched leather apron over a long-sleeved cream work shirt, and huge leather gloves clearly too big for her. She proudly holds up a small brass brush with both hands. Wide excited smile, a small soot mark on her cheek.
```
```text
3. AFIADOR, Mestre Amola: a broad, strong man of about 60, medium brown skin, short grey beard, bald head, graphite apron over an indigo shirt. In front of him, at waist height, a round grinding stone on a small wooden frame, with one hand resting on its crank. The other hand holds a small pan flute near his mouth. Calm, proud look.
```
```text
4. BANCO DA PRAÇA, Seu Domingos: a thin man of about 80, deep black skin, white mustache, old cream straw hat, neat indigo jacket with a button missing. He sits with a small wooden checkers board in front of him at waist height, with the pieces already in place, and one hand open toward the viewer, inviting them to play. Patient, kind smile, like someone who has waited for years.
```

**29. Versos Luto e Risco.** Pedido em 20/12/2026. **Recebidos no mesmo dia** (`v2_versos_luto_risco.jpg`): os dois estão no jogo. Luto é o prêmio por vencer as seis Velhas; Risco, por vencer Dona Risca. Anexe só `v2_folha2_especiais.jpg`.

```text
The attached image is an approved sheet of a card game. Look ONLY at its MIDDLE ROW: six approved card backs. Draw TWO NEW card backs for the same set, with exactly the same card shape, proportions, rounded corners, plain cream outer border, hand-carved woodcut line and level of detail.

FORMAT: LANDSCAPE 16:9, highest resolution. The two cards side by side, same size, perfectly straight, seen from the front, each 80% of the image height, with wide empty space between and around them. Background: one flat plain green #33CC33, perfectly uniform, no shadow, no glow.

CARD 1, MOURNING: elegant black lace. The area inside the cream border is pure black #17131F, covered by a symmetrical cream lace pattern like an old mantilla. In the center, one big open rose carved in cream lines. Around the rose, in an oval, exactly six lit candles with small brass flames. Colors: black, cream and a little brass. Solemn and beautiful, not scary: no skulls, no crosses, no coffins.

CARD 2, THE CHALK LINE: the area inside the cream border is dark brown wood #4A2A22 with fine carved grain. In the center, a tic-tac-toe grid drawn in rough white chalk, completely empty, crossed from the bottom-left corner to the top-right corner by one huge, bold white chalk stroke with chalk dust bursting around it. A thin frame of small alternating chalk crosses and circles runs along the inside of the border. Colors: dark brown, white and cream. No blue.

Each card must be recognized even at 60 pixels wide: strong contrast and one big central shape.
STYLE: flat woodcut print, hand-inked, NOT photorealistic, NOT 3D, NOT pixel art, no blur.
No text, no letters, no numbers, no card suits, no people, no hands, no logo, no watermark.
```

**30. Bloco de gelo.** Pedido e recebido em 20/12/2026 (`v2_gelo.jpg`), no jogo. É a casa travada da Velha do Gelo: o inteiro fica na casa, e o rachado aparece por um instante quando o Limpar tira o bloco. Anexe, nesta ordem: `v2_campo2_pc.jpg` e `v2_velha_gelo.jpg`.

```text
The FIRST attached image is an approved screen of a card game, played on a wooden table seen straight from above. The SECOND is the approved portrait of the old woman of ice. Use both only as the exact reference for the STYLE: ink line, flat colors, hatching and lantern light. Draw TWO blocks of ice that lie on that table and lock one square of the board.

FORMAT: LANDSCAPE 16:9, highest resolution. The two blocks side by side, same size, perfectly straight, seen exactly from above, each 75% of the image height, with wide empty space between and around them. Background: one flat plain magenta #FF00FF, perfectly uniform, no shadow, no glow, no texture.

EACH BLOCK: a solid, thick, almost square slab of ice with slightly uneven edges and chipped corners, closed thick dark ink outline. Pale blue, almost white, opaque, with two or three long cracks, a few small trapped air bubbles and one broad diagonal highlight from the upper left. In the center, one large simple six-pointed snowflake carved into the ice in dark blue ink, the same simple shape as the carving on a wooden frame, taking 50% of the block. A thin white frost grows inward from the edges.

BLOCK 1: whole. BLOCK 2: the same block, the same size and the same position, with the snowflake split by one bold crack and a few chips missing from the edges.

It must read as "this square is locked" even at 60 pixels wide and in black and white.
STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two tones, light woodcut hatching, exactly like the first image. NOT photorealistic, NOT 3D, NOT pixel art, no blur.
Colors: pale blue, white and dark blue ink only. No magenta inside the blocks.
No table, no cards, no hands, no text, no letters, no numbers, no logo, no watermark.
```

**31. Tela de Título.** **Trocada em 23/12/2026 pela decisão 21.** Pedido e recebido em 20/12/2026 (`v2_titulo_pc.jpg` e `v2_titulo_celular.jpg`), no jogo. Aparece uma vez por visita, antes do menu ou da abertura. O baú fechado, com a luz da Feira escapando pela fresta, e a lamparina acesa. O logo e "Toque para começar" não vêm na pintura: o código os põe por cima. O mesmo baú da abertura.

**31a. Título no computador, 2K.** Anexe, nesta ordem: `v2_abertura_4.jpg` e `v2_menu_pc.jpg`.

```text
The FIRST attached image shows the approved wooden trunk of a card game, open. The SECOND is the approved menu screen of the same game: use it as the exact reference for the STYLE, the dark wood, the lantern and the light. Paint the TITLE SCREEN of this game: the SAME trunk, now CLOSED, standing on the same old wooden table at night.

FORMAT: LANDSCAPE 16:9, 2560x1440 pixels, painted edge to edge. No frame, no border.

COMPOSITION: seen from the front and slightly from above, perfectly centered and symmetrical. The closed trunk is the only hero: exactly the same wood, brass corners, brass locks, wooden straps and leather handle as in the first image. It takes 46% of the image width and stands between 46% and 84% of the image height. The top 40% of the image, above the trunk, is calm, dark and empty, because the logo will be placed there by the game. The lowest 12% is only the calm dark wood of the table, because a line of text will be placed there.

THE SECRET: the lid is closed but not locked. Along the whole thin gap under the lid, warm golden light leaks out, with a few tiny sparks of white chalk dust floating up from it, as if a whole night fair were alive inside. The light falls softly on the front of the trunk and on the table.

AROUND: the same brass oil lantern of the second image, lit, stands on the table on the far left, smaller than the trunk and never touching it. On the far right, only two or three brass bottle caps and a small stub of white chalk lie on the table. On the table, in front of the trunk, a very faint, half-erased tic-tac-toe grid in white chalk. Behind everything, a deep indigo night with low mist and nothing else.

LIGHT: warm amber from the lantern and from the gap of the lid, deep indigo in the corners. The trunk is the brightest area of the image.

STYLE: hand-inked illustration with thick loose dark ink lines, flat cel shading in two or three tones, light woodcut hatching, exactly like the attached images. NOT photorealistic, NOT 3D, NOT pixel art, no blur.
COLORS: browns, amber, brass, cream, black and indigo only. The chalk is white.
MOOD: mysterious, warm and inviting. It makes you want to open the trunk. Never scary.
No people, no hands, no animals, no playing cards, no book, no text, no letters, no numbers, no logo, no watermark anywhere.
```

**31b. Título no celular, Full HD em pé.** Só depois de escolher a 31a. Anexe, nesta ordem: a 31a escolhida e `v2_menu_celular.jpg`.

```text
The FIRST attached image is the approved landscape TITLE SCREEN of a card game. The SECOND is an approved phone screen of the same game. Repaint the first image for a phone held upright: the same closed trunk, the same light leaking under the lid, the same lantern, the same table, the same night, the same style and colors.

FORMAT: PORTRAIT 9:16, 1080x1920 pixels, painted edge to edge. No frame, no border.

COMPOSITION: seen from the front and slightly from above. The closed trunk is centered, takes 84% of the image width and stands between 44% and 72% of the image height, complete, nothing cut. The lantern is lit in the upper left corner, partly cut by the edges, exactly like in the second image, and stays above 16% of the height. The area from 17% to 41% of the height is calm, dark and empty, because the logo will be placed there by the game. The lowest 22% is only the calm dark wood of the table, with at most two brass bottle caps and a small stub of white chalk near the bottom corners, because a line of text will be placed in the center.

STYLE: exactly the same as the first image: thick loose dark ink lines, flat cel shading, light woodcut hatching. NOT photorealistic, NOT 3D, NOT pixel art, no blur.
No people, no hands, no animals, no playing cards, no book, no text, no letters, no numbers, no logo, no watermark anywhere.
```

### 16.10 Como manter tudo combinando

- **Uma imagem-mãe por ponto de vista.** Na rua vista de cima, a `01f` (computador) e a `01b` (celular); na rua vista de frente, a `ms4`; na lousa com texto, a `tl-a`. A imagem-mãe é o primeiro anexo de toda geração nova.
- **Duas imagens por tela e tamanho:** a pronta, com textos de verdade, para aprovar e medir; e a **vazia**, sem texto, balão nem tábua, que vira o fundo no código.
- **Uma folha por grupo.** Peças que aparecem juntas são geradas juntas.
- **Toda peça passa na mesa.** Só é aprovada montada na tela, no celular, nunca sozinha no fundo branco.
- **Guarde o original,** o prompt e a versão final de cada peça, com o mesmo nome.

---

## 17. Técnica

### 17.1 Decisões

| Item | Recomendação | Por quê |
|---|---|---|
| Pasta | ✅ `C:\dev\velhaco-v2`, **no mesmo repositório** do jogo atual, na branch `v2` | Decidido em 19/12/2026: a v2 substitui o jogo antigo por inteiro. Como cada merge na `main` publica o site, a `v2` só entra na `main` no lançamento |
| Base | Vite + JavaScript puro, como hoje | Não foi a causa do problema, e deixa o jogo leve |
| Regras | **Copiar `src/engine`, `src/content`, `src/meta` e `tests`** | §2.2 |
| Tela | HTML e CSS para cartas, textos e botões. **Um** `<canvas>` por cima, só para pó, faíscas e luz | Texto em 3 idiomas, leitor de tela e teclado saem de graça |
| Motor gráfico | Nenhum agora | Só reconsiderar se a fatia jogável ficar abaixo de 60 quadros por segundo num celular comum |
| Arte | WebP em 2 tamanhos; ícones em SVG (Rota B) ou PNG na grade (Rota A) | |
| Hospedagem | Cloudflare Pages, só arquivos estáticos | R$ 0 |

### 17.2 Pastas

```
src/
  engine/     regras puras (copiado)
  content/    números e textos (copiado)
  meta/       progresso do jogador (copiado)
  telas/      um arquivo por tela: partida, mapa, mascate, armazem...
  pecas/      carta, casa, botao, tampinha, etiqueta, balao
  som/
  estilo/     variáveis de cor, letra e espaço; um CSS por peça
galeria.html  todas as peças em todos os estados, nos 3 idiomas
```

Duas regras evitam outro `main.js` gigante:
1. **Uma tela, um arquivo.** Uma tela não conhece a outra: pede ao roteador.
2. **Peça nova nasce na galeria.** Só depois entra numa tela. É lá que você aprova o design, antes de virar jogo.

### 17.3 O contrato das regras ✅

**Partida = semente + opções + lista de ações.** Disso saem salvar, replay, desafio do dia, ranking e duelo.

| Ação | Campos | Quando vale |
|---|---|---|
| `place` | `h` carta da mão, `i` casa, `wc` Família do Coringa | Casa vazia. No Limpar, casa ocupada. Cada `place` é uma jogada; só Pular é de graça |
| `discard` | `h` | Tem descarte |
| `buy`, `reroll`, `sell`, `order`, `next` | `o` oferta, `m` Trapaça, `a` e `b` as duas que trocam de lugar | No Mascate |
| `go` | `no` | No mapa: parada, depois fase |
| `ev` | `o`, ou −1 para seguir | No evento ou Banco |

- `apply(partida, ação)` devolve nulo se a ação não vale (nada muda), ou os **quadros** para a tela animar.
- **Opções da partida:** `boss`, `map`, `deck`, `specials`, `lad`, `endless`, `pool` (Trapaças liberadas). Todas precisam ir junto no replay.
- **Sorteio:** gerador `mulberry32` a partir do texto da semente. Nunca `Math.random` nem data dentro das regras.
- Estados: `play`, `shop`, `map`, `event`, `victory`, `lost`.

### 17.4 Salvar

- ✅ A partida salva é a semente, as opções e as ações (`src/meta/perfil.js`), refeita ao continuar. Um arquivo mexido ou de outra versão das regras não vale.
- Guardar no aparelho: partida, coleção, Banco, Velhas vencidas, estatísticas e preferências. Cada um com versão própria e função que valida.
- ✅ Quando as regras mudam de versão, a partida salva não pode continuar. **Uma folha de papel avisa ao chegar no menu, e os Tostões dela vão para o Banco** (23/12/2026, VEL-74). Partidas salvas até a 1.16.0 não guardavam o saldo: só avisam. A Feira sem fim não credita, porque não paga o Banco.
- Trazer o progresso do site antigo é simples se o endereço for o mesmo: as chaves `velhaco.*` continuam lá.

### 17.5 Limites

| Item | Limite |
|---|---|
| Primeiro acesso até poder jogar | 2 MB, até 3 s no 4G |
| Jogo inteiro, baixado aos poucos | 10 MB |
| Animação | 60 quadros por segundo num celular intermediário |
| Funciona sem internet | Depois da 1ª visita |

A meta antiga de 200 KB não combina com um jogo ilustrado. Ela empurrou o visual para baixo.

### 17.6 Segurança

- Política de conteúdo (CSP) rígida: tudo do próprio site, sem script nem estilo escrito dentro do HTML.
- Todo valor posto no HTML é escapado.
- Nenhum token ou senha no código, no git ou no chat.
- Cabeçalhos contra inserção em outros sites; câmera, microfone e localização desligados.

### 17.7 Regras de trabalho (copiar para o `CLAUDE.md` novo)

- Cada entrega em branch curta, com PR para a `v2`. **Só você faz merge.** A `v2` entra na `main` no lançamento, e aí recebe a tag `vX.Y.Z`.
- Testes rodam no GitHub (regras, build e navegador), não na sua máquina. Os testes de navegador salvam capturas, que são olhadas antes de entregar.
- Pergunta de design vai num `.md` com recomendação, nunca dentro de PR.
- Planejamento num modelo mais forte; código em subagentes com especificação precisa.
- Commits e PRs em português.
- Todo trabalho tem ticket no OpenBoard (`VEL`). Pegue o ticket antes de começar, mova para "Aguardando validação" ao entregar, e só o dono conclui.
- 🆕 **Nenhuma tela entra em código sem:** blocos cinza aprovados no celular, arte aprovada montada e peças na galeria.

---

## 18. Online ⏳

Fica depois do lançamento. Estas são as respostas recomendadas das 15 perguntas do E5, que ainda esperam o seu ok.

| Tema | Padrão recomendado |
|---|---|
| Servidor | SpacetimeDB: guarda os dados e roda as mesmas regras. O módulo está escrito, mas **nunca rodou**, e não recebe as opções da partida |
| Conta na nuvem | Sua. Você faz o login e publica; ninguém mais vê o token |
| Quando conecta | Só se o jogador entrar em ONLINE e aceitar uma tela curta |
| Apelido | Gerado por listas, 3 sugestões. Nada digitado. Combina com a história (§3.2) |
| Trocar de aparelho | Código de uso único, válido por 10 minutos |
| Rankings | Dia, semana e Feira sem fim. Filtro Amigos (padrão) e Geral (50 melhores) |
| Justiça | Partida de ranking usa conjunto fixo: baralho Inicial com os 4 acabamentos do presente, todas as Trapaças, sem Ladeira |
| Desafio do dia | Primeiro a ser feito. Funciona sem internet |
| Amigos | Código do tipo `VELHA-7K3Q`, aceito pelos dois |
| Duelo | Link com a mesma semente; vence a maior pontuação |
| Coleção no servidor | Em segunda etapa |
| Estatística de uso | Anônima, sem identidade, com interruptor |
| Administrador | Tabela preenchida só pelo dono do banco |
| Ajuste de números a distância | Sim, com versão que entra nas opções da partida |
| Política de privacidade | Curta, em linguagem simples, 3 idiomas, com revisão jurídica |

**Custos:** hospedagem e servidor no plano grátis (conferir a tabela de preços antes de publicar). Domínio: cerca de R$ 40/ano (`.com.br`) ou US$ 10/ano (`.com`).

**Duelos, nesta ordem:** por link; corrida ao vivo, com no máximo 2 ataques recebidos por fase; tabuleiro dividido, só se houver interesse. Sem fila automática e sem chat.

---

## 19. Como fazer: plano em portões

Cada etapa só começa quando a anterior passa no portão. É a trava contra refazer de novo.

**O trabalho fica no OpenBoard,** projeto **VELHACOv2** (chave `VEL`), criado em 19/12/2026. Módulo = parte do jogo. Labels P1 a P7 = as etapas 1 a 7 desta tabela. As regras do quadro estão nas notas do projeto. O PRD diz como o jogo é; o ticket diz o que fazer agora. A etapa 1 passou a incluir todas as artes de referência, como você decidiu na §0.

| Etapa | O que sai | Portão: só avança se |
|---|---|---|
| **0. Decisões** | Respostas da §0 | Você respondeu |
| **1. Prova de estilo** | A partida no celular, em 2 estilos | 5 pessoas viram no celular, e uma rota foi escolhida |
| **2. Blocos cinza jogáveis** | O jogo inteiro com caixas cinza, celular e computador, usando as regras prontas | Uma pessoa nova termina 1 partida sem ajuda |
| **3. Tela-mãe** | A partida com arte final, parada, nos 2 formatos | Passa na §16.3 e na §15.6, nos 3 idiomas |
| **4. Fatia jogável** | 1 fase + Mascate + Dona Geada, com arte, som e animação finais | 60 quadros por segundo, e 4 de 5 pessoas pedem mais uma |
| **5. Produção em lotes** | Mapa e eventos · Fim de partida · Baralhos e Desafios · Armazém · Caderno e história · Título e menu | Cada lote aprovado na galeria e nas capturas |
| **6. Lançamento** | Desafio do dia, 3 idiomas, política de privacidade, nome conferido | 10 a 25% de vitórias, sem erro grave |
| **7. Online** | §18 | – |

**Por que nesta ordem**
- **Blocos cinza antes da arte:** o layout define o tamanho das caixas, e a arte obedece. Da outra vez foi o contrário.
- **Partida antes do menu:** é onde o jogador passa quase todo o tempo. O estilo dela define o resto, e o menu é só a mesma mesa em outra posição.
- **Uma fatia pronta vale mais que dez telas pela metade:** é ela que mostra se o jogo ficou bonito, e quanto custa cada peça.

**Primeiros passos, depois do seu ok**
1. Gerar os prompts 1 e 2 da §16.9, 4 variações de cada.
2. Criar o projeto novo com as regras e os testes copiados.
3. Montar a partida em blocos cinza, enquanto você escolhe o estilo.

---

## 20. Ideias guardadas ⏳

Nada aqui entra antes do lançamento.

### 20.1 Baralhos temáticos

Um baralho temático troca os nomes e os desenhos dos 3 atributos e acrescenta **1 regra própria**. Preço: T$100 (decisão 41).

| | **Fauna** (1º da fila) | **Flora** | **Espaço** | **Profissões** |
|---|---|---|---|---|
| Família | Habitat: Floresta, Oceano, Deserto, Montanha | Bioma: Mata, Cerrado, Mangue, Caatinga | Estrela: anã vermelha, amarela, gigante azul, verde-aurora | Área: Saúde, Educação, Campo, Tecnologia |
| Tipo | Dieta: herbívoro, carnívoro, onívoro, insetívoro | Raiz: pivotante, fasciculada, tuberosa, aérea | Corpo: estrela, planeta, lua, cometa | Ferramenta: mãos, livro, engrenagem, coração |
| Valor | Tamanho: formiga a baleia | Altura: musgo a árvore gigante | Massa | Experiência: estagiário a mestre |
| **Regra** | **Cadeia alimentar:** na forma, o carnívoro come o herbívoro menor encostado nele: Valor da presa +30 Bolas (decisão 41) | **Crescimento:** a carta que fica uma jogada no tabuleiro ganha +1, até 9 | **Órbita:** estrela, planeta e lua em fila formam um **Alinhamento** (detalhes abaixo) | **Força-tarefa:** forma com as 4 áreas vale ×3 |
| Cartas raras | Espécie ameaçada, Migratória | Flores: Ipê, Orquídea, Vitória-régia, Flor-cadáver | Quasar, Supernova, Meteoro | Professora, Médico, Engenheira, Agricultor |
| Trapaças próprias | Bando, Ecossistema, Topo da cadeia | Estufa, Floresta alta, Jardineiro | Sistema solar, Telescópio, Ocultação | Plantão, Hora extra, Sindicato |

Já existe bastante arte de Fauna e Espaço em `Downloads\VELHACO`. Ela serve de referência de tema.

**Gêneros de ficção**, mais adiante, só com clichês de gênero e nunca com personagens ou marcas:

| Tema | Regra própria |
|---|---|
| Quadrinhos | Herói e vilão vizinhos de mesmo Valor fazem um confronto: ×2 |
| Mangá | A conta corre da direita para a esquerda |
| Anime | Cada gênero tem um efeito: fundir, transformar, renascer ou treinar |
| Filmes | Roteiro em 3 atos: formas nas 2 últimas jogadas da fase valem ×2 |

#### Fauna brasileira: as 40 cartas (aprovadas em 19/12/2026)

**À venda desde 25/12/2026** (decisão 41). Para testar: `?baralho=fauna`. São as 40 cartas fixas com uma pintura própria cada, e um símbolo por dieta no lugar do Tipo: folha (herbívoro), presas (carnívoro), frutas (onívoro) e formiga (insetívoro).

**Arte em alta, decidido em 22/12/2026:**
- **Método A, aprovado pelo usuário:** bicho e lugar numa pintura só, com 4 ou 2 cartas por imagem (11 imagens no total). As camadas separadas foram testadas e reprovadas: o bicho parecia flutuar. O canto de papel e a borda ficam por cima; o canto pode cobrir um pedaço pequeno do corpo, mas nunca a cabeça.
- **Borda fina,** igual à carta de referência do usuário (`34-moldura-forma.png`): dois fios paralelos que fazem a mesma curva nos cantos e um leque preto em cada canto. A faixa de cor tem 2,6% da largura da carta, metade da referência. O recorte a desenha, e a cor muda por Família.
- **Na mesa,** a carta quadrada mostra uma parte da mesma pintura.
- **Especiais:** o latão da Dourada fica na beirada da carta, com a borda fina inteira dentro dele; as cantoneiras do Vidro+ ficam nas quinas. O selo tem um papelzinho: em cima na mão, embaixo na mesa.
- **Prontas em 22/12/2026:** as 40 cartas, recortadas por `ferramentas/recortar-fauna.py`.

Lista do usuário, com 36 animais, mais 4 (marcados com 🆕) para completar 0 a 9 em cada cor. Dieta: H herbívoro, C carnívoro, O onívoro, I insetívoro. São 10 de cada, e cada número tem as 4 dietas, como no baralho Inicial. Dentro de cada dieta, o número cresce mais ou menos com o porte do animal.

| Nº | Verde | Azul | Amarelo | Vermelho |
|---|---|---|---|---|
| **0** | Cobra-papagaio 🆕 (C) | Tartaruga-verde (H) | Calango-verde (I) | Jacu-açu (O) |
| **1** | Papa-formiga (I) | Caranguejo-uçá (O) | Cascavel (C) | Preá-da-serra (H) |
| **2** | Preguiça-de-coleira (H) | Ariranha (C) | Cachorro-do-mato (O) | Morcego-de-cauda-livre (I) |
| **3** | Tucano-toco (O) | Figuinha-do-mangue (I) | Mocó (H) | Gato-maracajá (C) |
| **4** | Gavião-real (C) | Capivara (H) | Tatu-bola (I) | Mão-pelada (O) |
| **5** | Tamanduaí (I) | Guará (O) | Carcará (C) | Bugio-ruivo 🆕 (H) |
| **6** | Anta (H) | Tubarão-lixa (C) | Lobo-guará (O) | Tatu-galinha (I) |
| **7** | Quati (O) | Aruanã (I) | Veado-catingueiro (H) | Onça-parda (C) |
| **8** | Onça-pintada (C) | Peixe-boi-marinho (H) | Tamanduá-mirim 🆕 (I) | Graxaim-do-campo (O) |
| **9** | Tamanduá-bandeira (I) | Gaivotão 🆕 (O) | Jaguatirica (C) | Veado-campeiro (H) |

As outras 14 cartas são as mesmas do Inicial.

**Habitats** (Famílias): Verde, floresta · Azul, águas, costa e mangue · Amarelo, caatinga e dunas · Vermelho, serras, cânions e cavernas. São 16 fundos, 4 por cor, redesenhados em tinta e cordel a partir de `Downloads\VELHACO\habitats.jpeg`.

**Folha recebida em 19/12/2026** (`v2_folha3_animais.jpg`). Os 40 animais estão lá, um por um, e são reconhecíveis no tamanho do celular. Vieram 48 cartas, porque o gerador copiou a grade de 12 colunas da folha 1. Correções:
- **8 cartas sobrando:** a 4ª e a 10ª das linhas verde, azul e amarela; a 5ª e a 11ª da vermelha.
- **9 cantos errados:** tucano (3), onça-pintada (8), figuinha (3), peixe-boi (8), mocó (3), tamanduá-mirim (8, insetívoro), jaguatirica (sem canto: 9, carnívora), onça-parda (carnívora) e veado-campeiro (sem canto: 9, herbívoro).
- **Ícones:** a presa saiu com letras dentro, e a formiga parece carrapato. Precisam de um desenho único por dieta.
- **Molduras:** as bolinhas do amarelo viraram manchas, e as folhas do verde estão miúdas.

No jogo, número e ícone são uma camada separada da pintura, então os desenhos já servem.

**Prompt da correção.** Anexe a folha dos animais e depois a folha 1. Ele já pede 12 colunas, com Pular e +2 no fim de cada linha, para bater com a grade.

```text
Redraw the FIRST attached image as a corrected card sheet, ULTRA-WIDE LANDSCAPE 21:9, highest resolution. Keep the same style, the same animals, the same habitats, the same frames and the same 4 rows of 12 cards. The SECOND image is the reference for the last two cards of each row.

WHAT IS WRONG AND MUST BE FIXED:
- Delete every card with an empty landscape and every repeated animal (the second silver fish in the blue row, the spotted cat drinking from the river in the red row).
- Every row has exactly ten animal cards, numbered 0 1 2 3 4 5 6 7 8 9 from left to right, each number ONCE, followed by two action cards. Every animal card has its cream tab with number and diet icon.

DIET ICONS are small solid black drawings, always the same drawing for each diet, never letters or words:
- leaf = one leaf
- fangs = two long pointed teeth hanging from a short curved gum line
- berry = two round cherries joined by a stem
- ant = an ant seen from above, with three separate round body parts and six legs

ROW 1, GREEN frame: 0 fangs, emerald tree boa | 1 ant, black antbird with red eye | 2 leaf, sloth | 3 berry, toco toucan | 4 fangs, harpy eagle | 5 ant, silky anteater | 6 leaf, tapir | 7 berry, coati | 8 fangs, jaguar | 9 ant, giant anteater | green leaping frog | green +2 hand with two cards

ROW 2, BLUE frame: 0 leaf, sea turtle | 1 berry, red crab | 2 fangs, giant otter | 3 ant, small blue-gray bird on mangrove roots | 4 leaf, capybara | 5 berry, scarlet ibis | 6 fangs, nurse shark | 7 ant, silver arowana | 8 leaf, manatee | 9 berry, gull | blue leaping frog | blue +2 hand with two cards

ROW 3, YELLOW frame: 0 ant, green lizard | 1 fangs, rattlesnake | 2 berry, gray crab-eating fox | 3 leaf, rock cavy | 4 ant, three-banded armadillo | 5 fangs, caracara | 6 berry, maned wolf | 7 leaf, small brown brocket deer | 8 ant, tamandua standing upright | 9 fangs, ocelot | yellow leaping frog | yellow +2 hand with two cards

ROW 4, RED frame: 0 berry, guan beside a stream | 1 leaf, brown cavy on a rock | 2 ant, bat in a cave | 3 fangs, margay on a ledge | 4 berry, raccoon beside a stream | 5 leaf, red howler monkey | 6 ant, nine-banded armadillo in a cave | 7 fangs, puma on a ledge | 8 berry, pampas fox | 9 leaf, deer with antlers | red leaping frog | red +2 hand with two cards

FRAME PATTERNS, large and bold, few repetitions: green has big overlapping leaf scales, blue has big waves, yellow has large perfectly round solid dots, red has thick diagonal stripes.

The only characters allowed are the digits 0 to 9 and "+2". No names, no signatures, no other text.
```

#### Espaço: regra, arte e as 40 cartas (decidido em 23/12/2026)

**À venda desde 25/12/2026** (decisão 41). Para testar: `?baralho=espaco`. Ticket VEL-127. **As 40 pinturas entraram em 23/12/2026,** corrigidas pelas fotos reais dos astros. As cores que fogem do real são de propósito, para a Família: Sol amarelo, auroras verdes de Júpiter e Ganimedes, disco verde da Vega e cometa K2 rosa.

**Regra própria, a Órbita:**
- **Alinhamento:** 3 cartas numeradas em fila, na ordem **estrela, planeta, lua**, com o planeta no meio, nos dois sentidos e em qualquer direção. Família e Valor não importam. Coringa e ações não entram.
- **Bolas** = a soma dos Valores, ou a conta das ligações se for maior, **+ 30**, o mesmo número do Contraste. Xis pela cor, como nas outras formas. Usa o Molde da Linha.
- Nas casas de uma Linha de 3, o Alinhamento toma o lugar dela. Dentro de uma Linha maior ou de um T, vale só a forma maior.
- **Também é Contraste:** vale só o Contraste, e o jogador ganha **T$1**.
- Medido em todas as trincas do baralho, sem Trapaças: Linha de 3 rende 56 pontos no meio da lista, Alinhamento 77 e Contraste 176. O Alinhamento aparece 4 vezes menos que a Linha de 3.
- A "gravidade lateral" das versões antigas foi cortada: contraria a queda só para baixo.

**Nomes trocados,** porque se repetiam: a carta rara Cometa (também é Tipo) virou **Meteoro**; a rara Buraco negro (agora é o desenho do Limpar) virou **Quasar**; a Trapaça Eclipse (também é Velha) virou **Ocultação**, que é a lua passando na frente de uma estrela. As raras e as Trapaças ainda não estão no código.

**Arte, borda infinita:** sem moldura, com o espaço preto até a beirada. A única borda é o canto de recorte curvo na cor da Família, com o número e o símbolo claros (escuros no Amarelo). Era creme até 23/12/2026: astros como Urano e Io enganavam sobre a Família. O canto é camada do jogo; o resto é pintura.

| Ação | Desenho |
|---|---|
| Pular | Buraco de minhoca. Aparece a versão 1 (com o facho); a versão 2 (sem o facho) fica pronta no código |
| Comprar +2 | Duas cartas voando como cometas |
| Coringa | A gralha surfando um cometa de 4 cores |
| Limpar | Buraco negro |
| Pedra | Satélite morto |

**Numeração:** cada Valor tem os 4 Tipos, e cada Tipo tem 10 cartas. Dentro do Tipo, o Valor cresce mais ou menos com a massa.

| Nº | Vermelho | Amarelo | Azul | Verde |
|---|---|---|---|---|
| **0** | 'Oumuamua (cometa) | Tau Ceti (estrela) | Encélado (lua) | Vênus (planeta) |
| **1** | TRAPPIST-1e (planeta) | Sol (estrela) | Tritão (lua) | ZTF (cometa) |
| **2** | Proxima Centauri (estrela) | 67P (cometa) | Europa (lua) | Terra (planeta) |
| **3** | Deimos (lua) | Urano (planeta) | NEOWISE (cometa) | Sirius A (estrela) |
| **4** | Barnard (estrela) | Lua da Terra (lua) | OGLE-390Lb (planeta) | Wirtanen (cometa) |
| **5** | Proxima b (planeta) | Calisto (lua) | Achernar (estrela) | Lovejoy (cometa) |
| **6** | AU Microscópio (estrela) | McNaught (cometa) | Netuno (planeta) | Io (lua) |
| **7** | Fobos (lua) | Saturno (planeta) | Halley (cometa) | Vega (estrela) |
| **8** | Lua de Sangue (lua) | Hale-Bopp (cometa) | Bellatrix (estrela) | Júpiter (planeta) |
| **9** | C/2017 K2 (cometa) | J1407b (planeta) | Rigel (estrela) | Ganimedes (lua) |

#### Fé: as 40 cartas (decidido em 25/12/2026)

**Presente da 1ª vitória** (decisão 43). Para testar: `?baralho=fe`; no menu DEV, "Vencer Dona Risca" num site limpo faz o Pitaco trazer o presente. Ticket VEL-167.

**Regra própria, a Vela acesa:** na 1ª vez que pontua, a carta de luz se apaga e fica na casa; pode cair e entrar em outra forma. Na 2ª vez, sai. No monte de usadas ela volta acesa. A regra não muda a conta dos pontos.

| Nº | Vermelho | Amarelo | Azul | Verde |
|---|---|---|---|---|
| **0** | Oratório (igreja) | Presépio (festa) | São Gonçalo (santo) | Vela votiva (luz) |
| **1** | São Sebastião (santo) | Vela de batismo (luz) | Capelinha da praia (igreja) | Domingo de Ramos (festa) |
| **2** | Festa do Divino (festa) | Capela do sertão (igreja) | Vela no barquinho (luz) | São José (santo) |
| **3** | Lamparina do Santíssimo (luz) | São Jorge (santo) | Procissão dos navegantes (festa) | Capela na serra (igreja) |
| **4** | Torre do sino (igreja) | Folia de Reis (festa) | Santo Antônio (santo) | Vela na gruta (luz) |
| **5** | São João Batista (santo) | Castiçal de três velas (luz) | Igreja do Rosário dos Pretos (igreja) | Romaria (festa) |
| **6** | Congada (festa) | Igreja de ouro (igreja) | Lanterna de procissão (luz) | São Cristóvão (santo) |
| **7** | Círio Pascal (luz) | São Francisco de Assis (santo) | Círio de Nazaré (festa) | Igreja barroca de Minas (igreja) |
| **8** | Ruínas de São Miguel das Missões (igreja) | Festa junina (festa) | Nossa Senhora Aparecida (santo) | Velário (luz) |
| **9** | Santa Bárbara (santo) | Altar de velas (luz) | Catedral (igreja) | Corpus Christi (festa) |

### 20.2 Mais Velhas

| Velha | Nome | Regra |
|---|---|---|
| da Neblina | Dona Cerração 🆕 | Cartas do tabuleiro viradas até formarem |
| do Avesso | Dona Avessa 🆕 | A gravidade puxa para cima |
| do Giro | Dona Ciranda 🆕 | O tabuleiro gira 90° a cada jogada |

### 20.3 Cartas e regras

- **Melhorias:** Âncora (fica depois de pontuar), Ímã (puxa a vizinha da mesma Família ao cair).
- **Selos:** Vermelho pontua de novo; Azul sobe o Molde da forma; Verde devolve 1 descarte.
- **Vitral:** a arte do Vidro B. Ideia: um acabamento lendário, ou um baralho inteiro em vitral.
- **Acabamento Sombra:** Trapaça que não ocupa espaço.
- **Formas L e S.** Acabamento em casas do tabuleiro.

### 20.4 Modos e prêmios

- **Blitz:** 3 fases, sem loja, 1 Trapaça Rara à escolha por fase. **Zen:** sem meta e sem derrota. **Temporadas** de 4 semanas no ranking. **Mapa completo** com caminhos longos.
- **Campos à venda** (ideia do usuário, 22/12/2026, VEL-120): outros fundos para a partida, por Tostões, só enfeite: lousa da feira, pano do camelô e folheto de cordel, nesta ordem de preferência (a barraca saiu em 22/12/2026: virou a tela dos eventos). Todos nas medidas do chão da rua. Venda e preços: decisão 35. **2ª leva (25/12/2026, VEL-163), com ideias tiradas dos versos:** Cajueiro, Barco da carranca e Quintal do pião (decisão 38). No Backlog: Sanfona, Calçadão e Parque à noite.
- **Prêmios só visuais:** estilos de mesa, títulos ao lado do apelido, moldura de baralho por degrau, carimbo no Caderno para cada Velha e degrau.

---

## 21. Riscos

| Risco | Como evitar |
|---|---|
| **Refazer de novo** | Portões da §19. Nenhuma tela em código sem layout e arte aprovados |
| Arte de IA sem unidade | Imagem-mãe, folhas por grupo, aprovação montada na tela |
| Escopo crescer no meio | Tudo o que é ⏳ fica na §20 |
| Mudar regra e tela ao mesmo tempo | Primeiro a interface com as regras iguais. Depois os ajustes da §13, um a um, com teste |
| Nome já registrado | Busca no INPI, lojas e domínios antes de investir no logo |
| Confusão com *Tic Tactic* (2025, cartas em tabuleiro de jogo da velha, com combate) | Sem combate, com mundo próprio. Evitar "Tic Tac" no nome |
| Parecer jogo de azar | RN-02 e RN-03. O clima é de feira e malandragem, nunca de cassino |
| Caricatura regional ou de idade | Regras de tom da §3.4. Mostrar a pessoas diferentes antes de publicar |
| Direito sobre arte feita com IA | Conferir os termos da ferramenta antes de vender na Steam |

---

## 22. Glossário

| Termo | Significado |
|---|---|
| **Bolas (O)** | O valor que se soma |
| **Xis (X)** | O que multiplica as Bolas |
| **Família, Tipo, Valor** | Os 3 atributos da carta |
| **Ligação** | O que duas vizinhas têm em comum: `+ × =` |
| **Forma** | Linha, T, Quadrado, Z ou Contraste |
| **Contraste** | 3 em fila com tudo diferente (≠) |
| **Cascata** | Formas em sequência na mesma jogada |
| **Trapaça** | Melhoria que quebra uma regra a seu favor. Máximo de 5 |
| **Acabamento** | Brilho, Holo ou Prisma numa Trapaça |
| **Molde** | Nível de uma forma, dentro da partida |
| **Acabamento de carta** | Dourada ou Vidro numa carta numerada |
| **Tostões (T$)** | O dinheiro do jogo |
| **Banco** | Os Tostões guardados entre partidas |
| **Mascate** | Loja dentro da partida |
| **Armazém** | Loja fora da partida |
| **A Velha** | Chefe. Cada uma muda uma regra |
| **Ladeira** | Dificuldade de 1 a 8 |
| **Feira sem fim** | Modo infinito |
| **Deu velha!** | Derrota |

---

## 23. Onde está cada coisa

| O quê | Onde |
|---|---|
| Regras, números, textos e testes | `src/engine`, `src/content`, `src/meta` e `tests`, copiados da v0.15.0 |
| Documentos antigos | Branch `main`, pasta `docs/` |
| Melhor referência da partida | `Downloads\VELHACO\menu\M2_ref_jogo.jpg` |
| Melhor referência do menu | `Downloads\VELHACO\website_v2\design reference\velhaco_design_menuprincipal_v2.jpeg` |
| **Arte aprovada (tinta e cordel)** | `referencias-design/v2_*.jpg` (fora do git): folhas de cartas, gralha, campo e peças. Recortes em `referencias-design/ref_pecas/` |
| Cartas de Fauna e Espaço | `Downloads\VELHACO\each_card` |
| Conversor de pixel art (Rota A) | `C:\dev\pixel-grid` |
| Servidor, ainda não testado | `server/` |
