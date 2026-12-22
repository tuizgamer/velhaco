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
    if nome in ('aba2-off', 'aba2-on'):  # a folha traz a legenda "(1) Normal" colada embaixo da tábua: corta no primeiro vão vazio
        vazio = [y for y in range(im.height) if not np.asarray(im.getchannel('A'))[y].any()]
        if vazio:
            im = im.crop((0, 0, im.width, vazio[0]))
    if nome.startswith(('carimbo', 'arabesco', 'divisoria', 'slot-vazio')):
        im = Image.merge('RGBA', (*Image.new('RGB', im.size, TINTA).split(), im.getchannel('A')))
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(SAI / f'{nome}.webp', quality=82, alpha_quality=80, method=6)
    print(f'  {nome}: {im.size}')


GIZ, TRACO = {'tampa-giz.jpg'}, {'arabescos.jpg', 'slot-vazio.jpg'}
# folha, total de peças esperado (na prop-2 o quadro tracejado, de tinta quase magenta, não conta), {nome: posição na folha}, lado maior
for folha, total, nomes, lado, junta in (
    ('ideia-prop-1.jpeg', 6, {'placa-madeira': 0, 'pergaminho': 1, 'botao-quadrado': 2, 'saldo': 4, 'ardosia': 5}, 900, 71),
    ('ideia-prop-2.jpeg', 10, {'aba-on': 0, 'aba-off': 1, 'equipado': 6, 'alfinete': 8, 'trilho-on': 2, 'trilho-off': 3, 'pino-latao': 4, 'pino-estanho': 5, 'selo-cera': 7, 'carimbo-moldura': 9}, 256, 71),
    ('ideia-prop-4.jpeg', 12, {'ic-menu': 0, 'ic-voltar': 1, 'ic-play': 2, 'ic-porta': 3, 'ic-velha': 4, 'ic-saco': 5, 'ic-livro': 6, 'ic-pergaminho': 7, 'ic-dicas': 8, 'ic-musica': 9, 'ic-som': 10, 'ic-rapido': 11}, 256, 71),
    ('ideia-prop-5.jpeg', 12, {'aba-ic-deck': 0, 'aba-ic-gold': 1, 'aba-ic-type': 2, 'aba-ic-thrift': 3, 'ic-limpar': 4, 'ic-pular': 5, 'ic-trocar': 6}, 256, 71),
    ('tampinhas botoes.jpeg', 3, {'tampa-opcoes': 0, 'tampa-som': 1, 'tampa-mudo': 2}, 256, 15),
    ('icones-tela-cheia.jpeg', 2, {'ic-tela-abrir': 0, 'ic-tela-sair': 1}, 256, 121),
    ('placa-couro.jpg', 3, {'placa-couro': 0, 'placa-couro-b': 1}, 900, 71),
    ('cartao-pergaminho.jpg', 3, {'cartao': 0, 'cartao-b': 1}, 900, 71),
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
    ('aba2-ic-gold.jpg', 3, {'aba2-ic-gold': 0}, 256, 71),
    ('aba2-ic-type.jpg', 3, {'aba2-ic-type': 1}, 256, 71),
    ('aba2-ic-thrift.jpg', 3, {'aba2-ic-thrift': 0}, 256, 71),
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
):
    achadas = (traco if folha in GIZ | TRACO else pecas)(folha, junta)
    print(folha, len(achadas), [im.size for im in achadas])
    if len(achadas) != total:
        raise SystemExit(f'{folha}: esperava {total} peças, achei {len(achadas)}')
    for nome, i in nomes.items():
        salvar(achadas[i], nome, lado)
