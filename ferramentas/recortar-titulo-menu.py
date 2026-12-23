"""Título e menu de folhetos (VEL-135): logo, fundos, folhetos, prendedor e o Pitaco do barbante.
Lê referencias-design/logo-e-menu/*-novo.jpeg e grava em src/arte/. Uso: python ferramentas/recortar-titulo-menu.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design/logo-e-menu', RAIZ / 'src/arte'
K = 2688 / 2576  # as medidas abaixo foram lidas na imagem reduzida
abrir = lambda n: Image.open(REF / f"{n if '-novo' in n else n + '-novo'}.jpeg").convert('RGB')


def salvar(im, nome, lado=None, q=80):
    if lado and max(im.size) > lado:
        f = lado / max(im.size)
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    im.save(SAI / f'{nome}.webp', quality=q, method=6)
    print(nome, im.size, (SAI / f'{nome}.webp').stat().st_size // 1024, 'KB')


# ---- logo: as folhas vêm em magenta
FUNDO = np.array([255, 2, 254.])


def sem_magenta(nome):
    """Cor e transparência da folha; a linha dourada sai à parte, porque meio transparente ela viraria vermelha."""
    p = np.asarray(abrir(nome)).astype(float)
    a = 1 - np.clip(np.minimum(p[..., 0], p[..., 2]) - p[..., 1], 0, 251) / 251
    cor = np.clip((p - (1 - a[..., None]) * FUNDO) / np.maximum(a, .05)[..., None], 0, 255)
    r, g, b = cor[..., 0], cor[..., 1], cor[..., 2]
    rosa = (g > 130) & (r >= g) & (b > g - 12)  # resto de rosa no giz volta para o creme
    cor[rosa] = np.array([247, 241, 227]) * np.clip(g[rosa] / 241, 0, 1)[:, None]
    a = np.clip((a - .45) / .4, 0, 1)
    rot, n = nd.label(a > .5, np.ones((3, 3)))
    area = nd.sum_labels(np.ones_like(rot), rot, range(1, n + 1))
    grandes = [i + 1 for i in range(n) if area[i] > 6000]
    dono = rot[tuple(nd.distance_transform_edt(~np.isin(rot, grandes), return_distances=False, return_indices=True))]
    centro = {i: nd.center_of_mass(rot == i) for i in grandes}
    linha, o = max(grandes, key=lambda i: centro[i][0]), max(grandes, key=lambda i: centro[i][1])
    ouro = np.median(cor[(rot == linha) & (a == 1)], axis=0)
    m = dono == linha
    cor[m], a[m] = ouro, np.clip(((254 - p[..., 2][m]) / (254 - ouro[2]) - .15) / .7, 0, 1)
    return Image.fromarray(np.dstack([cor, a * 255]).round().astype('uint8'), 'RGBA'), dono == o


CX = (250, 356, 2446, 1166)  # caixa comum das três folhas: o O troca sem sair do lugar (titulo.css usa estas medidas)
CO = (2030, 416, 2440, 904)  # caixa do O com o Pitaco
folha, _ = sem_magenta('lg-final')
salvar(folha.crop(CX), 'mesa/logo', 1400, 84)
for nome, saida in (('lg-final-novo-2', 'pitaco-o'), ('lg-titulo-pisca', 'pitaco-o-pisca'), ('lg-titulo-canta', 'pitaco-o-canta')):
    im, o = sem_magenta(nome)
    v = np.asarray(im).copy(); v[..., 3][~o] = 0
    salvar(Image.fromarray(v, 'RGBA').crop(CO), f'mesa/{saida}', 480, 84)
    if saida == 'pitaco-o':
        v = np.asarray(im).copy(); v[..., 3][o] = 0
        salvar(Image.fromarray(v, 'RGBA').crop(CX), 'mesa/logo-sem-o', 1400, 84)

# ---- fundos do Título: o céu (liso) cresce para o logo ficar no meio, e as pedras de baixo saem na mesma medida
for nome, ceu, mais, luz, saida, lado in (('tt-4-computador', .31, .12, .74, 'titulo-pc', 2560), ('tt-4-celular', .48, .1, 1, 'titulo-celular', 1920)):
    im = abrir(nome)
    w, h = im.size
    a, b = round(h * ceu), round(h * (ceu + mais))
    n = Image.new('RGB', (w, h))
    n.paste(im.crop((0, 0, w, a)).resize((w, b), Image.LANCZOS), (0, 0))
    n.paste(im.crop((0, a, w, h - (b - a))), (0, b))
    salvar(n.point(lambda v: round(v * luz)), f'mesa/{saida}', lado, 80)

# ---- paredes. Computador: a faixa da direita se repete dos dois lados e embaixo; as tábuas são verticais e o barbante emenda
im = abrir('mn-3-parede-computador')
w, h = im.size
e, d = 470, 640
faixa = im.crop((w - e, 0, w, h))
t = Image.new('RGB', (w + 2 * e, h + d))
t.paste(faixa, (0, 0))
t.paste(im, (e, 0))
t.paste(faixa.transpose(Image.FLIP_LEFT_RIGHT), (e + w, 0))
t.paste(t.crop((0, h - d, w + 2 * e, h)).transpose(Image.FLIP_TOP_BOTTOM), (0, h))
salvar(t, 'mesa/parede-pc', 2900, 74)
salvar(abrir('mn-3-parede-celular'), 'mesa/parede-celular', 1920, 76)

# ---- folhetos: o papel e as folhas de trás, endireitados; o CSS inclina de novo
ST = {'computador': abrir('mn-3-sem-texto-computador'), 'celular': abrir('mn-3-sem-texto-celular')}
corta = lambda im, cx: im.crop(tuple(round(v * K) for v in cx))


def maior(m):
    rot, n = nd.label(m)
    return rot == 1 + np.argmax(nd.sum_labels(m, rot, range(1, n + 1)))


def recorte(p, m, suave):
    p = p.convert('RGBA')
    p.putalpha(Image.fromarray((nd.gaussian_filter(m.astype(float), suave) * 255).astype('uint8')))
    return p


justo = lambda p: p.crop(p.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox())


def contorno(p):
    m = nd.binary_opening(np.asarray(p).max(2) > 118, iterations=9)  # a corda é fina e some na abertura
    m = maior(nd.binary_closing(np.pad(m, 40), iterations=14))[40:-40, 40:-40]  # junta o papel aos desenhos, que o traço preto separa
    pts = np.argwhere(m)[:, ::-1]
    m = Image.new('1', p.size)
    ImageDraw.Draw(m).polygon([tuple(map(int, pts[i])) for i in ConvexHull(pts).vertices], fill=1)
    return np.asarray(m)


def folheto(tela, cx, giro, saida):
    p = corta(ST[tela], cx).rotate(giro, Image.BICUBIC, expand=True)
    if 'feira' not in saida:  # tira o prendedor impresso (o do CSS vai no lugar): as colunas dele viram a passagem entre as colunas ao lado
        ys, xs = np.nonzero(contorno(p))
        v, c = np.asarray(p).astype(float), (xs.min() + xs.max()) // 2
        a, b, y = c - 42, c + 42, ys.min() + 84
        e, d, k = v[:y, a - 5:a].mean(1), v[:y, b:b + 5].mean(1), np.linspace(0, 1, b - a)[None, :, None]
        v[:y, a:b] = e[:, None] * (1 - k) + d[:, None] * k
        p = Image.fromarray(v.round().astype('uint8'))
    m = contorno(p)
    salvar(justo(recorte(p, nd.binary_dilation(m, iterations=4), 1)), f'ui/{saida}', 760, 82)  # a dilatação traz o contorno a tinta


for nome, cx, giro in (('desafios', (110, 655, 560, 1240), 4.6), ('armazem', (545, 705, 975, 1280), 2.9), ('caderno', (1600, 705, 2035, 1275), -3.3), ('regras', (2020, 660, 2470, 1235), -5.4), ('feira', (995, 560, 1592, 1375), .4)):
    folheto('computador', cx, giro, f'fo-{nome}')
for nome, cx, giro in (('desafios', (283, 1570, 705, 2010), 1.3), ('armazem', (752, 1570, 1172, 2010), -1.4), ('caderno', (283, 2090, 702, 2530), 1.3), ('regras', (752, 2090, 1172, 2530), -1.4), ('feira', (376, 678, 1085, 1475), .3)):
    folheto('celular', cx, giro, f'fo-{nome}-cel')

# ---- a gravura em alta, para a câmera entrar: preto e papel nas cores do jogo
g = np.clip(np.asarray(abrir('mn-3-feira').convert('L').crop((44, 44, 2004, 2004))) / 235, 0, 1)[..., None]
salvar(Image.fromarray((np.array([15, 12, 16]) * (1 - g) + np.array([243, 227, 195]) * g).round().astype('uint8')), 'ui/feira', 1600, 70)

# ---- o Pitaco: o que a tela com ele tem e a sem ele não tem
com, sem = (corta(x, (1840, 225, 2450, 720)) for x in (abrir('mn-3-computador'), ST['computador']))
m = nd.binary_opening(np.abs(np.asarray(com).astype(int) - np.asarray(sem)).max(2) > 26)
m = maior(nd.binary_closing(m, iterations=3))
alto = m.copy()
alto[round(len(m) * .62):] = False
m = nd.binary_fill_holes(m | nd.binary_closing(alto, iterations=45))  # a asa marrom some na madeira; as pernas ficam de fora
salvar(justo(recorte(com, m, .8)), 'mesa/gralha-fio', 640, 84)

# ---- prendedor do ARMAZÉM, contornado à mão (a madeira dele e o barbante têm a mesma cor)
p = corta(ST['computador'], (740, 598, 815, 778))
m = Image.new('L', (p.width * 4, p.height * 4))
ImageDraw.Draw(m).polygon([(round(x / 370 * m.width), round(y / 888 * m.height)) for x, y in ((74, 46), (224, 46), (236, 84), (290, 86), (307, 106), (292, 320), (276, 350), (248, 545), (232, 575), (232, 800), (206, 844), (56, 838), (56, 590), (59, 510), (70, 420))], fill=255)
p = p.convert('RGBA')
p.putalpha(m.resize(p.size, Image.LANCZOS))
salvar(justo(p), 'ui/prendedor', None, 86)

# ---- tampinhas de tela cheia: a tampinha do som sem o desenho, com as setas gravadas no mesmo traço
t = np.asarray(Image.open(SAI / 'ui/tampa-som.webp').convert('RGBA')).copy()
yy, xx = np.mgrid[:256, :256]
face = np.hypot(yy - 128, xx - 128) < 80
som = nd.binary_dilation(face & (t[..., 0] < 150), iterations=4) & face
t[..., :3] = cv2.inpaint(t[..., :3], som.astype('uint8') * 255, 7, cv2.INPAINT_TELEA)
for lado in ('abrir', 'sair'):
    s = Image.open(SAI / f'ui/tinta-tela-{lado}.webp').convert('RGBA').getchannel('A').resize((520, 520), Image.LANCZOS)
    m = np.zeros((1024, 1024), bool)
    m[252:772, 252:772] = np.asarray(s) > 128
    traco = Image.fromarray(((nd.binary_dilation(m, iterations=13) & ~nd.binary_erosion(m, iterations=4)) * 255).astype('uint8')).resize((256, 256), Image.LANCZOS)
    im = Image.fromarray(t)
    im.paste((84, 48, 16, 255), (0, 0), traco)
    salvar(im, f'ui/tampa-tela-{lado}', None, 86)
