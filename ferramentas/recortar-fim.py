"""Fundos da tela de fim (referencias-design/campo-ideias/fm1-*): a cena vazia com o # (e o Pitaco) e o risco de giz colados da imagem pronta,
com máscara suave tirada da diferença entre as duas. A tábua é a mesma do Caminho da Feira (ui/mp-tabua.webp).
Uso: python ferramentas/recortar-fim.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
MESA = RAIZ / 'src/arte/mesa'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta


def ler(nome):
    return np.asarray(Image.open(REF / f'{nome}.jpeg').convert('RGB')).astype('float32')


# regiões em % da imagem [x0, y0, x1, y1]: o # com o Pitaco e o risco da pedra
CEL = ((15, 19, 100, 57.5), (17, 71.2, 83, 72.8))
PC = ((7, 29, 60, 93.5), (57, 54.6, 93, 57))


def mascara(pronta, vazia, regioes, passaro):
    h, w = vazia.shape[:2]
    dif = np.abs(pronta - vazia).max(2)
    total = np.zeros((h, w), 'uint8')
    for x0, y0, x1, y1 in regioes:
        total[round(y0 * h / 100):round(y1 * h / 100), round(x0 * w / 100):round(x1 * w / 100)] = 1
    forte = cv2.morphologyEx(((dif > 34) & (total > 0)).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    n, rotulos, st, _ = cv2.connectedComponentsWithStats(forte)
    forte = np.isin(rotulos, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 600]).astype('uint8')  # fora as beiradas de pedra que mudaram pouco
    cheio = cv2.morphologyEx(forte, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    for x0, y0, x1, y1 in passaro:  # o Pitaco é escuro como a pedra (a diferença perde asas e pés): a caixa dele vai inteira, a borda some no esfumado
        cheio[round(y0 * h / 100):round(y1 * h / 100), round(x0 * w / 100):round(x1 * w / 100)] = 1
    alfa = cv2.dilate(cheio, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))).astype('float32')
    return cv2.GaussianBlur(alfa, (0, 0), 6)[..., None] * cv2.GaussianBlur(total.astype('float32'), (0, 0), 3)[..., None]


for nome, pronta, vazia, regioes, passaro, tam in (
    ('fim-derrota-cel', 'fm1-derrota-novo', 'fm1-derrota-vazia', CEL, [(78.5, 24, 99.5, 40.5)], (1080, 1920)),
    ('fim-vitoria-cel', 'fm1-vitoria-novo', 'fm1-vitoria-vazia', CEL, [(66.5, 22, 100, 40.5)], (1080, 1920)),
    ('fim-derrota-pc', 'fm1-derrota-computador', 'fm1-derrota-computador-vazia-novo', PC, [(41, 35.5, 54.5, 63.5)], (1920, 1080)),
    ('fim-vitoria-pc', 'fm1-vitoria-computador', 'fm1-vitoria-computador-vazia-nov', PC, [(34.5, 32, 57.5, 63.5)], (1920, 1080)),
):
    a, b = ler(pronta), ler(vazia)
    alfa = mascara(a, b, regioes, passaro)
    im = Image.fromarray(np.clip(b * (1 - alfa) + a * alfa, 0, 255).round().astype('uint8')).resize(tam, Image.LANCZOS)
    for q in range(84, 50, -4):  # até caber em ~230 KB
        im.save(MESA / f'{nome}.webp', quality=q, method=6)
        kb = (MESA / f'{nome}.webp').stat().st_size / 1024
        if kb <= 230:
            break
    print(f'{nome}: {im.size} q{q} {kb:.0f} KB')
