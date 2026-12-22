"""Recorta as cartas do baralho Inicial das folhas aprovadas (referencias-design/, fora do git) para src/arte/cartas.
Uso: python ferramentas/recortar-cartas.py   (precisa de Pillow e numpy)

Cada desenho é separado em tinta, papel e cor da Família. O papel vira transparente e a cor é trocada,
então um recorte serve às 4 Famílias. Coordenadas medidas na folha em 2576 px de largura.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design', RAIZ / 'src/arte/cartas'
FAM = {'R': (0xD8, 0x34, 0x3F), 'Y': (0xF2, 0xA7, 0x1B), 'G': (0x3E, 0x9B, 0x4F), 'B': (0x24, 0x77, 0xC9)}
TINTA = np.array((0x17, 0x13, 0x1F), float)
PAPEL = np.array((0xF3, 0xE3, 0xC3), float)


def abrir(nome):
    im = Image.open(REF / nome).convert('RGB')
    k = im.width / 2576
    return lambda x0, y0, x1, y1: im.crop([round(v * k) for v in (x0, y0, x1, y1)])


def separar(im, fundo, a, b, ruido=.06):
    """Cada pixel = fundo + x·(a − fundo) + y·(b − fundo), com x, y >= 0 e x + y <= 1."""
    p = np.asarray(im, float) - fundo
    m = np.stack([np.asarray(a, float) - fundo, np.asarray(b, float) - fundo], 1)
    xy = np.clip(p @ np.linalg.pinv(m).T, 0, None)
    xy[xy < ruido] = 0  # ruído do JPEG e textura do papel
    return xy / np.maximum(xy.sum(-1, keepdims=True), 1)


def pintar(xy, a, b):
    alfa = xy.sum(-1, keepdims=True)
    rgb = (xy[..., :1] * np.asarray(a, float) + xy[..., 1:] * np.asarray(b, float)) / np.maximum(alfa, 1e-6)
    return Image.fromarray(np.concatenate([rgb, alfa * 255], -1).clip(0, 255).round().astype('uint8'), 'RGBA')


def salvar(im, nome, lado=320, q=76, piso=24, folga=0):  # folga: margem vazia, para o navegador não comer a beirada do traço
    if im.mode == 'RGBA':
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > piso else 0).getbbox())
    im.thumbnail((lado, lado), Image.LANCZOS)
    if folga:
        im = im.crop((-folga, -folga, im.width + folga, im.height + folga))
    im.save(SAI / f'{nome}.webp', quality=q, alpha_quality=70, method=6)


def cor_tipica(im):
    """Cor mais saturada e frequente do recorte: a da Família na folha."""
    p = np.asarray(im, float).reshape(-1, 3)
    sat = p.max(1) - p.min(1)
    return np.median(p[sat > np.percentile(sat, 92)], 0)


aprov, folha1, folha2 = abrir('v2_cartas_aprovadas.jpg'), abrir('v2_folha1_48cartas.jpg'), abrir('v2_folha2_especiais.jpg')
SAI.mkdir(parents=True, exist_ok=True)

# desenhos das numeradas: um recorte para as 4 Famílias
for tipo, caixa in {'a': (258, 300, 546, 580), 'b': (702, 306, 990, 570), 'c': (1168, 336, 1408, 570), 'd': (1600, 268, 1868, 634)}.items():
    im = aprov(*caixa)
    if tipo == 'a':  # apaga a ponta do símbolo da carta
        ImageDraw.Draw(im).rectangle((0, 0, 58, 24), fill=tuple(int(v) for v in PAPEL))
    if tipo == 'b':
        ImageDraw.Draw(im).rectangle((0, 0, 60, 24), fill=tuple(int(v) for v in PAPEL))
    if tipo == 'd':
        ImageDraw.Draw(im).rectangle((0, 0, 44, 62), fill=tuple(int(v) for v in PAPEL))
    xy = separar(im, PAPEL, TINTA, cor_tipica(im))
    for f, cor in FAM.items():
        salvar(pintar(xy, TINTA, cor), f'{tipo}-{f}')

# ações de Família: a pele do sapo é a cor da carta, então ela também fica transparente
for nome, caixa in {'skip': (2140, 362, 2294, 508), 'p2': (2366, 366, 2494, 527)}.items():
    im = folha1(*caixa)
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    fundo = np.median(np.asarray(im, float)[:12].reshape(-1, 3), 0)
    salvar(pintar(separar(im, fundo, TINTA, PAPEL), TINTA, PAPEL), nome)

im = folha2(1340, 140, 1612, 476)
salvar(pintar(separar(im, PAPEL, TINTA, (150, 150, 150), .2), TINTA, (150, 150, 150)), 'clear')
im = folha2(2094, 180, 2322, 440)
salvar(pintar(separar(im, PAPEL, TINTA, (150, 150, 150), .2), TINTA, (150, 150, 150)), 'pedra')
salvar(folha2(250, 149, 486, 458), 'wild')

# molduras, para border-image: o meio fica transparente; `fatia` é a espessura, em % da largura (igual no CSS)
def moldura(im, nome, raio, fatia, fio=0):
    """fio: espessura, em px do arquivo final, do fio de tinta em volta da janela. Na folha ele sai mais fino em cima e embaixo."""
    w, h = im.size
    m = Image.new('L', (w * 4, h * 4), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((4, 4, w * 4 - 5, h * 4 - 5), raio * 4, fill=255)
    e = round(w * fatia / 100)
    d.rectangle((e * 4, e * 4, (w - e) * 4 - 1, (h - e) * 4 - 1), fill=0)
    im = im.convert('RGBA')
    im.putalpha(m.resize((w, h), Image.LANCZOS))
    im = im.resize((400, round(h * 400 / w)), Image.LANCZOS)  # 400 px: o CSS corta 13% = 52 px
    if fio:
        ImageDraw.Draw(im).rectangle((52 - fio, 52 - fio, 399 - 52 + fio, im.height - 1 - 52 + fio), outline=(0x1E, 0x1A, 0x33, 255), width=fio)
    im.save(SAI / f'moldura-{nome}.webp', quality=76, alpha_quality=70, method=6)


for f, x in {'R': 203, 'B': 645.5, 'G': 1088, 'Y': 1531}.items():
    moldura(aprov(x, 146, x + 400, 704), f, 27, 13, 6)
moldura(folha2(206, 108, 530, 497), 'wild', 22, 13, 6)
limpar = folha2(1308, 106, 1636, 499)
w, h = limpar.size
e = round(w * .075)  # dentro do fio de tinta, só papel: a vassoura entra como desenho
limpar.paste(limpar.getpixel((w // 2, h // 12)), (e, e, w - e, h - e))
moldura(limpar, 'clear', 22, 13)
moldura(folha2(2044, 106, 2372, 499), 'pedra', 22, 13, 6)
moldura(folha2(204, 953, 532, 1346), 'ouro', 18, 5.5)

# ---- Inicial em alta (cartas-inicial/, uma peça por imagem). O que ainda não chegou fica com o recorte da folha, feito acima.
NOVAS = REF / 'cartas-inicial', REF / 'cartas-numerologo', REF / 'cartas-monocromo', REF  # REF: para pedir 'pasta/nome', quando o nome se repete
BRANCO_PURO, CINZA = np.array((255, 255, 255), float), (150, 150, 150)
nova = lambda nome: next((p for d in NOVAS for p in d.glob(f'{nome}-novo.*')), None)
ler_nova = lambda nome: Image.open(nova(nome)).convert('RGB')


def desenho_novo(nome):  # 900 px bastam: a peça sai com 340, e a imagem inteira demora minutos
    im = ler_nova(nome)
    im.thumbnail((900, 900), Image.LANCZOS)
    return im


def sem_magenta(im):
    """Fundo magenta vira transparente, e o rosa das beiradas sai da cor."""
    p = np.asarray(im, float)
    m = np.clip((np.minimum(p[..., 0], p[..., 2]) - p[..., 1]) / 235, 0, 1)
    m[m < .08] = 0
    a = 1 - m
    a[a < .08] = 0
    rgb = (p - m[..., None] * np.array((255, 0, 255), float)) / np.maximum(a, .08)[..., None]
    return Image.fromarray(np.concatenate([rgb * (a[..., None] > 0), a[..., None] * 255], -1).clip(0, 255).round().astype('uint8'), 'RGBA')


def montar(faixa, espessura, canto, meia):
    """Moldura quadrada a partir de um lado só, para não ter emenda: o canto é espelhado na diagonal,
    e o trecho que se repete é `meia` + o espelho dela. canto e canto + meia caem em eixos de espelho do desenho."""
    n = 2 * (canto + meia)
    topo = np.concatenate([faixa[:, :canto + meia], faixa[:, :canto + meia][:, ::-1]], 1)
    lin, col = np.mgrid[0:n, 0:n]
    lin, col = np.minimum(lin, n - 1 - lin), np.minimum(col, n - 1 - col)
    fundo, longo = np.minimum(lin, col), np.maximum(lin, col)
    tudo = np.zeros((n, n, faixa.shape[2]), 'uint8')
    dentro = fundo < espessura
    tudo[dentro] = topo[fundo[dentro], longo[dentro]]
    return tudo


def reger_estampa(lado, janela, canto, meia, passo, a, b):
    """Régua: as marcas e a estampa se repetem em passos diferentes, e um eixo só cortaria as bolinhas ao meio.
    Aqui a estampa sai limpa (mediana de vários passos, onde as marcas somem), os eixos dela, a e b, vão para
    canto e canto + meia, e as marcas voltam por cima. lado: o lado de cima inteiro da moldura."""
    x = np.interp(np.arange(canto + meia), (0, janela, canto, canto + meia), (0, janela, a, b))
    voltas = [x + k * passo for k in range(-6, 14)]
    voltas = np.stack([np.where((v >= janela + 4) & (v < lado.shape[1] - janela - 4), v, np.nan) for v in voltas])
    ok = ~np.isnan(voltas)
    pega = lado[:, np.where(ok, voltas, 0).round().astype(int)]
    limpa = np.nanmedian(np.where(ok[None, ..., None], pega, np.nan), 1)
    marca = np.clip((95 - lado[:, :canto + meia].max(-1, keepdims=True)) / 50, 0, 1)
    return (limpa * (1 - marca) + np.array(TINTA) * marca).round().astype('uint8')


def moldura_nova(nome, sai, lado, janela, canto, meia, modo='', raio=104, desvio=0, estampa=None):
    """lado: 'C' (alto) ou 'B' (baixo). janela: da borda da carta até a janela, em px da imagem.
    desvio: empurra o desenho para o lado, para o enfeite do canto cair na diagonal. O CSS usa o corte e a largura impressos."""
    im = ler_nova(nome)
    if lado == 'B':
        im = im.transpose(Image.FLIP_TOP_BOTTOM)
    cheia = np.asarray(im).min(-1) < 235
    x0, y0 = np.where(cheia.mean(0) > .5)[0][0], np.where(cheia.mean(1) > .5)[0][0]
    faixa = np.asarray(im.crop((x0 - desvio, y0, x0 - desvio + canto + meia, y0 + janela))).copy()
    if estampa:
        faixa = reger_estampa(np.asarray(im, float)[y0:y0 + janela, x0:np.where(cheia.mean(0) > .5)[0][-1] + 1], janela, canto, meia, *estampa)
    if modo == 'fio':  # Limpar: só a faixa de fora e o primeiro fio
        faixa[118:, 118:] = np.median(faixa[20:60, canto:].reshape(-1, 3), 0)
    if modo == 'regua':  # as marcas passam a sair do fio de dentro: na beirada, o latão da Dourada as cobria
        faixa[:janela - 14, janela - 36:] = faixa[:janela - 14, janela - 36:][::-1]
    tudo = montar(faixa, janela, canto, meia)
    n = len(tudo)
    if modo == 'tinta':  # Coringa: só o traço; as 4 cores vêm do CSS
        xy = separar(Image.fromarray(tudo), np.median(faixa[20:60, canto:].reshape(-1, 3), 0), TINTA, PAPEL)
        out = Image.fromarray(np.dstack([np.broadcast_to((0x1E, 0x1A, 0x33), (n, n, 3)), xy[..., 0] * 255]).astype('uint8'), 'RGBA')
        alfa = np.asarray(out.getchannel('A'), float) / 255
    else:
        out, alfa = Image.fromarray(tudo).convert('RGBA'), 1
    masc = Image.new('L', (n, n), 0)
    d = ImageDraw.Draw(masc)
    d.rounded_rectangle((2, 2, n - 3, n - 3), raio, fill=255)
    d.rectangle((janela, janela, n - janela - 1, n - janela - 1), fill=0)
    out.putalpha(Image.fromarray((np.asarray(masc) * alfa).astype('uint8')))
    guardar_moldura(out, sai, canto, meia, 52 / janela, 11 / janela)


def guardar_moldura(im, sai, canto, meia, escala, cqw):
    corte = round(canto * escala)
    t = 2 * corte + max(2, round(2 * meia * escala))
    im.resize((t, t), Image.LANCZOS).save(SAI / f'moldura-{sai}.webp', quality=88, alpha_quality=90, method=6)
    print(f'moldura-{sai}: {corte} / {canto * cqw:.1f}cqw')


for nome, *medidas in (
    ('01-moldura-vermelha', 'R', 'B', 200, 200, 145), ('02-moldura-azul', 'B', 'C', 210, 321, 155),
    ('03-moldura-verde', 'G', 'C', 226, 237, 148, '', 128), ('04-moldura-amarela', 'Y', 'C', 214, 288, 179, '', 118, 9),
    ('05-moldura-pedra', 'pedra', 'B', 230, 230, 160), ('05-moldura-pedra', 'clear', 'B', 230, 230, 160, 'fio'),
    ('01-moldura-vermelha', 'wild', 'B', 200, 200, 145, 'tinta')):
    if nova(nome):
        moldura_nova(nome, *medidas)


def latao(nome, sai, canto, largura):
    """Latão por cima da carta pronta. largura: a do canto, em cqw; o lado reto fica com 4,4cqw, em cima da faixa de cor."""
    im = sem_magenta(ler_nova(nome).crop((0, 0, canto + 160, canto + 160)))
    x0, y0, *_ = im.getchannel('A').point(lambda v: 255 if v > 200 else 0).getbbox()
    guardar_moldura(Image.fromarray(montar(np.asarray(im.crop((x0, y0, x0 + canto + 30, y0 + canto + 30))), canto, canto, 30), 'RGBA'), sai, canto, 30, 104 / canto, largura / canto)


for nome, *medidas in (('16-latao', 'ouro', 270, 11.4), ('17-latao-trabalhado', 'ouro-mais', 590, 24.5), ('18-cantoneira-vidro', 'vidro-mais', 480, 16)):
    if nova(nome):
        latao(nome, *medidas)

for nome, tipo in {'07-pandeiro': 'a', '08-barraca': 'b', '09-azulejo': 'c', '10-pipa': 'd'}.items():
    if nova(nome):
        xy = separar(desenho_novo(nome), BRANCO_PURO, TINTA, FAM['R'])
        for f, cor in FAM.items():
            salvar(pintar(xy, TINTA, cor), f'{tipo}-{f}', q=86)

for nome, sai in {'11-sapo': 'skip', '12-mao': 'p2'}.items():
    if nova(nome):
        im = desenho_novo(nome)
        salvar(pintar(separar(im, np.median(np.asarray(im, float)[:40].reshape(-1, 3), 0), TINTA, PAPEL, .1), TINTA, PAPEL), sai, q=86)

for nome, sai in {'14-vassoura': 'clear', '15-pedras': 'pedra'}.items():
    if nova(nome):
        salvar(pintar(separar(desenho_novo(nome), BRANCO_PURO, TINTA, CINZA, .38), TINTA, CINZA), sai, 340, 86, 110)

if nova('13-gralha'):
    salvar(sem_magenta(desenho_novo('13-gralha')), 'wild', 340, 86)
if nova('06-coringa-fundo'):  # a janela, com a divisão das 4 cores bem no centro
    im = ler_nova('06-coringa-fundo')
    p = np.asarray(im, int)
    cx = round(np.median([np.argmax(np.abs(np.diff(p[y, 700:1000, 1]))) for y in range(340, 1000, 7)])) + 701
    cy = round(np.median([np.argmax(np.abs(np.diff(p[1000:1400, x, 0]))) for x in range(1000, 1420, 7)])) + 1001
    print('coringa, centro', cx, cy)
    im.crop((cx - 580, cy - 828, cx + 580, cy + 828)).resize((312, 445), Image.LANCZOS).save(SAI / 'wild-fundo.webp', quality=84, method=6)

if nova('19-vidro'):  # fundo preto: quanto mais claro, mais opaco. O Vidro+ é o mesmo, sem a trinca
    im = ler_nova('19-vidro').convert('L')
    im.thumbnail((900, 1200), Image.LANCZOS)
    anel = Image.new('L', im.size, 255)
    ImageDraw.Draw(anel).rounded_rectangle((12, 12, im.width - 13, im.height - 13), 52, fill=0)
    luz, anel = np.asarray(im, float), np.asarray(anel) > 0
    liso = np.asarray(im.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11)), float)
    liso = np.where(anel, luz, liso)
    trinca = np.where(anel, 0, np.clip((luz - liso - 40) / 100, 0, 1))
    sombra = np.asarray(Image.fromarray((trinca * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7)), float) / 255 * .75
    for sai, alfa, rgb in (('vidro-mais', liso / 255, 255), ('vidro', np.maximum.reduce([liso / 255, sombra, trinca]), None)):
        escuro = np.array((0x3B, 0x5C, 0x78), float)  # contorno da trinca, para ela aparecer no papel claro
        k = np.clip(sombra - trinca, 0, 1)[..., None] if rgb is None else 0
        cor = np.broadcast_to(255 * (1 - k) + escuro * k, (*luz.shape, 3))
        a = np.where(alfa < .06, 0, alfa)
        g = Image.fromarray(np.dstack([cor, a * 255]).round().astype('uint8'), 'RGBA').resize((420, 560), Image.LANCZOS)
        g.save(SAI / f'reflexo-{sai}.webp', quality=86, alpha_quality=90, method=6)

# ---- Monocromo: os desenhos do Inicial em alta, numa tinta só. Preto usa as classes da Família R, e Branco, as da B.
# A carta preta é o negativo da branca. O fio da borda é feito no CSS.
PRETO, BRANCO = np.array((0x1B, 0x17, 0x26), float), np.array((0xF6, 0xF0, 0xDF), float)


def mono(xy, tinta, cor, sai):
    salvar(pintar(xy, tinta, cor), f'mono-{sai}', q=86, folga=3)


for nome, tipo in {'07-pandeiro': 'a', '08-barraca': 'b', '09-azulejo': 'c', '10-pipa': 'd'}.items():
    xy = separar(desenho_novo(nome), BRANCO_PURO, TINTA, FAM['R'])
    mono(xy, BRANCO, BRANCO, f'{tipo}-R')
    mono(xy, PRETO, PRETO, f'{tipo}-B')
# sapo e mão: a figura inteira é da cor oposta à da carta. A mão branca é a do Inicial, em que o papel claro já desenha
for nome, sai, cor in (('01-sapo-preto', 'skip-B', PRETO), ('02-sapo-branco', 'skip-R', BRANCO), ('03-mao-preta', 'p2-B', PRETO), ('12-mao', 'p2-R', BRANCO)):
    im = desenho_novo(nome)
    fundo = np.median(np.asarray(im, float)[:40].reshape(-1, 3), 0)
    if nome == '12-mao':
        xy = separar(im, fundo, TINTA, PAPEL, .1) * (0, 1)
    else:
        v = cor - fundo
        x = np.clip(((np.asarray(im, float) - fundo) @ v / (v @ v) - .1) / .85, 0, 1)
        xy = np.dstack([x, 0 * x])
    mono(xy, cor, cor, sai)
for nome, sai in {'14-vassoura': 'clear', '15-pedras': 'pedra'}.items():  # sem Família: tinta e papel, com contorno claro para aparecer no preto
    xy = separar(desenho_novo(nome), BRANCO_PURO, TINTA, CINZA, .6)
    traco = np.pad(np.where(xy[..., 0] > .6, 255, 0).astype('uint8'), 12)
    g = Image.fromarray(traco).filter(ImageFilter.MaxFilter(7))
    ImageDraw.floodfill(g, (0, 0), 128)  # o miolo é papel: o que o fundo não alcança por fora do traço
    miolo = np.asarray(g.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(1)), float)
    volta = np.asarray(Image.fromarray(traco).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1)), float)
    xy = np.pad(xy, ((12, 12), (12, 12), (0, 0)))
    xy[..., 1] = np.minimum(np.maximum.reduce([xy[..., 1], miolo / 255, volta / 255]), 1 - xy[..., 0])
    salvar(pintar(xy, TINTA, BRANCO), f'mono-{sai}', 340, 86, 110)
im = sem_magenta(desenho_novo('13-gralha'))  # em cinza, com um contorno claro para aparecer na metade preta
im = im.crop((-12, -12, im.width + 12, im.height + 12))
luz = np.clip((np.asarray(im.convert('RGB').convert('L'), float) - 30) / 170, 0, 1)[..., None]
alfa = im.getchannel('A')
fora = np.asarray(alfa.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1)), float)
a = np.asarray(alfa, float)[..., None] / 255
cor = (PRETO * (1 - luz) + BRANCO * luz) * a + BRANCO * (1 - a)
salvar(Image.fromarray(np.dstack([cor, fora]).clip(0, 255).round().astype('uint8'), 'RGBA'), 'mono-wild', 340, 86)

# ---- Fauna brasileira (folha 3): a janela inteira. O canto com número sai coberto pelo canto do jogo.
# A Família verde e as azuis de EM_ALTA já têm arte nova: ferramentas/recortar-fauna.py.
# coluna da folha de cada número, de 0 a 9 (as outras colunas são repetidas ou sem animal)
folha3 = abrir('v2_folha3_animais.jpg')


def celula(col, lin):  # canto da carta na folha de 12 x 4
    return 57 + col * 206.95, 47 + lin * 258.4


EM_ALTA = {'B0', 'B6', 'B7', 'B8'}
FAUNA = {'B': (1, [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]), 'Y': (2, [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]), 'R': (3, [0, 1, 2, 3, 5, 6, 7, 8, 9, 11])}
for f, (lin, cols) in FAUNA.items():
    for n, col in enumerate(cols):
        if f'{f}{n}' in EM_ALTA:
            continue
        x, y = celula(col, lin)
        im = folha3(x + 27, y + 27, x + 160, y + 211)
        salvar(im.resize((im.width * 3 // 2, im.height * 3 // 2), Image.LANCZOS), f'fauna-{f}{n}', 330)

# ---- Versos (folha 2, linha do meio). Luto e Risco vêm de folha própria (v2_versos_luto_risco.jpg)
PROPRIOS = {'luto': (257, 117, 1247, 1332), 'risco': (1329, 117, 2319, 1332)}
for k, nome in enumerate(('classico', 'noite', 'cordel', 'azulejo', 'roda', 'cume', 'luto', 'risco')):
    x = 204 + 368 * k
    im = (abrir('v2_versos_luto_risco.jpg')(*PROPRIOS[nome]) if nome in PROPRIOS else folha2(x, 535, x + 328, 917)).convert('RGBA')
    w, h = im.size
    m = Image.new('L', (w * 4, h * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((6, 6, w * 4 - 7, h * 4 - 7), (60 if nome in PROPRIOS else 22) * 4, fill=255)
    im.putalpha(m.resize((w, h), Image.LANCZOS))
    salvar(im, f'verso-{nome}', 400)

# ---- Numerólogo em alta (cartas-numerologo/): régua, grade do papel e desenhos soltos
ESTAMPA = {'Y': (163.6, 501, 665), 'G': (107, 479, 640)}  # passo e dois eixos de espelho, em px; as listras não precisam
for nome, f in {'01-regua-vermelha': 'R', '02-regua-amarela': 'Y', '03-regua-verde': 'G', '04-regua-azul': 'B'}.items():
    if nova(nome):
        moldura_nova(nome, f'num-{f}', 'C', 216, 467, 140, 'regua', estampa=ESTAMPA.get(f))
if nova('05-papel'):  # só as linhas: a cor do papel vem do CSS, para o Vidro poder trocar
    im = ler_nova('05-papel').resize((468, 624), Image.LANCZOS)
    p = np.asarray(im, float)
    a = np.clip((p[..., 0].max(0).mean() - 6 - p[..., 0]) / 50, 0, 1)
    Image.fromarray(np.dstack([np.broadcast_to((0x9F, 0xB4, 0xB4), p.shape), a * 255]).round().astype('uint8'), 'RGBA').save(SAI / 'num-grade.webp', quality=80, method=6)
for nome, tipo in {'06-pandeiro': 'a', '07-barraca': 'b', '08-azulejo': 'c', '09-pipa': 'd'}.items():
    if nova(nome):
        xy = separar(desenho_novo(nome), BRANCO_PURO, TINTA, FAM['R'])
        for f, cor in FAM.items():
            salvar(pintar(xy, TINTA, cor), f'num-{tipo}-{f}', q=86, folga=3)

# Caos: a trinca do número e do símbolo, como a dos azulejos. É uma máscara com 4 desenhos, um por Tipo: por ela aparece o fundo
TRINCAS = (
    ([(0, 62), (26, 54), (44, 64), (70, 40), (92, 46), (120, 26)], [(44, 64), (52, 92), (46, 108)], [(0, 150), (40, 140), (72, 156), (120, 142)]),
    ([(0, 30), (30, 44), (52, 40), (78, 66), (120, 74)], [(78, 66), (70, 88), (80, 108)], [(0, 164), (46, 152), (70, 136), (120, 150)]),
    ([(0, 80), (34, 70), (58, 48), (84, 52), (120, 34)], [(58, 48), (50, 24), (58, 0)], [(20, 112), (44, 136), (76, 142), (96, 180)]),
    ([(0, 44), (28, 38), (50, 58), (88, 62), (120, 86)], [(50, 58), (40, 84), (48, 108)], [(0, 138), (44, 146), (66, 164), (120, 158)]))
im = Image.new('L', (480 * 4, 180 * 4), 255)
d = ImageDraw.Draw(im)
for k, linhas in enumerate(TRINCAS):
    for j, pontos in enumerate(linhas):
        d.line([((x + 120 * k) * 4, y * 4) for x, y in pontos], fill=0, width=12 if j == 1 else 18, joint='curve')
im = im.resize((480, 180), Image.LANCZOS)
Image.merge('RGBA', (*[Image.new('L', im.size, 0)] * 3, im)).save(SAI / 'caos-trinca.webp', lossless=True)

# ---- Caos em alta (cartas-caos/): a moldura não se repete, então cada uma sai inteira em dois formatos, mão (3:4) e mesa (quadrada)
def encurtar(faixa, alvo):
    """Tira linhas de um lado da moldura onde as duas pontas do corte se parecem mais, para a emenda não aparecer."""
    h, melhor = len(faixa), None
    if h - alvo < h * .05:
        return np.asarray(Image.fromarray(faixa).resize((faixa.shape[1], alvo), Image.LANCZOS))
    p = np.asarray(Image.fromarray(faixa).filter(ImageFilter.GaussianBlur(3)), float)
    for tira in range(round((h - alvo) * .9), round((h - alvo) * 1.1) + 1, 3):  # até 10% a mais ou a menos: o resto é estica
        for y in range(30, h - tira - 30, 3):
            erro = np.abs(p[y - 24:y + 24:4] - p[y + tira - 24:y + tira + 24:4]).mean() + abs(tira - h + alvo) / h * 20
            if melhor is None or erro < melhor[0]:
                melhor = erro, y, tira
    _, y, tira = melhor
    x = np.concatenate([faixa[:y], faixa[y + tira:]])
    return np.asarray(Image.fromarray(x).resize((faixa.shape[1], alvo), Image.LANCZOS))


def moldura_caos(nome, sai, fundo='', escura=1):
    p = np.asarray(ler_nova(nome))
    ink = p.max(-1) < 90
    xs, ys = np.where(ink.mean(0) > .3)[0], np.where(ink.mean(1) > .3)[0]  # de azulejo a azulejo; a margem creme é refeita, igual em todas
    p = p[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    m = round(p.shape[1] * .038)
    creme = np.array(PAPEL).round().astype('uint8')
    folha = np.empty((p.shape[0] + 2 * m, p.shape[1] + 2 * m, 3), 'uint8')
    folha[:] = creme
    folha[m:-m, m:-m] = p
    for y in (slice(m, m + 60), slice(-m - 60, -m)):  # o branco de fora, nos cantos redondos
        for x in (slice(m, m + 60), slice(-m - 60, -m)):
            z = folha[y, x]
            z[z.min(-1) > 190] = creme
    p = folha
    h, w = p.shape[:2]
    ink = p.max(-1) < 90
    col, lin = ink[h * 3 // 10:h * 7 // 10].mean(0), ink[:, w * 3 // 10:w * 7 // 10].mean(1)
    corte = .6
    wq, hq = w // 4, h // 4  # só no quarto de fora: no meio passa a divisão das 4 cores do Coringa
    e, d = np.where(col[:wq] > corte)[0][-1] + 1, w - wq + np.where(col[w - wq:] > corte)[0][0]
    c, b = np.where(lin[:hq] > corte)[0][-1] + 1, h - hq + np.where(lin[h - hq:] > corte)[0][0]
    print(nome, 'janela', [round(v / w * 100, 1) for v in (e, w - d, c, h - b)], 'proporção', round(w / h, 2))
    q = round(w * .22)  # canto
    if escura < 1:  # Pedra: a moldura cinza da Limpar, mais escura
        k = np.clip((34 - (p.max(-1).astype(float) - p.min(-1))) / 14, 0, 1)[..., None]
        p = (p * (1 - k * (1 - escura))).round().astype('uint8')
    if fundo:
        Image.fromarray(p[c:b, e:d]).resize((330, round(330 * (b - c) / (d - e))), Image.LANCZOS).save(SAI / f'{fundo}.webp', quality=82, method=6)
    for sufixo, alto in (('', w * 4 / 3), ('-mesa', w)):
        alto = round(alto)
        miolo = alto - 2 * q
        out = np.zeros((alto, w, 3), 'uint8')
        out[:q], out[-q:] = p[:q], p[-q:]
        for a_, b_ in ((0, q), (w - q, w)):
            out[q:-q, a_:b_] = encurtar(p[q:h - q, a_:b_], miolo)
        # janela transparente: o retângulo de dentro, menos o que o canto do azulejo avança nele
        clara = np.zeros((alto, w), 'uint8')
        clara[c + 2:alto - (h - b) - 2, e + 2:d - 2] = 255
        if not fundo:
            esc = Image.fromarray(((out.min(-1) < 170) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))
            canto = np.zeros_like(clara)
            for fy in (slice(0, q), slice(-q, None)):
                for fx in (slice(0, q), slice(-q, None)):
                    canto[fy, fx] = 255
            clara[(np.asarray(esc) > 0) & (canto > 0)] = 0
        masc = Image.new('L', (w, alto), 0)
        ImageDraw.Draw(masc).rounded_rectangle((3, 3, w - 4, alto - 4), w * .06, fill=255)
        a_ = np.minimum(np.asarray(masc), 255 - clara)
        Image.fromarray(np.dstack([out, a_]), 'RGBA').resize((420, round(420 * alto / w)), Image.LANCZOS).save(SAI / f'moldura-{sai}{sufixo}.webp', quality=84, alpha_quality=90, method=6)


for nome, *medidas in (('01-moldura-vermelha', 'caos-R'), ('02-moldura-amarela', 'caos-Y'), ('03-moldura-verde', 'caos-G'), ('04-moldura-azul', 'caos-B'),
                       ('05-acao-vermelha', 'caos-acao-R', 'caos-fundo-R'), ('06-acao-amarela', 'caos-acao-Y', 'caos-fundo-Y'),
                       ('07-acao-verde', 'caos-acao-G', 'caos-fundo-G'), ('08-acao-azul', 'caos-acao-B', 'caos-fundo-B'),
                       ('09-moldura-cinza', 'caos-clear', 'caos-fundo-cinza'), ('09-moldura-cinza', 'caos-pedra', 'caos-fundo-cinza', .62),
                       ('10-coringa-fundo', 'caos-wild', 'caos-fundo-wild')):
    if nova(f'cartas-caos/{nome}'):
        moldura_caos(f'cartas-caos/{nome}', *medidas)
for nome, tipo in {'11-pandeiro': 'a', '12-barraca': 'b', '13-azulejo': 'c', '14-pipa': 'd'}.items():
    if nova(f'cartas-caos/{nome}'):
        xy = separar(desenho_novo(f'cartas-caos/{nome}'), BRANCO_PURO, TINTA, FAM['R'])
        if tipo == 'a':
            xy[:, :158] = 0  # a ponta da trinca encostava no Tipo, na mesa
        for f, cor in FAM.items():
            salvar(pintar(xy, TINTA, cor), f'caos-{tipo}-{f}', 380, q=86, folga=3)
for nome, sai in {'15-sapo': 'skip', '16-mao': 'p2'}.items():  # gralha, vassoura e pedras são as do Inicial
    if nova(f'cartas-caos/{nome}'):
        im = desenho_novo(f'cartas-caos/{nome}')
        salvar(pintar(separar(im, np.median(np.asarray(im, float)[:40].reshape(-1, 3), 0), TINTA, PAPEL, .1), TINTA, PAPEL), f'caos-{sai}', 380, q=86, folga=3 if sai == 'skip' else 0)
