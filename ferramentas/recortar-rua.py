"""Recorta o chão de rua (referencias-design/campo-ideias) para a partida no celular em pé: fundo, as 2 pedras de baixo sem letra nem desenho e a cova vazia.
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
    print(f'{nome}: {im.size} {(ARTE / nome).stat().st_size / 1024:.0f} KB')


cheio, vazio = ler('01b-chao-da-rua-novo.jpeg'), ler('01c-chao-vazio-novo.jpeg')
salvar(vazio, 'mesa/rua-celular.webp', 1080)

# grão da pedra (só o detalhe fino, sem a cor) tirado de um miolo liso do chão vazio
grao = vazio[1700:2050, 300:1100]
grao = grao - cv2.GaussianBlur(grao, (0, 0), 6)


def pedra(nome, origem, contorno, miolo):
    """`contorno`: a beirada de tinta, em pontos do recorte 2x; `miolo`: o retângulo que tem letra, saco ou baralho."""
    x, y = origem
    a = cheio[y:y + 370, x:x + 740]
    h, w = a.shape[:2]
    pts = (np.array(contorno) / 2 * 4).astype('int32')  # 4x para suavizar a borda
    alfa = np.zeros((h * 4, w * 4), 'uint8')
    cv2.fillPoly(alfa, [pts], 255)
    alfa = cv2.GaussianBlur(cv2.resize(alfa, (w, h), interpolation=cv2.INTER_AREA), (0, 0), .8).astype('float32')
    # miolo novo: a cor vem da pedra à volta (sem os traços de tinta), o detalhe vem do chão vazio
    x0, y0, x1, y1 = (v // 2 for v in miolo)
    tapa = np.zeros((h, w), 'float32')
    cv2.rectangle(tapa, (x0 + 30, y0), (x1 - 30, y1), 1, -1)
    cv2.rectangle(tapa, (x0, y0 + 30), (x1, y1 - 30), 1, -1)
    for cx, cy in ((x0 + 30, y0 + 30), (x1 - 30, y0 + 30), (x0 + 30, y1 - 30), (x1 - 30, y1 - 30)):
        cv2.circle(tapa, (cx, cy), 30, 1, -1)
    dentro = cv2.erode((alfa > 250).astype('uint8'), np.ones((19, 19), 'uint8'))
    luz = a.mean(2)
    peso = (dentro * (1 - tapa) * (luz > 45) * (luz < 130)).astype('float32')
    # um plano por canal: não puxa a sombra do saco nem a do baralho
    ys, xs = np.nonzero(peso)
    base = np.stack([np.ones(len(ys)), xs, ys], 1)
    coef = np.linalg.lstsq(base, a[ys, xs], rcond=None)[0]
    yy, xx = np.mgrid[:h, :w]
    novo = np.dstack([np.ones((h, w)), xx, yy]) @ coef + 1.6 * np.tile(grao, (2, 1, 1))[:h, :w]
    p = cv2.GaussianBlur(tapa, (0, 0), 7)[..., None]
    a = a * (1 - p) + novo * p
    ys, xs = np.nonzero(alfa > 4)
    recorte = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    salvar(np.dstack([a, alfa])[recorte], f'ui/{nome}.webp', 440, 82)


pedra('pedra-descartar', (40, 2300), [(80, 200), (105, 125), (160, 88), (400, 76), (800, 74), (1100, 82), (1300, 92), (1355, 125), (1375, 210), (1388, 430), (1372, 615), (1330, 668), (1100, 678), (700, 674), (300, 672), (135, 660), (90, 610), (72, 420)], (250, 135, 1170, 648))
pedra('pedra-baralho', (750, 2300), [(72, 200), (92, 112), (155, 80), (500, 74), (900, 80), (1280, 88), (1340, 128), (1362, 250), (1372, 450), (1384, 600), (1340, 668), (900, 680), (400, 670), (125, 662), (84, 600), (76, 420)], (165, 115, 1305, 648))

# cova vazia (a 3ª da fileira): círculo com a borda esfumada
cx, cy, r = 745, 630, 82
furo = cheio[cy - r:cy + r, cx - r:cx + r]
yy, xx = np.mgrid[-r:r, -r:r] + .5
alfa = np.clip((r - 2 - np.hypot(xx, yy)) / 10, 0, 1) * 255
salvar(np.dstack([furo, alfa]), 'ui/furo.webp', 160, 85)
