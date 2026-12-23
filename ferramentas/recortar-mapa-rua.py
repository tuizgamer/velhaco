"""Recorta o Caminho da Feira (celular em pé) das imagens aprovadas (referencias-design/campo-ideias/mp2-*): o fundo (cena vazia) e as peças
soltas. Imprime o centro e o diâmetro dos 8 pratos e a caixa de cada peça (os números de src/estilo/mapa-rua.css).
Uso: python ferramentas/recortar-mapa-rua.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / 'src/arte'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta


def ler(nome):
    return np.asarray(Image.open(REF / nome).convert('RGB')).copy()


FASE, PARADA, VAZIA = ler('mp2-celular-novo.jpeg'), ler('mp2-parada-novo.jpeg'), ler('mp2-celular-vazia-novo.jpeg')
H, W = VAZIA.shape[:2]
K = 1080 / W
CINZA = cv2.cvtColor(VAZIA, cv2.COLOR_RGB2GRAY)


def salvar(a, nome, q=90):
    im = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
    im.save(ARTE / nome, quality=q, method=6)
    print(f'{nome}: {im.size} {(ARTE / nome).stat().st_size / 1024:.1f} KB')


def circulo(img, cx, cy, r0, r1):
    """Ajusta o centro e o raio pela borda de tinta de fora (o último ponto escuro de cada raio)."""
    cinza = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    pts = []
    for a in np.linspace(0, 2 * np.pi, 180, endpoint=False):
        rs = np.arange(r0, r1)
        x, y = (cx + rs * np.cos(a)).astype(int), (cy + rs * np.sin(a)).astype(int)
        escuro = np.where(cinza[y, x] < 70)[0]
        if len(escuro):
            fim = escuro[0]
            while fim + 1 in escuro:
                fim += 1
            pts.append((cx + (rs[fim] + .5) * np.cos(a), cy + (rs[fim] + .5) * np.sin(a)))
    p = np.array(pts)
    for _ in range(4):  # mínimos quadrados, tirando os pontos que caíram em outra coisa
        A = np.c_[2 * p, np.ones(len(p))]
        s = np.linalg.lstsq(A, (p ** 2).sum(1), rcond=None)[0]
        c, r = s[:2], np.sqrt(s[2] + s[:2] @ s[:2])
        e = np.abs(np.hypot(*(p - c).T) - r)
        p = p[e <= max(1.5, np.percentile(e, 85))]
    return float(c[0]), float(c[1]), float(r)


def disco(forma, cx, cy, r):
    yy, xx = np.mgrid[:forma[0], :forma[1]] + .5
    return np.clip(r - np.hypot(xx - cx, yy - cy) + .5, 0, 1)


def peca(img, alfa, caixa, nome):
    x0, y0, x1, y1 = caixa
    salvar(np.dstack([img[y0:y1, x0:x1], alfa[y0:y1, x0:x1] * 255]), f'ui/{nome}.webp')


def pct(nome, x0, y0, x1, y1):
    print(f'  {nome}: x {x0 / W * 100:.2f} y {y0 / H * 100:.2f} w {(x1 - x0) / W * 100:.2f} h {(y1 - y0) / H * 100:.2f} | centro {(x0 + x1) / 2 / W * 100:.2f} {(y0 + y1) / 2 / H * 100:.2f}')


salvar(VAZIA, 'mesa/mapa-rua-cel.webp', 82)

# os 8 pratos da cena vazia
PRATOS = [circulo(VAZIA, x, y, 66, 96) for x, y in [(446, 577), (985, 689), (573, 928), (542, 1132), (877, 1161), (999, 1323), (615, 1534), (1023, 1675)]]
for i, (cx, cy, r) in enumerate(PRATOS, 1):
    print(f'prato {i}: x {cx / W * 100:.2f} y {cy / H * 100:.2f} d {2 * r / W * 100:.2f}')
D = 2 * np.mean([p[2] for p in PRATOS])
print(f'diâmetro médio {D / W * 100:.2f}% da largura')

# carimbo azul (fase vencida): só a tinta azul do prato 1, sem o número cinza nem o papel
cx, cy, r = PRATOS[0]
cr = FASE.astype('float32')
azul = np.clip((cr[..., 2] - cr[..., 0] + 30) / 75, 0, 1) * disco((H, W), cx, cy, r - 7)
tinta = np.zeros_like(FASE) + np.median(FASE[azul > .95], 0).astype('uint8')
q = round(r)
caixa = (round(cx) - q, round(cy) - q, round(cx) + q, round(cy) + q)
peca(tinta, azul, caixa, 'mp-carimbo')
pct('carimbo', *caixa)

# prato dourado (próxima fase): o disco da imagem pronta, sem o número, e o halo refeito pelo perfil medido em volta dele
cx, cy, r = circulo(FASE, 576, 926, 66, 96)
img = FASE.copy()
letra = ((cv2.cvtColor(FASE, cv2.COLOR_RGB2GRAY) < 175) & (disco((H, W), cx, cy, 55) > 0)).astype('uint8')
img = cv2.inpaint(img, cv2.dilate(letra, np.ones((7, 7), 'uint8')), 6, cv2.INPAINT_TELEA)
yy, xx = np.mgrid[:H, :W] + .5
raio = np.hypot(xx - cx, yy - cy)
dif = (FASE.astype(int) - VAZIA.astype(int))[..., :2].mean(2)  # o halo clareia o vermelho e o verde
R = round(r + 30)
perfil = np.array([np.clip(np.percentile(dif[(raio >= k) & (raio < k + 1)], 60), 0, None) for k in range(int(r), R)])
perfil = np.minimum.accumulate(np.convolve(perfil, np.ones(3) / 3, 'same')) / 70
halo = np.interp(raio, np.arange(int(r), R) + .5, np.clip(perfil, 0, .9), right=0) * np.clip((R - raio) / 8, 0, 1)
d = disco((H, W), cx, cy, r)[..., None]
alfa = d[..., 0] + halo * (1 - d[..., 0])
cor = (img * d + np.array([255, 222, 128]) * halo[..., None] * (1 - d)) / np.maximum(alfa[..., None], 1e-3)
caixa = (round(cx) - R, round(cy) - R, round(cx) + R, round(cy) + R)
peca(cor, alfa, caixa, 'mp-ouro')
pct('ouro', *caixa)

# a gralha pousada no prato 2: contorno à mão, acertado pelo grabCut numa faixa estreita
P = [(120, 222), (135, 200), (160, 190), (163, 160), (190, 135), (240, 118), (272, 98), (283, 125), (285, 143), (320, 152), (380, 180), (420, 207), (470, 215), (540, 200), (575, 212), (598, 238), (582, 250), (598, 264), (590, 286), (592, 298), (545, 305), (520, 318), (480, 322), (432, 345), (402, 368), (388, 395), (405, 405), (432, 425), (434, 442), (408, 432), (388, 428), (382, 452), (365, 432), (350, 462), (336, 434), (318, 447), (323, 420), (345, 405), (355, 390), (362, 372), (366, 350), (336, 346), (320, 372), (338, 388), (342, 404), (322, 396), (305, 404), (296, 420), (283, 400), (266, 416), (263, 396), (238, 408), (243, 386), (268, 376), (296, 368), (306, 340), (260, 322), (215, 300), (180, 266), (170, 236), (138, 234)]
poli = np.zeros((H, W), 'uint8')
cv2.fillPoly(poli, [np.array([(890 + x / 3, 500 + y / 3) for x, y in P], 'int32')], 1)
m = np.where(cv2.dilate(poli, np.ones((5, 5), 'uint8')) > 0, cv2.GC_PR_BGD, cv2.GC_BGD).astype('uint8')
m[poli > 0] = cv2.GC_PR_FGD
m[cv2.erode(poli, np.ones((5, 5), 'uint8')) > 0] = cv2.GC_FGD
cv2.grabCut(FASE, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
alfa = cv2.GaussianBlur(((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype('float32'), (3, 3), .8)
x, y, w, h = cv2.boundingRect((alfa > .02).astype('uint8'))
peca(FASE, alfa, (x, y, x + w, y + h), 'mp-passaro')
pct('passaro', x, y, x + w, y + h)

# a Velha: o prato 8 pronto (cadeira e mesa) com a bolinha do número, sem o "8"
cx, cy, r = PRATOS[7]
bx, by, br = circulo(FASE, 951, 1613, 24, 42)
img = FASE.copy()
letra = ((cv2.cvtColor(FASE, cv2.COLOR_RGB2GRAY) < 120) & (disco((H, W), bx, by, br - 10) > 0)).astype('uint8')
img = cv2.inpaint(img, cv2.dilate(letra, np.ones((5, 5), 'uint8')), 4, cv2.INPAINT_TELEA)
alfa = np.maximum(disco((H, W), cx, cy, r), disco((H, W), bx, by, br))
caixa = (int(min(cx - r, bx - br)), int(min(cy - r, by - br)), int(np.ceil(max(cx + r, bx + br))), int(np.ceil(max(cy + r, by + br))))
peca(img, alfa, caixa, 'mp-velha')
pct('velha', *caixa)
pct('bolinha', bx - br, by - br, bx + br, by + br)

# medalhões das paradas: os dois da imagem e um vazio (para o Banco e o Tesouro)
for nome, (mx, my) in (('mascate', (411, 1933)), ('evento', (1102, 1938))):
    cx, cy, r = circulo(PARADA, mx, my, 100, 135)
    caixa = (round(cx - r) - 1, round(cy - r) - 1, round(cx + r) + 1, round(cy + r) + 1)
    peca(PARADA, disco((H, W), cx, cy, r), caixa, f'mp-med-{nome}')
    pct(f'medalhão {nome}', *caixa)
    if nome == 'evento':
        dentro = disco((H, W), cx, cy, r - 24)[..., None]
        papel = np.median(PARADA[(np.abs(np.hypot(xx - cx, yy - cy) - (r - 28)) < 3)], 0)
        peca(PARADA * (1 - dentro) + papel * dentro, disco((H, W), cx, cy, r), caixa, 'mp-med')

# o contorno de giz da pedra escolhida: só a coroa do retângulo, sem o texto de dentro (9 partes no CSS)
x0, y0, x1, y1 = 96, 1992, 724, 2362
a, b = FASE[y0:y1, x0:x1].astype('float32'), VAZIA[y0:y1, x0:x1].astype('float32')
alfa = np.clip(((a - b).mean(2) - 18) / 110, 0, 1)
alfa[36:-36, 36:-36] = 0
x, y, w, h = cv2.boundingRect((alfa > .25).astype('uint8'))
salvar(np.dstack([np.zeros_like(a) + [226, 222, 210], alfa * 255])[y:y + h, x:x + w], 'ui/mp-giz.webp')
pct('giz', x0 + x, y0 + y, x0 + x + w, y0 + y + h)

# a tábua sem letra, com o brilho: a letra sai linha a linha (o veio é deitado)
T = [(346, 2460), (355, 2455), (1155, 2454), (1168, 2465), (1165, 2500), (1160, 2510), (1168, 2525), (1165, 2605), (1155, 2617), (360, 2617), (348, 2605), (350, 2560), (346, 2530)]
m = np.zeros((H, W), 'uint8')
cv2.fillPoly(m, [np.array(T, 'int32')], 255, cv2.LINE_AA)
luz = cv2.cvtColor(FASE, cv2.COLOR_RGB2GRAY).astype(int)
letra = np.zeros((H, W), 'uint8')
letra[2490:2585, 410:1110] = (luz[2490:2585, 410:1110] > 135)
letra = cv2.dilate(letra, np.ones((11, 11), 'uint8'))
img = FASE.astype('float32')
for y in range(2480, 2595):
    ruim = letra[y, 380:1135] > 0
    xs = np.arange(755)
    for c in range(3):
        img[y, 380:1135, c] = np.interp(xs, xs[~ruim], img[y, 380:1135, c][~ruim])
brilho = cv2.GaussianBlur(m.astype('float32') / 255, (0, 0), 16) * .55
al = m.astype('float32') / 255
alfa = al + brilho * (1 - al)
cor = (img * al[..., None] + np.array([214, 140, 40]) * (brilho * (1 - al))[..., None]) / np.maximum(alfa[..., None], 1e-3)
caixa = (312, 2420, 1202, 2650)
peca(cor, alfa, caixa, 'mp-tabua')
pct('tabua com brilho', *caixa)
pct('tabua', 346, 2454, 1168, 2617)

# o computador (mp2-computador-*, 2688 x 1512): o fundo e a Velha do prato grande; o carimbo; tábua, gralha e prato dourado são os do celular
PC, PCV = ler('mp2-computador-novo.jpeg'), ler('mp2-computador-vazia.jpeg')
H, W = PCV.shape[:2]
K = 1920 / W
salvar(PCV, 'mesa/mapa-rua-pc.webp', 82)
# os pratos na ordem da RUA (os números pintados na imagem estão fora de ordem); o 8º é o grande
RUA = [(478, 505), (903, 484), (1306, 531), (952, 708), (919, 948), (1419, 768), (1857, 606), (2183, 903)]
PRATOS = [circulo(PCV, x, y, 125, 170) if i == 7 else circulo(PCV, x, y, 60, 100) for i, (x, y) in enumerate(RUA)]
for i, (cx, cy, r) in enumerate(PRATOS, 1):
    print(f'prato pc {i}: x {cx / W * 100:.2f} y {cy / H * 100:.2f} d {2 * r / W * 100:.2f}')
cx, cy, r = PRATOS[7]
caixa = (int(cx - r), int(cy - r), int(np.ceil(cx + r)), int(np.ceil(cy + r)))
peca(PC, disco((H, W), cx, cy, r), caixa, 'mp-velha-pc')
pct('velha pc', *caixa)
# o carimbo desta pintura tem o anel mais forte que o do celular: a mesma receita, no prato 1
cx, cy, r = PRATOS[0]
cr = PC.astype('float32')
azul = np.clip((cr[..., 2] - cr[..., 0] + 30) / 75, 0, 1) * disco((H, W), cx, cy, r - 7)
tinta = np.zeros_like(PC) + np.median(PC[azul > .95], 0).astype('uint8')
q = round(r)
peca(tinta, azul, (round(cx) - q, round(cy) - q, round(cx) + q, round(cy) + q), 'mp-carimbo-pc')
# o lampião vermelho da fase com opção difícil: o da folha de marcas aprovada (v2_mapa_marcas.jpg), sem o galho nem o arame, e em pé
M = np.asarray(Image.open(REF.parent / 'v2_mapa_marcas.jpg').convert('RGB'))[756:, 672:1344].astype('float32')
verde = M[..., 1] - np.maximum(M[..., 0], M[..., 2])
solto = np.zeros(M.shape[:2], 'uint8')
cv2.fillPoly(solto, [np.array([(296, 285), (322, 278), (318, 205), (415, 205), (418, 238), (470, 232), (580, 420), (580, 580), (380, 580), (296, 420)], 'int32')], 1)
alfa = np.clip((40 - verde) / 50, 0, 1) * solto
cor = M.copy()
cor[..., 1] = np.minimum(cor[..., 1], np.maximum(cor[..., 0], cor[..., 2]))  # tira o verde das beiradas
im = Image.fromarray(np.dstack([cor, alfa * 255]).round().astype('uint8'), 'RGBA').rotate(-20, Image.BICUBIC, expand=True)
im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
im = im.resize((round(im.width * 128 / im.height), 128), Image.LANCZOS)
im.save(ARTE / 'ui/mp-lampiao.webp', quality=90, method=6)
print('ui/mp-lampiao.webp', im.size)
