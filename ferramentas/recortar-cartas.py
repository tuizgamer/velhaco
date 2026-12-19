"""Recorta as cartas do baralho Inicial das folhas aprovadas (referencias-design/, fora do git) para src/arte/cartas.
Uso: python ferramentas/recortar-cartas.py   (precisa de Pillow e numpy)

Cada desenho é separado em tinta, papel e cor da Família. O papel vira transparente e a cor é trocada,
então um recorte serve às 4 Famílias. Coordenadas medidas na folha em 2576 px de largura.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design', RAIZ / 'src/arte/cartas'
FAM = {'R': (0xD8, 0x34, 0x3F), 'Y': (0xF2, 0xA7, 0x1B), 'G': (0x3E, 0x9B, 0x4F), 'B': (0x24, 0x77, 0xC9)}
TINTA = np.array((0x17, 0x13, 0x1F), float)
PAPEL = np.array((0xF3, 0xE3, 0xC3), float)


def abrir(nome):
    im = Image.open(REF / nome).convert('RGB')
    k = im.width / 2576
    return lambda x0, y0, x1, y1: im.crop([round(v * k) for v in (x0, y0, x1, y1)])


def separar(im, fundo, a, b, ruido=.06):
    """Cada pixel = fundo + x·(a − fundo) + y·(b − fundo), com x, y >= 0 e x + y <= 1."""
    p = np.asarray(im, float) - fundo
    m = np.stack([np.asarray(a, float) - fundo, np.asarray(b, float) - fundo], 1)
    xy = np.clip(p @ np.linalg.pinv(m).T, 0, None)
    xy[xy < ruido] = 0  # ruído do JPEG e textura do papel
    return xy / np.maximum(xy.sum(-1, keepdims=True), 1)


def pintar(xy, a, b):
    alfa = xy.sum(-1, keepdims=True)
    rgb = (xy[..., :1] * np.asarray(a, float) + xy[..., 1:] * np.asarray(b, float)) / np.maximum(alfa, 1e-6)
    return Image.fromarray(np.concatenate([rgb, alfa * 255], -1).clip(0, 255).round().astype('uint8'), 'RGBA')


def salvar(im, nome, lado=320):
    if im.mode == 'RGBA':
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(SAI / f'{nome}.webp', quality=76, alpha_quality=70, method=6)


def cor_tipica(im):
    """Cor mais saturada e frequente do recorte: a da Família na folha."""
    p = np.asarray(im, float).reshape(-1, 3)
    sat = p.max(1) - p.min(1)
    return np.median(p[sat > np.percentile(sat, 92)], 0)


aprov, folha1, folha2 = abrir('v2_cartas_aprovadas.jpg'), abrir('v2_folha1_48cartas.jpg'), abrir('v2_folha2_especiais.jpg')
SAI.mkdir(parents=True, exist_ok=True)

# desenhos das numeradas: um recorte para as 4 Famílias
for tipo, caixa in {'a': (258, 300, 546, 580), 'b': (702, 306, 990, 570), 'c': (1168, 336, 1408, 570), 'd': (1600, 268, 1868, 634)}.items():
    im = aprov(*caixa)
    if tipo == 'a':  # apaga a ponta do símbolo da carta
        ImageDraw.Draw(im).rectangle((0, 0, 58, 24), fill=tuple(int(v) for v in PAPEL))
    if tipo == 'b':
        ImageDraw.Draw(im).rectangle((0, 0, 60, 24), fill=tuple(int(v) for v in PAPEL))
    if tipo == 'd':
        ImageDraw.Draw(im).rectangle((0, 0, 44, 62), fill=tuple(int(v) for v in PAPEL))
    xy = separar(im, PAPEL, TINTA, cor_tipica(im))
    for f, cor in FAM.items():
        salvar(pintar(xy, TINTA, cor), f'{tipo}-{f}')

# ações de Família: a pele do sapo é a cor da carta, então ela também fica transparente
for nome, caixa in {'skip': (2140, 362, 2294, 508), 'p2': (2366, 366, 2494, 527)}.items():
    im = folha1(*caixa)
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    fundo = np.median(np.asarray(im, float)[:12].reshape(-1, 3), 0)
    salvar(pintar(separar(im, fundo, TINTA, PAPEL), TINTA, PAPEL), nome)

im = folha2(1340, 140, 1612, 476)
salvar(pintar(separar(im, PAPEL, TINTA, (150, 150, 150), .2), TINTA, (150, 150, 150)), 'clear')
im = folha2(2094, 180, 2322, 440)
salvar(pintar(separar(im, PAPEL, TINTA, (150, 150, 150), .2), TINTA, (150, 150, 150)), 'pedra')
salvar(folha2(250, 149, 486, 458), 'wild')

# molduras, para border-image: o meio fica transparente; `fatia` é a espessura, em % da largura (igual no CSS)
def moldura(im, nome, raio, fatia):
    w, h = im.size
    m = Image.new('L', (w * 4, h * 4), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((4, 4, w * 4 - 5, h * 4 - 5), raio * 4, fill=255)
    e = round(w * fatia / 100)
    d.rectangle((e * 4, e * 4, (w - e) * 4 - 1, (h - e) * 4 - 1), fill=0)
    im = im.convert('RGBA')
    im.putalpha(m.resize((w, h), Image.LANCZOS))
    im = im.resize((400, round(h * 400 / w)), Image.LANCZOS)  # 400 px: o CSS corta 13% = 52 px
    im.save(SAI / f'moldura-{nome}.webp', quality=76, alpha_quality=70, method=6)


for f, x in {'R': 203, 'B': 645.5, 'G': 1088, 'Y': 1531}.items():
    moldura(aprov(x, 146, x + 400, 704), f, 27, 13)
moldura(folha2(204, 106, 532, 499), 'wild', 22, 13)
limpar = folha2(1308, 106, 1636, 499)
w, h = limpar.size
e = round(w * .075)  # dentro do fio de tinta, só papel: a vassoura entra como desenho
limpar.paste(limpar.getpixel((w // 2, h // 12)), (e, e, w - e, h - e))
moldura(limpar, 'clear', 22, 13)
moldura(folha2(2044, 106, 2372, 499), 'pedra', 22, 13)
moldura(folha2(204, 953, 532, 1346), 'ouro', 18, 5.5)
