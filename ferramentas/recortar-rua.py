"""Recorta o chão de rua (referencias-design/campo-ideias) para a partida no celular em pé: o fundo (chão vazio + as 2 pedras de baixo,
sem letra nem desenho), a cova, a moeda, o saco, o monte e o grão de giz.
Uso: python ferramentas/recortar-rua.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
REF, ARTE = RAIZ / 'referencias-design/campo-ideias', RAIZ / 'src/arte'


def ler(nome):
    return np.asarray(Image.open(REF / nome).convert('RGB')).astype('float32')


def salvar(a, nome, larg, q=80):
    im = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(ARTE / nome, quality=q, method=6)
    print(f'{nome}: {im.size} {(ARTE / nome).stat().st_size / 1024:.1f} KB')


cheio, vazio = ler('01b-chao-da-rua-novo.jpeg'), ler('01c-chao-vazio-novo.jpeg')


def recortar(nome, pontos, larg):
    """Peça pequena da 01b, com alfa: `pontos` é a beirada de tinta, nas coordenadas da imagem."""
    p = np.array(pontos, 'float32')
    x0, y0 = (p.min(0) - 3).astype(int)
    x1, y1 = (p.max(0) + 4).astype(int)
    alfa = np.zeros(((y1 - y0) * 4, (x1 - x0) * 4), 'uint8')
    cv2.fillPoly(alfa, [((p - (x0, y0)) * 4).astype('int32')], 255, cv2.LINE_AA)
    alfa = cv2.resize(alfa, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
    salvar(np.dstack([cheio[y0:y1, x0:x1], alfa]), f'ui/{nome}.webp', larg, 88)


def zoom3(origem, desloca, pontos):
    """Pontos medidos num recorte ampliado 3x, colado em `desloca`."""
    return [((x - desloca) / 3 + origem[0], y / 3 + origem[1]) for x, y in pontos]


recortar('monte', zoom3((1150, 2340), 0, [(75, 610), (225, 90), (262, 63), (672, 155), (692, 180), (688, 222), (718, 275), (722, 302), (592, 762), (568, 792), (535, 802), (118, 694), (90, 668), (86, 642), (70, 627)]), 160)
recortar('saco', zoom3((300, 2440), 750, [(882, 125), (910, 103), (980, 90), (1020, 80), (1170, 83), (1192, 98), (1248, 106), (1266, 130), (1256, 148), (1226, 176), (1220, 200), (1232, 226), (1272, 264), (1307, 320), (1312, 390), (1326, 440), (1332, 466), (1312, 481), (1250, 484), (1220, 500), (1100, 508), (950, 500), (910, 482), (840, 474), (818, 456), (824, 430), (840, 400), (850, 340), (880, 270), (930, 222), (940, 200), (928, 176), (893, 147)]), 130)

# moeda: o disco de giz (elipse)
t = np.linspace(0, 2 * np.pi, 90)
recortar('moeda-giz', list(zip(1320 + 50.5 * np.cos(t), 122.5 + 52 * np.sin(t))), 96)

# cova vazia (a 3ª da fileira): a borda rasgada, esfumada na pedra
cx, cy, r = 757, 620, 80
yy, xx = np.mgrid[-r:r, -r:r] + .5
alfa = np.clip((r - np.hypot(xx, yy)) / 12, 0, 1) * 255
salvar(np.dstack([cheio[cy - r:cy + r, cx - r:cx + r], alfa]), 'ui/furo.webp', 144, 85)

# grão de giz (máscara dos textos): branco, alfa de ~.7 a 1 em 4 degraus
sorte = np.random.default_rng(7)
n = cv2.GaussianBlur(np.pad(sorte.random((64, 64)).astype('float32'), 4, mode='wrap'), (0, 0), .5)[4:-4, 4:-4]
degrau = np.digitize(n, np.quantile(n, [.08, .2, .4]))
g = np.dstack([np.full((64, 64, 3), 255), np.array([175, 205, 232, 255])[degrau]]).astype('uint8')
Image.fromarray(g).resize((128, 128), Image.NEAREST).save(ARTE / 'ui/grao-giz.webp', lossless=True, method=6)
print(f'ui/grao-giz.webp: {(ARTE / "ui/grao-giz.webp").stat().st_size / 1024:.1f} KB')

# fundo: o chão vazio inteiro; de ~1285/1500 para baixo, as pedras da 01b (emenda esfumada no rejunte), sem letra, saco nem monte
grao = vazio[1700:2050, 300:1100]
grao = np.tile(grao - cv2.GaussianBlur(grao, (0, 0), 6), (2, 2, 1))


def apagar(x, y, w, h):
    """Refaz o miolo de uma pedra: a cor vem de um plano ajustado à pedra em volta, o detalhe vem do chão vazio."""
    m = 40
    a = cheio[y - m:y + h + m, x - m:x + w + m]
    H, W = a.shape[:2]
    tapa = np.zeros((H, W), 'uint8')
    cv2.rectangle(tapa, (m + 30, m), (W - m - 30, H - m), 1, -1)
    cv2.rectangle(tapa, (m, m + 30), (W - m, H - m - 30), 1, -1)
    for px, py in ((m + 30, m + 30), (W - m - 30, m + 30), (m + 30, H - m - 30), (W - m - 30, H - m - 30)):
        cv2.circle(tapa, (px, py), 30, 1, -1)
    luz = a.mean(2)
    ys, xs = np.nonzero((tapa == 0) & (luz > 45) & (luz < 115))
    base = np.stack([np.ones(len(ys)), xs, ys], 1)
    coef = np.linalg.lstsq(base, a[ys, xs], rcond=None)[0]
    yy, xx = np.mgrid[:H, :W]
    novo = np.dstack([np.ones((H, W)), xx, yy]) @ coef + 1.6 * grao[:H, :W]
    p = cv2.GaussianBlur(tapa.astype('float32'), (0, 0), 6)[..., None]
    a[:] = a * (1 - p) + novo * p


apagar(178, 2362, 470, 262)  # DESCARTAR e o saco
apagar(842, 2352, 545, 272)  # BARALHO, o número e o monte
emenda = np.clip((np.arange(vazio.shape[0]) - 2292) / 34, 0, 1)[:, None, None]
salvar(vazio * (1 - emenda) + cheio * emenda, 'mesa/rua-celular.webp', 1080)
