# Selo de cera das Velhas vencidas (Desafios): o selo liso ganha, em baixo-relevo, o símbolo de cada uma entre dois ramos de louro.
# Rodar da raiz: python ferramentas/gravar-selos.py
from math import cos, pi, sin
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

UI = Path('src/arte/ui')
Z = 1.22                    # tamanho do símbolo
K = 8                       # desenha 8x maior e reduz: bordas lisas
CX, CY, T = 124, 121, 256   # centro da parte lisa do selo e lado do desenho


def pt(x, y):  # x, y em unidades do selo, a partir do centro
    return int(round((CX + x) * K)), int(round((CY + y) * K))


def risco(m, a, b, e=6):
    cv2.line(m, pt(*a), pt(*b), 255, int(e * K), cv2.LINE_AA)


def polar(r, g):
    return r * cos(g * pi / 180), r * sin(g * pi / 180)


def aro(m, r, e=5, c=(0, 0), de=0, ate=360):
    cv2.ellipse(m, pt(*c), (int(r * K), int(r * K)), 0, de, ate, 255, int(e * K), cv2.LINE_AA)


def cheio(m, pontos, v=255):
    cv2.fillPoly(m, [np.array([pt(*p) for p in pontos])], v, cv2.LINE_AA)


def gelo(m):
    for g in range(0, 360, 60):
        fim = polar(36, g + 30)
        risco(m, (0, 0), fim)
        for lado in (-42, 42):
            meio, dx = polar(21, g + 30), polar(12, g + 30 + lado)
            risco(m, meio, (meio[0] + dx[0], meio[1] + dx[1]), 5)


def reta(m):  # esquadro
    cheio(m, [(-34, 28), (34, 28), (-34, -36)])
    cheio(m, [(-22, 16), (6, 16), (-22, -10)], 0)
    for x in (-18, -6, 6, 18):
        cv2.line(m, pt(x, 29), pt(x, 23), 0, 3 * K, cv2.LINE_AA)


def eclipse(m):  # a lua tapando o sol
    cv2.circle(m, pt(0, 0), 25 * K, 255, -1, cv2.LINE_AA)
    cv2.circle(m, pt(8, -6), 20 * K, 0, -1, cv2.LINE_AA)
    for g in range(0, 360, 45):
        risco(m, polar(31, g), polar(39, g), 5)


def pressa(m):  # relógio
    aro(m, 31, 6)
    risco(m, (0, 0), (0, -20)); risco(m, (0, 0), (14, 8))
    risco(m, (-5, -40), (5, -40), 7)


def ladra(m):  # chave
    aro(m, 13, 7, (0, -21))
    risco(m, (0, -8), (0, 36), 7)
    risco(m, (0, 34), (15, 34)); risco(m, (0, 21), (11, 21))


def desbotada(m):  # gota de tinta que a água levou
    cv2.circle(m, pt(0, 10), 22 * K, 255, -1, cv2.LINE_AA)
    cheio(m, [(-20.5, 2), (20.5, 2), (0, -38)])
    aro(m, 13, 5, (0, 10), 60, 150)
    n = np.zeros_like(m); aro(n, 13, 5, (0, 10), 100, 185); m[n > 0] = 0


def risca(m):  # o jogo da velha
    for v in (-12, 12):
        risco(m, (v, -34), (v, 34)); risco(m, (-34, v), (34, v))


def louro(m):
    for s in (-1, 1):
        for g in range(8, 72, 14):
            x, y = polar(63, 90 - g)
            a = 90 - g - 62
            cv2.ellipse(m, pt(s * x, y), (int(7.6 * K), int(3.4 * K)), a if s > 0 else 180 - a, 0, 360, 255, -1, cv2.LINE_AA)


base = Image.open(UI / 'selo-cera.webp').convert('RGBA')
fundo = np.zeros((T, T, 4), 'uint8')
b = np.asarray(base)
fundo[:b.shape[0], :b.shape[1]] = b
rgb0, alfa = fundo[..., :3].astype(float), fundo[..., 3]
for nome, f in dict(gelo=gelo, reta=reta, eclipse=eclipse, pressa=pressa, ladra=ladra, desbotada=desbotada, risca=risca).items():
    m = np.zeros((T * K, T * K), 'uint8')
    f(m)
    m = cv2.warpAffine(m, np.float32([[Z, 0, CX * K * (1 - Z)], [0, Z, CY * K * (1 - Z) - 5 * K]]), m.shape)  # o símbolo cresce e sobe um pouco
    louro(m)
    m = cv2.resize(m, (T, T), interpolation=cv2.INTER_AREA).astype(float) / 255
    borrado = cv2.GaussianBlur(m, (0, 0), 1.1)
    anda = lambda d: np.roll(borrado, (d, d), (0, 1))
    sombra = np.clip(m - anda(3), 0, 1)              # parede de cima e da esquerda, no escuro (a luz do selo vem do alto)
    luz = np.clip(anda(2) - m, 0, 1)                 # beirada de baixo e da direita, acesa
    rgb = rgb0 * (1 - .40 * m)[..., None]
    rgb = rgb * (1 - .62 * sombra)[..., None]
    rgb = rgb + (np.array([255, 190, 170]) - rgb) * (.62 * luz)[..., None]
    out = np.dstack([np.clip(rgb, 0, 255).astype('uint8'), alfa])[:b.shape[0], :b.shape[1]]
    Image.fromarray(out).save(UI / f'selo-{nome}.webp', quality=88, method=6)
    print(nome, (UI / f'selo-{nome}.webp').stat().st_size // 1024, 'KB')
