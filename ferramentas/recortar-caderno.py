"""Peças da caderneta do Caderno (decisão 31), recortadas das telas aprovadas cd-b-celular-novo e cd-b-computador-novo.
O texto, a gravura e as linhas saem: cada linha de pixels do miolo é refeita entre as duas margens limpas. As linhas pautadas são do CSS.
Uso: python ferramentas/recortar-caderno.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
DE, PARA = RAIZ / 'referencias-design/telas-fora-da-partida', RAIZ / 'src/arte/ui'


def abrir(n):
    return np.asarray(Image.open(DE / f'{n}.jpeg').convert('RGB')).astype(np.float32)


def limpa(a, y0, y1, e, d, n=201, passa=70):
    """Refaz as linhas y0..y1 entre as faixas limpas e=(x, x) e d=(x, x), sem degrau nas emendas."""
    n = min(n, 2 * ((y1 - y0) // 2) - 1); k = np.hanning(n + 2)[1:-1]; k /= k.sum()
    def suave(f):
        v = np.median(a[y0:y1, f[0]:f[1]], 1)
        return np.stack([np.convolve(np.pad(v[:, c], n // 2, 'reflect'), k, 'valid') for c in range(3)], 1)
    x0, x1 = e[0], d[1]; w = x1 - x0
    t = np.linspace(0, 1, w)[None, :, None]
    novo = suave(e)[:, None] * (1 - t) + suave(d)[:, None] * t
    fx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / passa, 0, 1)
    fy = np.clip(np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1]) / 8, 0, 1)
    f = (fy[:, None] * fx[None])[..., None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - f) + novo * f


def costura(a, y0, y1, x0, x1, de, passa=24):
    """Copia a faixa que começa em `de` para x0..x1, com as pontas misturadas."""
    w = x1 - x0; f = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / passa, 0, 1)[None, :, None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - f) + a[y0:y1, de:de + w].copy() * f


def salvar(a, pol, nome, larg):
    """Recorta pelo polígono (nas medidas da tela) e grava com `larg` px de largura."""
    xs, ys = [p[0] for p in pol], [p[1] for p in pol]
    cx = (min(xs), min(ys), max(xs), max(ys))
    m = Image.new('L', (a.shape[1], a.shape[0]))
    ImageDraw.Draw(m).polygon(pol, fill=255)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
    im.putalpha(m.filter(ImageFilter.GaussianBlur(1.2)))
    im = im.crop(cx)
    im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(PARA / f'{nome}.webp', quality=88, method=6)
    print(nome, im.size)


def aba(a, x0, y0, x1, y1, r, nome, sobe, cor=None):
    """Aba no tamanho da tela, para o CSS usar em 9 fatias. `sobe` são as linhas a mais em cima de y0:
    na fechada elas ficam escondidas atrás das folhas; na aberta (`cor` é o papel da página) apagam a beirada da página, sem o contorno dos lados."""
    m = Image.new('L', ((x1 - x0) * 4, (y1 - y0) * 4))
    ImageDraw.Draw(m).rounded_rectangle((0, -4 * r, m.width - 1, m.height - 1), 4 * r, fill=255)
    al = np.asarray(m.resize((x1 - x0, y1 - y0), Image.LANCZOS)).astype(np.float32)
    im = a[y0:y1, x0:x1].copy()
    if cor is None:
        cima, alc = np.repeat(im[2:3], sobe, 0), np.repeat(al[:1], sobe, 0)
    else:
        claro = im.mean(2) > 170
        for x in range(im.shape[1]): # coluna por coluna: o desenho escurece nas laterais, e a emenda com a página aparecia
            if claro[:, x].any(): im[claro[:, x], x] += cor - np.median(im[claro[:, x], x], 0)
        cima = np.repeat(im[6:7], sobe, 0)
        alc = np.repeat(np.linspace(0, 255, sobe)[:, None], x1 - x0, 1); alc[:, :6] = alc[:, -6:] = 0
    im = Image.fromarray(np.concatenate([cima, im]).clip(0, 255).astype(np.uint8)).convert('RGBA')
    im.putalpha(Image.fromarray(np.concatenate([alc, al]).astype(np.uint8)))
    im.save(PARA / f'{nome}.webp', quality=92, method=6)
    print(nome, im.size)


def tinta(a, cx, nome, larg, oco=0, claro=200, escuro=60):
    """Traço de tinta ou lápis: o escuro vira opaco. `oco` apaga o miolo (a letra é do código)."""
    r = a[cx[1]:cx[3], cx[0]:cx[2]]
    al = np.clip((claro - r.mean(2)) / (claro - escuro), 0, 1)
    if oco: al[oco:-oco, oco:-oco] = 0
    im = np.zeros((*al.shape, 4), np.uint8); im[..., :3] = (38, 34, 38); im[..., 3] = al * 255
    im = Image.fromarray(im); im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(PARA / f'{nome}.webp', quality=90, method=6)
    print(nome, im.size)


c = abrir('cd-b-celular-novo')
tinta(c, (194, 625, 344, 776), 'cad-carimbo', 120, oco=24)
tinta(c, (1172, 625, 1319, 774), 'cad-lapis', 120, oco=16, claro=225, escuro=120)
tinta(c, (375, 1816, 992, 1846), 'cad-traco', 420, claro=130, escuro=60)
# abas antes do miolo
limpa(c, 2500, 2606, (165, 205), (392, 430), passa=30); on = c.copy()

limpa(c, 2526, 2602, (468, 498), (706, 740), passa=26); aba(c, 457, 2519, 751, 2610, 27, 'cad-aba-cel', 20)
# prendedores de cima da capa: a costura vizinha no lugar
costura(c, 372, 470, 185, 305, 370); costura(c, 372, 470, 1195, 1320, 1025)
# a beirada de baixo onde estava a aba aberta
costura(c, 2470, 2524, 140, 470, 470)
limpa(c, 540, 2478, (108, 178), (1330, 1392))
aba(on, 152, 2487, 446, 2617, 32, 'cad-aba-cel-on', 14, np.median(c[2462:2480, 300:1200].reshape(-1, 3), 0))
salvar(c, [(100, 372), (1416, 372), (1441, 402), (1440, 2456), (1428, 2496), (1406, 2512), (1372, 2516), (156, 2516), (124, 2496), (102, 2456), (100, 508), (92, 506)], 'cad-cel', 900)
# fita: a ponta serrilhada da folha A, girada, com o meio liso esticado e a ponta espelhada
g = abrir('cd-a-celular-novo')
(ax, ay), (bx, by) = (291, 1065), (494, 871)
d = np.hypot(bx - ax, by - ay); co, se = (bx - ax) / d, (by - ay) / d
X, Y = np.meshgrid(np.arange(-6, 40), np.arange(74) - 38)
m = g[np.round(ay + X * se + Y * co).astype(int), np.round(ax + X * co - Y * se).astype(int)]
f = np.concatenate([m, np.repeat(np.median(m[:, 32:44], 1)[:, None], 110, 1), m[:, ::-1]], 1)
M = Image.new('L', (f.shape[1] * 4, f.shape[0] * 4)); W = M.width
ponta = [(8, 2), (16, 9), (10, 17), (16, 23), (9, 32), (16, 40), (10, 49), (16, 58), (7, 73)]
ImageDraw.Draw(M).polygon([(x * 4, y * 4) for x, y in ponta] + [(W - x * 4, y * 4) for x, y in ponta[::-1]], fill=225)
fita = Image.fromarray(f.astype(np.uint8)).convert('RGBA'); fita.putalpha(M.resize(fita.size, Image.LANCZOS))
fita.save(PARA / 'cad-fita.webp', quality=90, method=6)

p = abrir('cd-b-computador-novo')
limpa(p, 1384, 1462, (480, 580), (770, 880), passa=60); on = p.copy()
limpa(p, 1400, 1456, (926, 1015), (1225, 1322), passa=60); aba(p, 909, 1395, 1335, 1466, 22, 'cad-aba-pc', 20)
costura(p, 358, 440, 470, 555, 620); costura(p, 358, 440, 2130, 2225, 2000)
costura(p, 1360, 1402, 450, 912, 912)
limpa(p, 460, 1364, (410, 470), (2215, 2268))
aba(on, 462, 1374, 892, 1471, 26, 'cad-aba-pc-on', 14, np.median(p[1350:1366, 700:1900].reshape(-1, 3), 0))
salvar(p, [(402, 358), (2283, 358), (2305, 388), (2307, 1336), (2296, 1374), (2262, 1390), (462, 1390), (426, 1376), (403, 1338), (404, 442), (398, 440)], 'cad-pc', 1600)
