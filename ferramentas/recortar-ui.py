"""Recorta as peças de UI das folhas com fundo magenta #FF00FF (referencias-design/estudo_ux-ui_mobile/) para src/arte/ui.
Uso: python ferramentas/recortar-ui.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design/estudo_ux-ui_mobile', RAIZ / 'src/arte/ui'
SAI.mkdir(parents=True, exist_ok=True)
MAG = np.array([255, 0, 255], 'float32')


def pecas(nome, junta=71):
    """Objetos da folha em fileiras (cima para baixo, esquerda para direita), com o magenta tirado de qualquer lugar (também o preso por dentro) e sem franja rosa."""
    im = np.asarray(Image.open(REF / nome).convert('RGB')).astype('float32')
    m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]  # 255 no magenta puro; marrom, dourado, creme e vermelho ficam abaixo de zero
    a = 1 - np.clip((m - 40) / 90, 0, 1)
    # despill: onde há fundo por perto, desmistura o magenta e corta o excesso que R e B têm acima de G
    perto = cv2.dilate((a < .98).astype('uint8'), np.ones((7, 7), 'uint8')) > 0
    ar = np.maximum(a, .08)[..., None]
    lim = np.clip((im - (1 - ar) * MAG) / ar, 0, 255)
    im = np.where((perto & (a < .98))[..., None], lim, im)
    sobra = np.where(perto, np.maximum(np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 6, 0), 0)
    im[..., 0] -= sobra
    im[..., 2] -= sobra
    a = cv2.erode(a, np.ones((3, 3), 'uint8'))  # come o último pixel misturado
    # peças em pedaços (molduras, cantos, tracejados, as 3 barras do menu) viram um objeto, se o vão for menor que `junta` px: rotula a máscara dilatada, recorta pela original
    solido = (a > .5).astype('uint8')
    solido = cv2.morphologyEx(solido, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    n, rot = cv2.connectedComponents(cv2.dilate(solido, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (junta, junta))), connectivity=8)
    out = []
    for k in range(1, n):
        mk = (rot == k) & (solido > 0)
        if mk.sum() < 4000:
            continue
        ys, xs = np.nonzero(mk)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        alfa = cv2.GaussianBlur(a, (3, 3), 0)[y0:y1, x0:x1] * (rot[y0:y1, x0:x1] == k)
        rgba = np.dstack([np.clip(im[y0:y1, x0:x1], 0, 255), alfa * 255]).round().astype('uint8')
        out.append(((y0 + y1) // 2, x0, Image.fromarray(rgba, 'RGBA')))
    # fileiras: nova fileira quando o centro sobe mais de 200 px abaixo do primeiro da anterior
    out.sort(key=lambda v: v[0])
    fil, topo = [], None
    for v in out:
        if topo is None or v[0] - topo > 200:
            fil.append([])
            topo = v[0]
        fil[-1].append(v)
    return [v[2] for f in fil for v in sorted(f, key=lambda v: v[1])]


TINTA = (78, 64, 56)  # carimbo: tinta de uma cor só; o despill deixava roxo e verde nos furos do desgaste


def traco(nome, junta=71):
    """Traço de uma cor só no magenta, fino demais para o recorte comum. Giz branco: o verde é a opacidade (magenta tem G=0).
    Tinta escura: a opacidade é o quanto R e B caem abaixo do magenta. A cor vira uniforme (giz) ou TINTA (em salvar)."""
    im = np.asarray(Image.open(REF / nome).convert('RGB')).astype('float32')
    a = np.clip((im[..., 1] - 60) / 170, 0, 1) if nome in GIZ else np.clip((215 - np.minimum(im[..., 0], im[..., 2])) / 110, 0, 1)
    solido = (a > .3).astype('uint8')
    n, rot = cv2.connectedComponents(cv2.dilate(solido, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (junta, junta))), connectivity=8)
    out = []
    for k in range(1, n):
        ys, xs = np.nonzero((rot == k) & (solido > 0))
        if len(ys) < 1500:
            continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        alfa = a[y0:y1, x0:x1] * (rot[y0:y1, x0:x1] == k)
        rgba = np.dstack([np.full((y1 - y0, x1 - x0, 3), (246, 240, 226), 'float32'), alfa * 255]).round().astype('uint8')
        out.append(((y0 + y1) // 2 // 200, x0, Image.fromarray(rgba, 'RGBA')))
    return [v[2] for v in sorted(out, key=lambda v: v[:2])]  # fileiras de 200 px, como em pecas()


def salvar(im, nome, lado):
    im = im.copy()
    if nome in ('aba2-off', 'aba2-on', 'ev-moldura'):  # a folha traz uma legenda ("(1) Normal", "Variation 2") embaixo da peça: corta no primeiro vão vazio
        vazio = [y for y in range(im.height) if not np.asarray(im.getchannel('A'))[y].any()]
        if vazio:
            im = im.crop((0, 0, im.width, vazio[0]))
    if nome.startswith(('carimbo', 'arabesco', 'divisoria', 'slot-vazio', 'des-')):
        im = Image.merge('RGBA', (*Image.new('RGB', im.size, TINTA).split(), im.getchannel('A')))
    im.thumbnail((lado, lado), Image.LANCZOS)
    if nome in CALMAS:
        im = acalmar(im, *CALMAS[nome])
    im.save(SAI / f'{nome}.webp', quality=82, alpha_quality=80, method=6)
    print(f'  {nome}: {im.size}')


def emendar(im, ponta=125, alt=228):
    """Placa de couro sem esticar: ponta esquerda + azulejo de pontos de costura que se repete + ponta direita (CSS: fatias 114 148 114 180, `round`)."""
    a = np.asarray(im.resize((900, alt), Image.LANCZOS)).astype('float32')
    meio = slice(ponta, 900 - ponta)
    # tira as manchas largas do couro: sobra a média de cada linha, igual em toda a largura; nas pontas a correção entra aos poucos
    media = a[:, meio].mean(1, keepdims=True)
    liso = a - cv2.blur(a, (81, 1)) + media
    liso[40:-40] = cv2.GaussianBlur(media, (1, 9), 0)[40:-40].reshape(-1, 1, 4)  # miolo chapado: é onde vai o texto
    x = np.arange(900)
    peso = np.clip((np.minimum(x, 899 - x) - ponta + 20) / 20, 0, 1)[None, :, None]
    a = a * (1 - peso) + liso * peso
    # o couro das pontas ganha o mesmo degradê do miolo: sem isso a cor pula na emenda. Só o couro ligado ao miolo; costura, cera, parafuso e borda ficam
    couro = cv2.GaussianBlur(media, (1, 9), 0).reshape(-1, 1, 4)
    couro[:40], couro[-40:] = couro[40], couro[-41]
    luz = np.clip(a[..., :3].mean(2), 0, 255).astype('uint8')
    traco_ = np.abs(luz.astype(int) - cv2.medianBlur(luz, 21)) > 11  # costura e contornos: o que destoa da vizinhança
    perto = (np.abs(a - couro)[..., :3].sum(2) < 75) & ~cv2.dilate(traco_.astype('uint8'), np.ones((3, 3), 'uint8')).astype(bool)
    _, rot = cv2.connectedComponents(perto.astype('uint8'), connectivity=4)
    m = (rot == rot[alt // 2, 450]).astype('uint8')
    m = cv2.GaussianBlur(m.astype('float32'), (5, 5), 0)[..., None]
    a[..., :3] = (a * (1 - m) + couro * m)[..., :3]
    # medidos na folha 01-placa-couro-novo.jpg (8 pontos de costura): folha nova pede medir de novo. Iguais nos 2 estados, para a costura não pular ao apertar
    x0, larg, fim, f = 180, 299, 752, 10
    t = np.linspace(0, 1, f)[None, :, None]
    azul, dir_ = a[:, x0:x0 + larg].copy(), a[:, fim:].copy()
    azul[:, -f:] = azul[:, -f:] * (1 - t) + a[:, x0 - f:x0] * t  # o fim do azulejo vira o que vem antes do começo dele
    dir_[:, :f] = a[:, x0:x0 + f] * (1 - t) + dir_[:, :f] * t
    esq = a[:, :x0]
    return Image.fromarray(np.clip(np.hstack([esq, azul, dir_]), 0, 255).round().astype('uint8'), 'RGBA')


def acalmar(im, borda, faixa):
    """Faixa do meio que o CSS estica na vertical: o desenho some aos poucos até a cor média, para não virar listras. `borda`: moldura lateral; `faixa`: meia altura do trecho em degradê."""
    a = np.asarray(im).astype('float32')
    h, w = a.shape[:2]
    y, x = np.abs(np.arange(h) - (h - 1) / 2), np.minimum(np.arange(w), np.arange(w)[::-1])
    py = np.clip((faixa[1] - y) / (faixa[1] - faixa[0]), 0, 1)
    px = np.clip((x - borda) / 12, 0, 1)
    p = ((py * py * (3 - 2 * py))[:, None] * px)[..., None]
    k = int(faixa[0])
    cor = a[h // 2 - k:h // 2 + k + 1, borda + 12:w - borda - 12].mean((0, 1))
    return Image.fromarray((a * (1 - p) + cor * p).round().astype('uint8'), 'RGBA')


def painel(im, larg, canto, limpa):
    """Painel que estica sem emenda (CSS: fatia = `canto`): os 4 cantos ficam como desenhados e o miolo vira uma cor só, inclusive dentro dos cantos.
    `limpa`: cada borda vira uma faixa igual em todo o comprimento (sem dentes nem riscos que o esticar borraria)."""
    a = np.asarray(im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)).astype('float32')
    h, w = a.shape[:2]
    meio = a[canto:-canto, canto:-canto]
    cor = np.median(meio.reshape(-1, 4), 0)
    # fundo dos cantos e das beiradas: o que é parecido com a cor do miolo, ligado a ele e sem traço de tinta
    luz = np.clip(a[..., :3].mean(2), 0, 255).astype('uint8')
    tinta = cv2.dilate((np.abs(luz.astype(int) - cv2.medianBlur(luz, 21)) > 14).astype('uint8'), np.ones((3, 3), 'uint8'))
    perto = ((np.abs(a - cor)[..., :3].sum(2) < 110) & (tinta == 0)).astype('uint8')
    perto[canto:-canto, canto:-canto] = 1
    _, rot = cv2.connectedComponents(perto, connectivity=4)
    m = cv2.GaussianBlur((rot == rot[h // 2, w // 2]).astype('float32'), (5, 5), 0)[..., None]
    a = a * (1 - m) + cor * m
    a[canto:-canto, canto:-canto] = cor
    if limpa:
        f = 12
        rampa = lambda n: np.clip((np.minimum(np.arange(n), np.arange(n)[::-1]) - canto + f) / f, 0, 1)
        px, py = rampa(w)[None, :, None], rampa(h)[:, None, None]
        for fatia in (slice(0, canto), slice(h - canto, h)):
            a[fatia] = a[fatia] * (1 - px) + np.median(a[fatia, canto:-canto], 1, keepdims=True) * px
        for fatia in (slice(0, canto), slice(w - canto, w)):
            a[:, fatia] = a[:, fatia] * (1 - py) + np.median(a[canto:-canto, fatia], 0, keepdims=True) * py
    return Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'), 'RGBA')


def latao(im):
    """A folha da balança veio com reflexo do magenta no latão e um brilho em volta: a cor passa a sair só da luz (rampa de latão). O branco da lente fica."""
    a = np.asarray(im).astype('float32')
    luz = a[..., :3] @ np.array([.3, .59, .11], 'float32')
    rampa = np.dstack([np.interp(luz, (20, 70, 125, 180, 215), c) for c in ((23, 92, 168, 224, 250), (19, 58, 118, 178, 226), (31, 26, 50, 92, 160))])
    p = np.clip((luz - 200) / 15, 0, 1)[..., None]
    a[..., :3] = rampa * (1 - p) + a[..., :3] * p
    a[..., 3] = np.clip((a[..., 3] - 150) / 105, 0, 1) * 255
    return Image.fromarray(a.round().astype('uint8'), 'RGBA')


# nome: (largura, canto, bordas em faixa?)
PAINEIS = {'pergaminho': (872, 100, True), 'cartao': (900, 78, True), 'cartao-b': (900, 78, True), 'ardosia': (849, 100, False)}
# nome: (moldura lateral, (meia faixa lisa, meia faixa onde o degradê acaba)), em px da imagem final
CALMAS = {'topo-pular': (42, (3, 42))}
GIZ, TRACO = {'tampa-giz.jpg'}, {'arabescos.jpg', 'slot-vazio.jpg', *(f'../repintar-celular/{n}-novo.jpg' for n in ('13-des-velha', '14-des-saco', '15-des-livro', '16-des-regras'))}  # os des- vêm em papel branco: a mesma conta serve
# folha, total de peças esperado (na prop-2 o quadro tracejado, de tinta quase magenta, não conta), {nome: posição na folha}, lado maior
for folha, total, nomes, lado, junta in (
    ('ideia-prop-1.jpeg', 6, {'saldo': 4}, 900, 71),
    ('ideia-prop-2.jpeg', 10, {'aba-on': 0, 'aba-off': 1, 'equipado': 6, 'alfinete': 8, 'trilho-on': 2, 'trilho-off': 3, 'pino-latao': 4, 'pino-estanho': 5, 'selo-cera': 7, 'carimbo-moldura': 9}, 256, 71),
    ('ideia-prop-4.jpeg', 12, {'ic-menu': 0, 'ic-voltar': 1, 'ic-play': 2, 'ic-velha': 4, 'ic-saco': 5, 'ic-livro': 6, 'ic-pergaminho': 7, 'ic-musica': 9, 'ic-som': 10, 'ic-rapido': 11}, 256, 71),
    ('ideia-prop-5.jpeg', 12, {'aba-ic-deck': 0, 'aba-ic-gold': 1, 'aba-ic-type': 2, 'aba-ic-thrift': 3, 'ic-pular': 5}, 256, 71),
    ('tampinhas botoes.jpeg', 3, {'tampa-opcoes': 0, 'tampa-som': 1, 'tampa-mudo': 2}, 256, 15),
    ('icones-tela-cheia.jpeg', 2, {'ic-tela-abrir': 0, 'ic-tela-sair': 1}, 256, 121),
    ('../repintar-celular/01-placa-couro-novo.jpg', 2, {'placa-couro': 0, 'placa-couro-b': 1}, 900, 71),
    ('etiquetas.jpg', 3, {'etiqueta': 2}, 400, 71),
    ('carimbo-claro.jpg', 1, {'carimbo': 0}, 900, 71),
    ('tampa-giz.jpg', 3, {'tampa-giz': 0}, 256, 71),
    ('arabescos.jpg', 3, {'arabesco': 0, 'divisoria': 1, 'divisoria-fina': 2}, 1200, 71),
    ('pedestal.jpg', 3, {'pedestal': 0, 'pedestal-sel': 1, 'pedestal-off': 2}, 700, 71),
    ('setas-latao.jpg', 4, {'seta-esq': 0, 'seta-esq-b': 1, 'seta-dir': 2, 'seta-dir-b': 3}, 256, 71),
    ('slot-vazio.jpg', 3, {'slot-vazio': 1}, 400, 71),
    ('barras.jpg', 3, {'barra-vazia': 0, 'barra-meia': 1, 'barra-cheia': 2}, 1200, 71),
    ('aba2-tabua.jpg', 3, {'aba2-off': 0, 'aba2-on': 1}, 900, 71),
    ('aba2-selo.jpg', 6, {'aba2-selo': 1}, 400, 71),
    ('aba2-ic-deck.jpg', 3, {'aba2-ic-deck': 2}, 256, 71),
    ('ev-moldura.jpg', 3, {'ev-moldura': 1}, 900, 71),
    ('ev-fita.jpg', 3, {'ev-fita': 1}, 1000, 71),
    ('regua.jpg', 3, {'regua': 0, 'regua-pino': 1, 'regua-ponto': 2}, 1200, 71),
    ('topo-quadrado.jpg', 1, {'topo-botao': 0}, 192, 71),
    ('topo-fase.jpg', 1, {'topo-fase': 0}, 700, 71),
    ('topo-moeda.jpg', 1, {'topo-moeda': 0}, 420, 71),
    ('topo-moldura.jpg', 1, {'topo-moldura': 0}, 900, 71),
    ('topo-trilho.jpg', 1, {'topo-trilho': 0}, 1200, 71),
    ('topo-pular.jpg', 1, {'topo-pular': 0}, 480, 71),
    ('topo-seguir.jpg', 1, {'topo-seguir': 0}, 900, 71),
    ('../repintar-celular/02-pergaminho-novo.jpg', 3, {'pergaminho': 0}, 900, 71),
    ('../repintar-celular/03-cartao-novo.jpg', 2, {'cartao': 0, 'cartao-b': 1}, 900, 71),
    ('../repintar-celular/04-ardosia-novo.jpg', 3, {'ardosia': 1}, 900, 71),
    ('../repintar-celular/06-ic-dicas-novo.jpg', 3, {'ic-dicas': 0}, 256, 71),
    ('../repintar-celular/07-ic-limpar-novo.jpg', 3, {'ic-limpar': 0}, 256, 71),
    ('../repintar-celular/08-ic-trocar-novo.jpg', 3, {'ic-trocar': 0}, 256, 71),
    ('../repintar-celular/09-ic-porta-novo.jpg', 3, {'ic-porta': 0}, 256, 71),
    ('../repintar-celular/10-aba2-ic-gold-novo.jpg', 3, {'aba2-ic-gold': 1}, 256, 71),
    ('../repintar-celular/11-aba2-ic-type-novo.jpg', 3, {'aba2-ic-type': 0}, 256, 71),
    ('../repintar-celular/12-aba2-ic-thrift-novo.jpg', 3, {'aba2-ic-thrift': 0}, 256, 71),
    ('../repintar-celular/13-des-velha-novo.jpg', 3, {'des-velha': 0}, 256, 71),
    ('../repintar-celular/14-des-saco-novo.jpg', 3, {'des-saco': 0}, 256, 71),
    ('../repintar-celular/15-des-livro-novo.jpg', 3, {'des-livro': 0}, 256, 71),
    ('../repintar-celular/16-des-regras-novo.jpg', 3, {'des-regras': 0}, 256, 71),
):
    achadas = (traco if folha in GIZ | TRACO else pecas)(folha, junta)
    print(folha, len(achadas), [im.size for im in achadas])
    if len(achadas) != total:
        raise SystemExit(f'{folha}: esperava {total} peças, achei {len(achadas)}')
    for nome, i in nomes.items():
        im = achadas[i]
        if nome.startswith('placa-couro'):
            im = emendar(im)
        elif nome in PAINEIS:
            im = painel(im, *PAINEIS[nome])
        elif nome == 'aba2-ic-gold':
            im = latao(im)
        salvar(im, nome, lado)
