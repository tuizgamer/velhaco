"""Monta as camadas do baralho Fauna (referencias-design/cartas-fauna/, fora do git) em src/arte/cartas.
Uso: python ferramentas/recortar-fauna.py [G0 G8 ...]   (precisa de Pillow e numpy; sem argumentos, faz tudo)

A carta é uma pilha: cenário (um por lugar), borda fina, bicho com a sombra dele e canto de papel.
O bicho sai numa folha do tamanho da carta em pé (3:4), já no lugar. Na mesa, o CSS mostra a mesma folha sem o pé.
Medidas em % da largura da carta, como o cqw do CSS.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design/cartas-fauna', RAIZ / 'src/arte/cartas'
TINTA = '#17131F'
K = 10  # px por 1% da largura, na montagem
CW, CH = 100 * K, round(400 / 3 * K)
FINAL = 440  # largura do arquivo: a carta chega a 390 px reais
CENARIO_L, CENARIO_Y = 92.4, 5.1  # largura do cenário e distância do alto da carta (iguais no CSS)
z = lambda v: round(v * K)


def nova(nome):
    return Image.open(next(REF.glob(f'{nome}-novo.*'))).convert('RGB')


def bicho(folha, x, y):
    """Tira o magenta e fica só com a figura que passa pelo ponto x, y (0 a 1): as caixas de duas figuras podem se cruzar."""
    im = Image.open(REF / 'estilo-tucano.png').convert('RGB') if folha == 'estilo-tucano' else nova(folha)
    p = np.asarray(im, float)
    m = np.clip((np.minimum(p[..., 0], p[..., 2]) - p[..., 1]) / 235, 0, 1)
    m[m < .12] = 0
    a = 1 - m
    a[a < .1] = 0
    rgb = (p - m[..., None] * (255, 0, 255)) / np.maximum(a, .1)[..., None]
    peca = Image.fromarray((a * 255).astype('uint8')).resize((im.width // 4, im.height // 4)).filter(ImageFilter.MaxFilter(3)).point(lambda v: 255 if v > 60 else 0)
    ponto = round(x * peca.width), round(y * peca.height)
    assert peca.getpixel(ponto) == 255, f'{folha}: nenhum bicho em {x}, {y}'
    ImageDraw.floodfill(peca, ponto, 128)
    peca = peca.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
    a *= np.asarray(peca.resize(im.size), float) / 255
    im = Image.fromarray(np.dstack([rgb * (a[..., None] > 0), a * 255]).clip(0, 255).astype('uint8'), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())


def galho():  # contorno do galho do cenário 02, medido na imagem com 825 px de largura
    topo = [(0, 948), (100, 900), (200, 845), (300, 825), (400, 810), (500, 800), (600, 775), (700, 740), (760, 700), (825, 665)]
    baixo = [(825, 785), (740, 830), (600, 870), (480, 895), (380, 915), (280, 945), (200, 990), (130, 1050), (90, 1100), (0, 1100)]
    e = z(CENARIO_L) / 825
    m = Image.new('L', (CW, CH), 0)
    ImageDraw.Draw(m).polygon([((CW - z(CENARIO_L)) // 2 + x * e, z(CENARIO_Y) + y * e) for x, y in topo + baixo], fill=255)
    return m


def misturar(q, x0, y0, rng, forca=.6):
    """Luz do lugar no bicho, para ele não parecer colado: menos saturado, claro e quente em cima, verde embaixo e nas beiradas."""
    L = Image.new('RGBA', (CW, CH))
    L.paste(q, (x0, y0))
    al = L.getchannel('A')
    p, a = np.asarray(L.convert('RGB').filter(ImageFilter.MedianFilter(3)), float) / 255, np.asarray(al, float) / 255
    g = p.mean(2, keepdims=True)
    p = g + (p - g) * (1 - .22 * forca)
    p = p * (1 - .10 * forca) + np.array((.60, .72, .50)) * .10 * forca
    yy = np.clip((np.arange(CH) - y0) / q.height, 0, 1)[:, None, None]
    p *= 1 - forca + forca * (np.array((1.04, 1.03, .93)) * (1 - yy) + np.array((.74, .86, .66)) * yy)
    beira = 1 - np.asarray(al.filter(ImageFilter.GaussianBlur(K * 1.6)), float) / 255
    p += np.array((.10, .16, .05)) * (beira * a)[..., None] * 1.2 * forca
    mancha = Image.fromarray((rng.random((CH // 5, CW // 5)) * 255).astype('uint8')).resize((CW, CH), Image.BICUBIC)
    p *= 1 + (np.asarray(mancha, float) / 255 - .5)[..., None] * .13 * forca
    return Image.fromarray((np.dstack([p, a]) * 255).clip(0, 255).astype('uint8'), 'RGBA')


def camada(q, larg, cx, px, pe, py, chao, atras=None, vira=False):
    """larg: largura do bicho. O ponto px, py da figura (0 a 1) cai em cx, a pe da base da carta em pé.
    chao: 'galho' (sombra só no galho; o polígono `atras`, em 0 a 1 da figura, passa por trás dele) ou 'terra' (sombra deitada embaixo dos pés)."""
    if vira:
        q = q.transpose(Image.FLIP_LEFT_RIGHT)
    q = q.resize((z(larg), round(z(larg) * q.height / q.width)), Image.LANCZOS)
    x0, y0 = z(cx) - round(q.width * px), CH - z(pe) - round(q.height * py)
    L = misturar(q, x0, y0, np.random.default_rng(3))
    al = L.getchannel('A')
    if chao == 'galho':
        g = galho()
        if atras:
            r = Image.new('L', (CW, CH), 0)
            ImageDraw.Draw(r).polygon([(x0 + a * q.width, y0 + c * q.height) for a, c in atras], fill=255)
            al = ImageChops.subtract(al, ImageChops.multiply(r, g))
            L.putalpha(al)
        s = ImageChops.multiply(ImageChops.offset(al, z(1.2), z(3.2)).filter(ImageFilter.GaussianBlur(K * .9)), g).point(lambda t: int(t * .37))
    else:  # a silhueta deitada, com o pé na linha dos pés
        h = round(q.height * .2)
        s = Image.new('L', (CW, CH), 0)
        s.paste(q.getchannel('A').resize((q.width, h)), (x0 + z(1), y0 + q.height - round(h * .72)))
        s = s.filter(ImageFilter.GaussianBlur(K * .9)).point(lambda t: int(t * .5))
        dentro = Image.new('L', (CW, CH), 0)  # a sombra fica no chão do cenário, sem sujar a borda
        ImageDraw.Draw(dentro).rectangle((z(CENARIO_Y), z(CENARIO_Y), CW - z(CENARIO_Y) - 1, CH - z(CENARIO_Y) - 1), fill=255)
        s = ImageChops.multiply(s, dentro)
    out = Image.new('RGBA', (CW, CH), '#14200F')
    out.putalpha(s)
    out.alpha_composite(L)
    return out


def leque(lado):
    """O leque preto do canto, tirado da carta de referência do usuário (canto de baixo à esquerda) e virado para o de cima."""
    im = Image.open(REF / '34-moldura-forma.png').convert('L').crop((36, 564, 61, 590))
    im = im.resize((im.width * 16, im.height * 16), Image.BICUBIC).filter(ImageFilter.GaussianBlur(5)).point(lambda v: 255 if v < 82 else 0)
    ImageDraw.floodfill(im, (75, im.height - 75), 128)  # só o leque: as linhas da borda passam perto
    im = im.point(lambda v: 255 if v == 128 else 0)
    return im.crop(im.getbbox()).transpose(Image.FLIP_TOP_BOTTOM).resize((lado, lado), Image.LANCZOS)


def moldura(cor, sai):
    """Borda fina da carta de referência do usuário (34-moldura-forma.png), com a faixa de fora 50% mais estreita:
    dois fios paralelos, que fazem a mesma curva para dentro nos cantos, e um leque preto em cada canto.
    Vira border-image: canto de 13% da largura (104 px) e um trecho liso no meio, que estica."""
    e, n = 8 * 4, 216  # desenha 4x maior; 8 px por 1%
    t = n * 4
    v = lambda u: round(u * e)
    fora, fio = 2.6, .8  # largura da faixa de cor e do traço
    c = Image.new('RGBA', (t, t), cor)

    def dentro(borda, raio):  # retângulo com os 4 cantos comidos por um círculo, todos com centro na ponta do leque
        m = Image.new('L', c.size, 0)
        dm = ImageDraw.Draw(m)
        b, o, r = v(borda), v(fora), v(raio)
        dm.rectangle((b, b, t - 1 - b, t - 1 - b), fill=255)
        for x in (o, t - 1 - o):
            for y in (o, t - 1 - o):
                dm.ellipse((x - r, y - r, x + r, y + r), fill=0)
        return m
    for borda, raio, tom in ((fora, 6, TINTA), (fora + fio, 6 + fio, cor), (fora + 2.1, 8.1, TINTA)):
        c.paste(tom, (0, 0), dentro(borda, raio))
    canto = Image.new('L', c.size, 0)
    canto.paste(leque(v(4.6)), (v(fora), v(fora)))
    for vira in (None, Image.FLIP_LEFT_RIGHT, Image.FLIP_TOP_BOTTOM, Image.ROTATE_180):
        c.paste(TINTA, (0, 0), canto.transpose(vira) if vira is not None else canto)
    folha = Image.new('L', c.size, 0)
    ImageDraw.Draw(folha).rounded_rectangle((0, 0, t - 1, t - 1), v(5.5), fill=255)
    c.putalpha(ImageChops.subtract(folha, dentro(fora + 2.1 + fio, 8.1 + fio)))
    c.resize((n, n), Image.LANCZOS).save(SAI / f'moldura-fauna-{sai}.webp', lossless=True)


def dietas():
    """Símbolos em máscara: a folha, b presas, c frutas, d formiga. As presas são desenhadas aqui, como as da carta de referência."""
    s = nova('01-simbolos').convert('L')
    lado = s.height
    for i, sai in ((0, 'a'), (2, 'c'), (3, 'd')):
        guardar_dieta(s.crop((i * lado, 0, (i + 1) * lado, lado)).point(lambda v: min(255, max(0, round((210 - v) * 1.5)))), sai)
    m = Image.new('L', (1000, 1000), 0)
    d = ImageDraw.Draw(m)
    curva = lambda a, b, c: [tuple((1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k] for k in (0, 1)) for t in np.linspace(0, 1, 40)]
    dente = curva((20, 150), (-30, 620), (250, 960)) + curva((250, 960), (270, 600), (225, 250))
    d.polygon(dente, fill=255)
    d.polygon([(1000 - x, y) for x, y in dente], fill=255)
    d.polygon(curva((20, 150), (500, 60), (980, 150)) + curva((980, 300), (500, 210), (20, 300)), fill=255)
    for x in (370, 500, 630):  # os dentes miúdos do meio
        d.polygon([(x - 46, 230), (x + 46, 230), (x + 14, 400), (x - 14, 400)], fill=255)
    guardar_dieta(m, 'b')


def guardar_dieta(m, sai):
    m = m.crop(m.getbbox())
    m.thumbnail((112, 112), Image.LANCZOS)
    f = Image.new('L', (112, 112), 0)
    f.paste(m, ((112 - m.width) // 2, (112 - m.height) // 2))
    Image.merge('RGBA', (*[Image.new('L', f.size, 0)] * 3, f)).save(SAI / f'dieta-{sai}.webp', lossless=True)


CENARIOS = {'galho': '02-fundo-verde-galho', 'clareira': '03-fundo-verde-clareira', 'raizes': '04-fundo-verde-raizes', 'cupinzeiro': '05-fundo-verde-cupinzeiro'}
ATRAS = [(0, .72), (.34, .72), (.34, 1), (0, 1)]
TRIO, G19, G20, G21 = '18-cobra-gaviao-onca', '19-preguica-tamanduai', '20-anta-quati', '21-papaformiga-bandeira'
# folha, ponto na figura | largura, cx, px, pe, py | chão
BICHOS = {
    'G0': ((TRIO, .15, .72), (72, 61, .5, 37, .80, 'galho')),
    'G1': ((G21, .3, .5), (60, 46, .5, 27, .97, 'terra')),
    'G2': ((G19, .2, .6), (78, 57, .5, 37, .66, 'galho')),
    'G3': (('estilo-tucano', .45, .5), (70, 65, .53, 37, .79, 'galho', ATRAS)),
    'G4': ((TRIO, .48, .6), (48, 64, .62, 37, .86, 'galho', [(0, .78), (.36, .78), (.36, 1), (0, 1)])),
    'G5': ((G19, .7, .5), (60, 62, .5, 37, .62, 'galho')),
    'G6': ((G20, .25, .6), (82, 56, .5, 22, .97, 'terra')),
    'G7': ((G20, .75, .62), (67, 64, .5, 23, .97, 'terra')),
    'G8': ((TRIO, .75, .5), (88, 54, .5, 37, .60, 'galho')),
    'G9': ((G21, .7, .5), (92, 52, .5, 24, .97, 'terra')),
}

if __name__ == '__main__':
    pedidos = sys.argv[1:]
    if not pedidos:
        moldura('#3E9B4F', 'G')
        dietas()
        for sai, nome in CENARIOS.items():
            nova(nome).resize((FINAL, round(FINAL * 4 / 3)), Image.LANCZOS).save(SAI / f'fauna-{sai}.webp', quality=80, method=6)
    for sai in pedidos or BICHOS:
        origem, medidas = BICHOS[sai]
        camada(bicho(*origem), *medidas).resize((FINAL, round(FINAL * 4 / 3)), Image.LANCZOS).save(SAI / f'fauna-{sai}.webp', quality=84, alpha_quality=90, method=6)
