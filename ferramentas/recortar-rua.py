"""Recorta o chão de rua (referencias-design/campo-ideias) para a partida no celular em pé: o fundo (chão vazio + as 2 pedras de baixo,
sem letra nem desenho), a cova, a moeda, o saco e o monte;
o fundo e as peças soltas da partida no computador,
e a barraca dos eventos (fundo vazio, ✓, moedas, carta dourada e seta).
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

# fundo: o chão vazio inteiro; de ~1285/1500 para baixo, as pedras da 01b (emenda esfumada no rejunte), sem letra, saco nem monte
def textura(a):
    return np.tile(a - cv2.GaussianBlur(a, (0, 0), 6), (2, 2, 1))


grao = textura(vazio[1700:2050, 300:1100])


def apagar(img, grao, x, y, w, h):
    """Refaz o miolo de uma pedra: a cor vem de um plano ajustado à pedra em volta, o detalhe vem do chão vazio."""
    m = 40
    a = img[y - m:y + h + m, x - m:x + w + m]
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


apagar(cheio, grao, 178, 2362, 470, 262)  # DESCARTAR e o saco
apagar(cheio, grao, 842, 2352, 545, 272)  # BARALHO, o número e o monte
emenda = np.clip((np.arange(vazio.shape[0]) - 2292) / 34, 0, 1)[:, None, None]
salvar(vazio * (1 - emenda) + cheio * emenda, 'mesa/rua-celular.webp', 1080)

# ---- partida no computador: a 01e (chão vazio) com o caixote no canto certo, o de cima à direita, como na 01d. Coordenadas em 2576 x 1449 ----
def ler_pc(nome):
    return cv2.resize(ler(nome), (2576, 1449), interpolation=cv2.INTER_AREA)


pc, pcv = ler_pc('01d-rua-computador-novo.jpeg'), ler_pc('01e-rua-computador-vazia-novo.jpeg')


def colar(base, origem, pontos):
    """Cola o polígono da origem sobre a base, emenda esfumada, com a cor acertada pela vizinhança (mediana da diferença na beirada)."""
    m = np.zeros(base.shape[:2], 'uint8')
    cv2.fillPoly(m, [np.array(pontos, 'int32')], 1)
    beira = (cv2.dilate(m, np.ones((25, 25), 'uint8')) > 0) & (m == 0)
    luz = np.median(base[beira] - origem[beira], 0)
    alfa = cv2.GaussianBlur(m.astype('float32'), (0, 0), 3)[..., None]
    base[:] = base * (1 - alfa) + (origem + luz) * alfa
    print('colado, ajuste de cor', luz.round(1))


chao = pc.copy()
apagar(chao, textura(pcv[1100:1450, 900:1700]), 160, 1112, 370, 258)  # DESCARTAR e o saco
fundo_pc = pcv.copy()
colar(fundo_pc, chao, [(-9, 958), (628, 958), (628, 1460), (-9, 1460)])  # pedras de baixo à esquerda, sem o caixote
colar(fundo_pc, pc, [(2258, -9), (2585, -9), (2585, 338), (2525, 330), (2440, 285), (2258, 165)])  # o caixote (a gralha fica de fora)
salvar(fundo_pc, 'mesa/rua-pc.webp', 1920, 92)  # abaixo disso o degradê das pedras vira blocos


def solta(nome, x0, y0, x1, y1, fundo, corte):
    """Peça da 01d, com alfa pela diferença para o chão sem ela: o maior contorno, cheio."""
    a, b = pc[y0:y1, x0:x1], fundo[y0:y1, x0:x1]
    m = (np.abs(a - b).max(2) > corte).astype('uint8')
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    cheio_ = np.zeros_like(m)
    cv2.drawContours(cheio_, [c], -1, 255, -1)
    salvar(np.dstack([a, cv2.GaussianBlur(cheio_, (0, 0), .8)]), f'ui/{nome}.webp', x1 - x0, 90)


solta('gralha-pe', 2304, 290, 2556, 446, pcv, 9)  # com a sombra no chão
solta('saco-pc', 250, 1196, 422, 1366, chao, 16)
solta('monte-pc', 2284, 1108, 2492, 1383, pcv, 16)

# moeda: só o giz da 01d (o claro); o T$ e a pedra ficam transparentes e aparecem na cor do chão
a = pc[294:373, 520:599]
luz = a.mean(2)
alfa = np.clip((luz - 105) / 70, 0, 1)
salvar(np.dstack([np.broadcast_to(np.array([236., 230, 218]), a.shape), alfa * 255]), 'ui/moeda-pc.webp', 79, 92)

# ---- barraca dos eventos: o fundo vazio (ev2) e as peças pequenas da ev1, separadas pela diferença entre as duas (mesma cena, alinhada) ----
pronta, fundo = ler('ev1-barraca-novo.jpeg'), ler('ev2-barraca-novo.jpeg')
salvar(fundo, 'mesa/barraca.webp', 1080, 68)
K = pronta.shape[1] / 845  # as coordenadas abaixo são as da pintura em 845 x 1500


def peca(nome, x0, y0, x1, y1, tira=None, maior=False):
    """Peça com alfa pela diferença ev1 − ev2; a cor é a da ev1 sem o fundo. `tira`: disco a esvaziar (cx, cy, r). `maior`: só o maior traço."""
    x0, y0, x1, y1 = (round(v * K) for v in (x0, y0, x1, y1))
    a, b = pronta[y0:y1, x0:x1], fundo[y0:y1, x0:x1]
    alfa = np.clip((np.abs(a - b).max(2) - 22) / 70, 0, 1)
    if maior:
        _, rot, st, _ = cv2.connectedComponentsWithStats((alfa > .25).astype('uint8'))
        alfa *= cv2.dilate((rot == 1 + st[1:, 4].argmax()).astype('uint8'), np.ones((3, 3), 'uint8'))
    if tira:
        yy, xx = np.mgrid[y0:y1, x0:x1]
        alfa *= np.clip(np.hypot(xx - tira[0] * K, yy - tira[1] * K) - tira[2] * K, 0, 1)
    cor = (a - b * (1 - alfa[..., None])) / np.maximum(alfa, .05)[..., None]
    salvar(np.dstack([np.clip(cor, 0, 255), alfa * 255]), f'ui/{nome}.webp', x1 - x0, 88)


peca('ev-certo', 664, 1008, 740, 1099, maior=True)
peca('ev-carta-ouro', 137, 1020, 220, 1102)
peca('ev-moeda-giz', 140, 1176, 212, 1247, tira=(174, 1209.5, 25))
peca('seta-tinta', 111, 105, 158, 140, maior=True)

# moeda dourada: opaca, recortada pela elipse de tinta
x0, y0, x1, y1 = (round(v * K) for v in (624, 96, 677, 150))
alfa = np.zeros(((y1 - y0) * 4, (x1 - x0) * 4), 'uint8')
cv2.ellipse(alfa, (alfa.shape[1] // 2, alfa.shape[0] // 2), (alfa.shape[1] // 2 - 2, alfa.shape[0] // 2 - 2), 0, 0, 360, 255, -1, cv2.LINE_AA)
alfa = cv2.resize(alfa, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
salvar(np.dstack([pronta[y0:y1, x0:x1], alfa]), 'ui/moeda-ouro.webp', x1 - x0, 88)

# ---- barraca no computador: a ev1 pronta e vazia (2688 x 1512). Fundo vazio, as 2 tábuas sem a letra e as ferramentas da parede (Ourives) ----
pc, pcv = ler('ev1-computador-novo.jpeg'), ler('ev1-computador-vazia-novo.jpeg')
salvar(pcv, 'mesa/barraca-pc.webp', 1920, 92)  # abaixo disso o degradê vira blocos


def tabua(nome, caixa, tinta, letra, brilho=0):
    """Tábua sem letra: onde havia letra, cada linha vai da cor limpa de um lado à do outro. `tinta`: a beirada; `brilho`: folga para o halo."""
    x0, y0, x1, y1 = tinta
    a = pc.copy()
    lx0, ly0, lx1, ly1 = letra
    esq, dir_ = a[ly0:ly1, lx0 - 10:lx0].mean(1, keepdims=True), a[ly0:ly1, lx1:lx1 + 10].mean(1, keepdims=True)
    t = np.linspace(0, 1, lx1 - lx0)[None, :, None]
    veio = a[ly0:ly1, lx0 - 10:lx0] - esq
    a[ly0:ly1, lx0:lx1] = esq * (1 - t) + dir_ * t + cv2.resize(veio, (lx1 - lx0, ly1 - ly0), interpolation=cv2.INTER_LINEAR)
    b = (x0 - brilho, y0 - brilho, x1 + brilho, y1 + brilho)
    a, v = a[b[1]:b[3], b[0]:b[2]], pcv[b[1]:b[3], b[0]:b[2]]
    r, z = 14, 4
    corpo = np.zeros((a.shape[0] * z, a.shape[1] * z), 'uint8')
    p0, p1 = (brilho * z, brilho * z), ((brilho + x1 - x0) * z - 1, (brilho + y1 - y0) * z - 1)
    cv2.rectangle(corpo, (p0[0] + r * z, p0[1]), (p1[0] - r * z, p1[1]), 255, -1)
    cv2.rectangle(corpo, (p0[0], p0[1] + r * z), (p1[0], p1[1] - r * z), 255, -1)
    for cx in (p0[0] + r * z, p1[0] - r * z):
        for cy in (p0[1] + r * z, p1[1] - r * z):
            cv2.circle(corpo, (cx, cy), r * z, 255, -1)
    corpo = cv2.resize(corpo, a.shape[1::-1], interpolation=cv2.INTER_AREA) / 255
    halo = np.clip((np.abs(a - v).max(2) - 6) / 90, 0, 1) if brilho else np.zeros(a.shape[:2])
    if brilho:  # o halo some antes da borda do recorte
        borda = np.minimum.outer(np.minimum(np.arange(a.shape[0]), np.arange(a.shape[0])[::-1]), np.minimum(np.arange(a.shape[1]), np.arange(a.shape[1])[::-1]))
        halo *= np.clip(borda / 6, 0, 1)
    alfa = np.maximum(corpo, halo)
    cor = np.where(corpo[..., None] > 0, a, (a - v * (1 - alfa[..., None])) / np.maximum(alfa, .05)[..., None])
    salvar(np.dstack([np.clip(cor, 0, 255), alfa * 255]), f'ui/{nome}.webp', a.shape[1], 90)


tabua('ev-tabua', (1348, 1307, 1915, 1433), (1348, 1307, 1915, 1433), (1387, 1343, 1876, 1395))
tabua('ev-tabua-acesa', (1951, 1307, 2505, 1431), (1951, 1307, 2505, 1431), (1997, 1343, 2461, 1395), 10)


def ferramenta(nome, x0, y0, x1, y1):
    a, b = pc[y0:y1, x0:x1], pcv[y0:y1, x0:x1]
    m = (np.abs(a - b).max(2) > 22).astype('uint8')
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    salvar(np.dstack([a, cv2.GaussianBlur(m.astype('float32') * 255, (0, 0), .7)]), f'ui/{nome}.webp', x1 - x0, 90)


ferramenta('ev-ferr-e', 398, 700, 525, 878)
ferramenta('ev-ferr-d', 920, 610, 1112, 830)
