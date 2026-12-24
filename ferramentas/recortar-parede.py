"""Telas fora da partida na parede do menu (VEL-140): parede sem barbante, barbante, capas dos baralhos, cadeado, folha, folheto e gravuras da Abertura.
Lê referencias-design/telas-fora-da-partida/ e grava em src/arte/. Uso: python ferramentas/recortar-parede.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design/telas-fora-da-partida', RAIZ / 'src/arte'
K = 2688 / 2576  # as medidas abaixo foram lidas na imagem reduzida
TINTA, CREME = (23, 19, 31), (240, 224, 190)
q = lambda *v: [round(x * K) for x in v]


def abrir(n):
    return np.asarray(Image.open(next(REF.glob(n + '.*'))).convert('RGB')).astype(float)


def salvar(a, nome, lado=None, qual=82, alfa=100):
    im = a if isinstance(a, Image.Image) else Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    if lado and max(im.size) > lado:
        f = lado / max(im.size)
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    im.save(SAI / f'{nome}.webp', quality=qual, method=6, alpha_quality=alfa)
    print(nome, im.size, (SAI / f'{nome}.webp').stat().st_size // 1024, 'KB')


def limpar(a, x0, y0, x1, y1, grao=3, m=14, em_pe=0):
    """Papel liso no lugar do que estava impresso: mistura das 4 beiradas do retângulo, com o grão do papel. em_pe: mistura só de cima para baixo, alisada nesta medida."""
    x0, y0, x1, y1 = q(x0, y0, x1, y1)
    s = lambda v: nd.gaussian_filter1d(v, em_pe or 30, axis=0, mode='nearest')
    e, d = s(np.median(a[y0:y1, x0 - m:x0], 1)), s(np.median(a[y0:y1, x1:x1 + m], 1))
    c, b = s(np.median(a[y0 - m:y0, x0:x1], 0)), s(np.median(a[y1:y1 + m, x0:x1], 0))
    h, w = y1 - y0, x1 - x0
    u, v = np.linspace(0, 1, w)[None, :, None], np.linspace(0, 1, h)[:, None, None]
    pu, pv = 1 / (np.minimum(u, 1 - u) * w + 1), 1 / (np.minimum(v, 1 - v) * h + 1)
    if em_pe:
        pu = pu * 0
    g = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, (h, w)), 1.5)[..., None] * grao
    a[y0:y1, x0:x1] = ((e[:, None] * (1 - u) + d[:, None] * u) * pu + (c[None] * (1 - v) + b[None] * v) * pv) / (pu + pv) + g


def tinta(p, cor=TINTA, lo=60, hi=200):
    """O desenho escuro sobre o papel vira cor única com transparência."""
    a = np.clip((hi - p.mean(2)) / (hi - lo), 0, 1) * 255
    return Image.fromarray(np.dstack([np.full(p.shape[:2] + (3,), cor), a]).round().astype('uint8'), 'RGBA')


def com_alfa(p, m, suave=.8):
    a = nd.gaussian_filter(m.astype(float), suave) * 255
    return Image.fromarray(np.dstack([np.clip(p, 0, 255), a]).round().astype('uint8'), 'RGBA')


def maior(m):
    rot, n = nd.label(m)
    return rot == 1 + np.argmax(nd.sum_labels(m, rot, range(1, n + 1)))


justo = lambda im: im.crop(im.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox())
corta = lambda a, x0, y0, x1, y1: a[slice(*q(y0, y1)), slice(*q(x0, x1))].copy()


# ---- parede e barbante. As tábuas são verticais: onde passa o barbante, cada coluna emenda o que está em cima com o que está embaixo
def tira_corda(a, y0, y1, so_baixo=0):
    """Medidas da imagem inteira. so_baixo: peso (por coluna) de quanto a tábua vem só de baixo, onde há um objeto em cima."""
    h = y1 - y0
    v = np.linspace(0, 1, h)[:, None, None] * np.ones((1, a.shape[1], 1))
    v = v + (1 - v) * so_baixo
    a[y0:y1] = a[y0 - h:y0][::-1] * (1 - v) + a[y1:y1 + h][::-1] * v


def corda(a, y0, y1, fora=(0, 0)):
    """O barbante é uma curva suave: acha o centro em cada coluna, ajusta e recorta uma faixa em volta."""
    d = (a[y0:y1, :, 0] - a[y0:y1, :, 2]) > 50
    x = np.array([c for c in range(a.shape[1]) if 5 <= d[:, c].sum() <= 22 and not fora[0] <= c < fora[1]])
    y = np.array([np.nonzero(d[:, c])[0].mean() for c in x])
    for _ in range(4):  # joga fora o que não é barbante
        f = np.polyfit(x, y, 4)
        ok = np.abs(np.polyval(f, x) - y) < 6
        x, y = x[ok], y[ok]
    c = np.polyval(f, np.arange(a.shape[1]))
    return np.abs(np.arange(y1 - y0)[:, None] - c[None]) <= 9.5


cel = np.asarray(Image.open(RAIZ / 'referencias-design/logo-e-menu/mn-3-parede-celular-novo.jpeg').convert('RGB')).astype(float)
salvar(justo(com_alfa(cel[800:910], corda(cel, 800, 910))), 'ui/corda-cel', None, 84)
for y in (800, 1555, 2095):
    tira_corda(cel, y, y + 125)
salvar(cel, 'mesa/parede-lisa-cel', 1920, 76)

lisa = np.asarray(Image.open(RAIZ / 'referencias-design/logo-e-menu/mn-3-parede-computador-novo.jpeg').convert('RGB')).astype(float)
h, w = lisa.shape[:2]
xp = q(205)[0]
p, t = lisa[600:760, xp:].copy(), corda(lisa, 600, 760, (0, 760))[:, xp:]
p, t = np.hstack([p, p[:, -470:][:, ::-1]]), np.hstack([t, t[:, -470:][:, ::-1]])
salvar(justo(com_alfa(p, t)), 'ui/corda-pc', None, 84)
# o lampião vai para o poste: a tábua de baixo sobe para o lugar dele, e o canto esquerdo vem da tela aprovada
peso = (np.clip((np.arange(w) - 330) / 60, 0, 1) * np.clip((940 - np.arange(w)) / 160, 0, 1))[None, :, None]
tira_corda(lisa, 600, 790, peso)
ap = abrir('es-a3-computador-botao-preto')
lisa[:600] = lisa[:600] * (1 - peso) + np.pad(lisa[790:], ((0, 80), (0, 0), (0, 0)), 'reflect')[190:790][::-1] * peso
for y0, y1 in ((276, 322), (858, 902)):
    y0, y1, x0, x1 = *q(y0, y1), *q(200, 345)
    v, n = np.linspace(0, 1, y1 - y0)[:, None, None], y1 - y0
    ap[y0:y1, x0:x1] = ap[y0 - n:y0, x0:x1][::-1] * (1 - v) + ap[y1:y1 + n, x0:x1][::-1] * v
xx, yy = np.arange(w)[None], np.arange(h)[:, None]
esq = np.clip((q(322)[0] - xx) / 60, 0, 1) * np.ones((h, 1))
topo = np.clip((q(88)[0] - yy) / 40, 0, 1) * np.clip((900 - xx) / 200, 0, 1)
mm = np.maximum(esq, topo)[..., None]
lisa = lisa * (1 - mm) + ap * mm
E_, D_ = 470, 640  # a parede continua para os lados e para baixo, como a do menu
faixa = lisa[:, w - E_:]
t = np.hstack([faixa, lisa, faixa[:, ::-1]])
salvar(np.vstack([t, t[h - D_:][::-1]]), 'mesa/parede-lisa-pc', 2900, 74)


# ---- capas dos baralhos: sem o título (o nome é letra de verdade, nos 3 idiomas)
def sem_fundo(a):
    """Tira o branco ligado à beira da imagem; o creme de dentro fica."""
    rot, _ = nd.label(a.min(2) > 236)
    beira = np.unique(np.r_[rot[0], rot[-1], rot[:, 0], rot[:, -1]])
    fundo = np.isin(rot, beira[beira > 0])
    return maior(nd.binary_opening(~nd.binary_dilation(fundo, iterations=2), iterations=3))


for nome, faixa_t in (('numerologo', (.108, .12, .885, .24)), ('caos', (.14, .12, .86, .29)), ('fauna', (.14, .12, .86, .27)), ('espaco', (.15, .12, .855, .29))):
    a = abrir(f'capa-{nome}-novo')
    m = sem_fundo(a)
    ys, xs = np.nonzero(m)
    x0, y0, lw, lh = xs.min(), ys.min(), np.ptp(xs), np.ptp(ys)
    limpar(a, *[v / K for v in (x0 + lw * faixa_t[0], y0 + lh * faixa_t[1], x0 + lw * faixa_t[2], y0 + lh * faixa_t[3])], m=5, em_pe=30)
    salvar(justo(com_alfa(a, m)), f'ui/capa-{dict(numerologo="num").get(nome, nome)}', 720)


def poli(a, pts):
    m = Image.new('L', (a.shape[1], a.shape[0]))
    from PIL import ImageDraw
    ImageDraw.Draw(m).polygon([tuple(q(*p)) for p in pts], fill=1)
    return np.asarray(m) > 0


# INICIAL e MONOCROMO saem das telas aprovadas; a ponta do prendedor vira papel
a = abrir('es-a4-celular-botao-preto')
for x0, x1, de in ((480, 545, 549), (900, 958, 838)):
    c = corta(a, de, 499, de + x1 - x0, 537)
    X, Y = q(x0, 499)
    a[Y:Y + c.shape[0], X:X + c.shape[1]] = c
limpar(a, 535, 592, 912, 692, m=5)
salvar(justo(com_alfa(a, poli(a, ((450, 516), (455, 506), (700, 505), (990, 501), (995, 512), (1006, 514), (1014, 524), (1014, 1218), (1008, 1224), (700, 1221), (463, 1223), (454, 1215))))), 'ui/capa-inicial', 720)
a = abrir('es-a3-computador-botao-preto')
G = lambda x, y: ((770 + x / 3) / K, (380 + y / 3) / K)  # medidas lidas numa ampliação de 3x
for x0, x1, de in ((500, 555, 420), (555, 600, 625)):  # metade preta e metade creme
    (ax, ay), (bx, by), (dx, _) = G(x0, 60), G(x1, 160), G(de, 60)
    c = corta(a, dx, ay, dx + (bx - ax), by)
    X, Y = q(ax, ay)
    a[Y:Y + c.shape[0], X:X + c.shape[1]] = c
limpar(a, *G(150, 262), *G(960, 385), grao=2, m=3, em_pe=.6)
salvar(justo(com_alfa(a, poli(a, [G(*p) for p in ((72, 100), (90, 86), (120, 77), (550, 74), (995, 76), (1010, 90), (1012, 112), (1036, 120), (1042, 135), (1044, 1390), (1030, 1402), (550, 1402), (90, 1396), (74, 1380))]))), 'ui/capa-mono', 720)

# ---- barbante com cadeado: o branco some também dentro dos laços
a = abrir('cadeado-novo')
al = np.clip((246 - a.min(2)) / 26, 0, 1)
im = Image.fromarray(np.dstack([np.clip((a - 252 * (1 - al[..., None])) / np.maximum(al[..., None], .1), 0, 255), al * 255]).round().astype('uint8'), 'RGBA')
salvar(im, 'ui/cadeado-barbante', 760, 84)

# ---- folha das opções, risco duplo, seta e botões
a = abrir('es-a4-celular-botao-preto')
salvar(tinta(corta(a, 252, 1890, 1200, 1920)), 'ui/risco-duplo', None, 84)
salvar(justo(tinta(corta(a, 1098, 1955, 1194, 2010))), 'ui/seta-fina', None, 86)
c = corta(a, 172, 1352, 1278, 2512)
b = (nd.gaussian_filter(c, (2, 2, 0)).mean(2) > 150)
m = nd.binary_fill_holes(maior(b))
m[:, :3], m[:, -3:] = 0, 0
for x0, x1, de in ((248, 312, 318), (1136, 1202, 1066)):  # as pontas dos prendedores
    c0 = corta(a, de, 1350, de + x1 - x0, 1402)
    X, Y = q(x0, 1350)
    a[Y:Y + c0.shape[0], X:X + c0.shape[1]] = c0
limpar(a, 215, 1400, 1235, 2468)
c = corta(a, 172, 1352, 1278, 2512)
m = maior(nd.binary_opening(nd.gaussian_filter(c, (2, 2, 0)).mean(2) > 150, iterations=3))
salvar(justo(com_alfa(c, m)), 'ui/folha-parede', 1000)
a = abrir('es-a3-computador-botao-preto')
c = corta(a, 1008, 1318, 1110, 1402)
al = np.clip((c.mean(2) - 95) / 90, 0, 1) * 255
salvar(justo(Image.fromarray(np.dstack([np.full(c.shape[:2] + (3,), CREME), al]).round().astype('uint8'), 'RGBA')), 'ui/seta-creme', None, 86)
c = corta(a, 520, 85, 666, 229)
yy, xx = np.mgrid[:c.shape[0], :c.shape[1]]
cy, cx = q(157 - 85, 592.5 - 520)
salvar(justo(com_alfa(c, np.hypot(yy - cy, xx - cx) < 70 * K)), 'ui/tampa-voltar', None, 86)

# ---- folheto do meio do menu sem a gravura impressa: ela entra por cima, menor, com os dois botões embaixo (roda depois de recortar-titulo-menu.py)
for nome, x0, x1 in (('fo-feira', 37, 514), ('fo-feira-cel', 45, 632)):
    im = Image.open(SAI / f'ui/{nome}.webp').convert('RGBA')
    a = np.asarray(im.convert('RGB')).astype(float)
    limpar(a, x0 / K, 39 / K, x1 / K, 486 / K, m=6)
    salvar(Image.fromarray(np.dstack([np.clip(a, 0, 255), np.asarray(im)[..., 3]]).round().astype('uint8'), 'RGBA'), f'ui/{nome}')

# a gravura larga do celular, com a moldura, sai da montagem aprovada (1344 px de largura)
im = Image.open(REF / 'me-a3-celular-montagem.png').convert('RGB')
f = im.width / 1191
salvar(im.crop([round(v * f) for v in (300, 751, 892, 1196)]), 'ui/feira-cel', None, 74)

# ---- Abertura: as gravuras viram tinta sobre o papel, e o folheto aberto fica vazio
a = abrir('ab-a-celular-novo')
# opacas sobre branco (a tela usa mix-blend-mode: multiply): com transparência pesavam o triplo
def gravura(im, nome):
    f = Image.new('RGB', im.size, 'white')
    f.paste(im, (0, 0), im)
    salvar(f, nome, 900, 50)


gravura(tinta(corta(a, 247, 622, 1203, 1671), (15, 12, 16), 50, 190), 'ui/gr-1')
for n in (2, 3, 4):
    gravura(justo(tinta(abrir(f'gr-{n}-novo'), (15, 12, 16), 50, 190)), f'ui/gr-{n}')
a = abrir('ab-a-computador-novo')
for r in ((432, 368, 1240, 1262), (1350, 700, 2130, 885), (1390, 1130, 2085, 1280)):
    limpar(a, *r)
for x0, x1, de in ((450, 510, 520), (2070, 2126, 2010)):
    c = corta(a, de, 262, de + x1 - x0, 326)
    X, Y = q(x0, 262)
    a[Y:Y + c.shape[0], X:X + c.shape[1]] = c
c = corta(a, 372, 258, 2212, 1368)
m = maior(nd.binary_opening(nd.gaussian_filter(c, (1, 1, 0)).mean(2) > 128, iterations=4))
m = nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(np.pad(m, 30), iterations=12))[30:-30, 30:-30], iterations=4)
salvar(justo(com_alfa(c, m)), 'ui/livro-aberto', 1700)

# ---- Desafios da Velha (decisão 27): as sete gravuras no mesmo quadrado, com a mão da Apressada que sai da moldura
for ref, nome in (('gelo', 'gelo'), ('reta', 'reta'), ('eclipse', 'eclipse'), ('apressada', 'pressa'), ('ladra', 'ladra'), ('desbotada', 'desbotada'), ('risca', 'risca')):
    gravura(tinta(abrir(f'gv-{ref}-novo')[58:1998, 58:1998], (15, 12, 16), 50, 225), f'ui/gv-{nome}')

# ---- Opções: a bolinha da barra de som é o dourado do interruptor, sem os anéis (o contorno é do CSS)
b = np.asarray(Image.open(SAI / 'ui/troca-on.webp').convert('RGB')).astype(float)[31:105, 153:227]
yy, xx = np.mgrid[:74, :74]
salvar(com_alfa(b, np.hypot(yy - 36.5, xx - 36.5) < 36), 'ui/pino-som', None, 90)
