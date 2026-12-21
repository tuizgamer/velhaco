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


def salvar(im, nome, lado=320, q=76):
    if im.mode == 'RGBA':
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((lado, lado), Image.LANCZOS)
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
def moldura(im, nome, raio, fatia):
    w, h = im.size
    m = Image.new('L', (w * 4, h * 4), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((4, 4, w * 4 - 5, h * 4 - 5), raio * 4, fill=255)
    e = round(w * fatia / 100)
    d.rectangle((e * 4, e * 4, (w - e) * 4 - 1, (h - e) * 4 - 1), fill=0)
    im = im.convert('RGBA')
    im.putalpha(m.resize((w, h), Image.LANCZOS))
    im = im.resize((400, round(h * 400 / w)), Image.LANCZOS)  # 400 px: o CSS corta 13% = 52 px
    im.save(SAI / f'moldura-{nome}.webp', quality=76, alpha_quality=70, method=6)


for f, x in {'R': 203, 'B': 645.5, 'G': 1088, 'Y': 1531}.items():
    moldura(aprov(x, 146, x + 400, 704), f, 27, 13)
moldura(folha2(204, 106, 532, 499), 'wild', 22, 13)
limpar = folha2(1308, 106, 1636, 499)
w, h = limpar.size
e = round(w * .075)  # dentro do fio de tinta, só papel: a vassoura entra como desenho
limpar.paste(limpar.getpixel((w // 2, h // 12)), (e, e, w - e, h - e))
moldura(limpar, 'clear', 22, 13)
moldura(folha2(2044, 106, 2372, 499), 'pedra', 22, 13)
moldura(folha2(204, 953, 532, 1346), 'ouro', 18, 5.5)

# ---- Monocromo (folhas 4 e 5): Preto usa as classes da Família R, e Branco, as da B
PRETO, BRANCO = np.array((0x1B, 0x17, 0x26), float), np.array((0xF6, 0xF0, 0xDF), float)
folha4, folha5 = abrir('v2_folha4_monocromo.jpg'), abrir('v2_folha5_monocromo_especiais.jpg')


def uma_tinta(im, fundo, tinta, nome, escala=2):
    im = im.resize((im.width * escala, im.height * escala), Image.LANCZOS)
    p = np.asarray(im, float)
    x = np.clip(((p - fundo) @ (tinta - fundo)) / ((tinta - fundo) @ (tinta - fundo)), 0, 1)
    x[x < .12] = 0
    salvar(Image.fromarray(np.concatenate([np.broadcast_to(tinta, p.shape), x[..., None] * 255], -1).round().astype('uint8'), 'RGBA'), nome)


def celula(col, lin):  # canto da carta na folha de 12 x 4
    return 57 + col * 206.95, 47 + lin * 258.4


DESENHO = {'a': (34, 72, 156, 196), 'b': (34, 74, 158, 190), 'c': (48, 88, 154, 190), 'd': (40, 46, 152, 206), 'skip': (16, 66, 166, 198), 'p2': (38, 66, 160, 226)}
for fam, lin, fundo, tinta, cols in (('R', 0, PRETO, BRANCO, {'d': 0, 'b': 1, 'c': 2, 'a': 3, 'skip': 10, 'p2': 11}), ('B', 1, BRANCO, PRETO, {'b': 0, 'd': 1, 'a': 2, 'c': 3, 'skip': 10, 'p2': 11})):
    for tipo, col in cols.items():
        x, y = celula(col, lin)
        a, b, c, d = DESENHO[tipo]
        im = folha4(x + a, y + b, x + c, y + d)
        if tipo in 'abd':  # apaga o símbolo da carta
            ImageDraw.Draw(im).rectangle((0, 0, round(22 * im.width / (c - a)), round(16 * im.width / (c - a)) if tipo != 'd' else round(42 * im.width / (c - a))), fill=tuple(int(v) for v in fundo))
        uma_tinta(im, fundo, tinta, f'mono-{tipo}-{fam}')
    x, y = celula(10, lin)
    im = folha4(x, y, x + 186, y + 238)
    e = round(im.width * .085)
    im.paste(tuple(int(v) for v in fundo), (e, e, im.width - e, im.height - e))
    moldura(im, f'mono-{fam}', 14, 13)
for nome, x in {'wild': 62, 'clear': 477, 'pedra': 891}.items():
    im = folha5(x, 294.5, x + 378, 809.5)
    w, h = im.size
    salvar(im.crop((round(w * .075), round(h * .1), round(w * .925), round(h * .93))), f'mono-{nome}', 360)
    e = round(w * .085)
    if nome == 'wild':
        im.paste(tuple(int(v) for v in PRETO), (e, e, w // 2, h - e))
        im.paste(tuple(int(v) for v in BRANCO), (w // 2, e, w - e, h - e))
    else:
        im.paste(im.getpixel((w // 2, round(h * .07))), (e, e, w - e, h - e))
    moldura(im, f'mono-{nome}', 26, 13)

# ---- Fauna brasileira (folha 3): a janela inteira. O canto com número sai coberto pelo canto do jogo.
# coluna da folha de cada número, de 0 a 9 (as outras colunas são repetidas ou sem animal)
folha3 = abrir('v2_folha3_animais.jpg')
FAUNA = {'G': (0, [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]), 'B': (1, [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]), 'Y': (2, [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]), 'R': (3, [0, 1, 2, 3, 5, 6, 7, 8, 9, 11])}
for f, (lin, cols) in FAUNA.items():
    for n, col in enumerate(cols):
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

# ---- Numerólogo (folha 6) e Caos (folhas 7 e 8). Medidas na folha original (2304 px; a 8, 2688 px)

FOLHA6 = {'x': (429, 811, 1194, 1576), 'y': (63, 473, 885, 1295), 'w': 299, 'h': 371}   # cartas da folha 6
FOLHA7 = {'x': (496, 833, 1169, 1506), 'y': (74, 478, 882, 1287), 'w': 302, 'h': 371}   # cartas da folha 7, com a borda creme
FOLHA8 = {'x': (111, 528, 945, 1362, 1779, 2196), 'y': (145, 774), 'w': 381, 'h': 593}  # cartas da folha 8
FAMS, TIPOS = 'RYGB', 'abcd'


def abrir_px(nome):
    im = Image.open(REF / nome).convert('RGB')
    return lambda x0, y0, x1, y1: im.crop((x0, y0, x1, y1))


def carta_de(abrir_, f, col, lin, corte=0):
    x, y = f['x'][col] + corte, f['y'][lin] + corte
    return abrir_(x, y, x + f['w'] - 2 * corte, y + f['h'] - 2 * corte)


# Numerólogo: moldura = régua (13% da largura); a janela de papel quadriculado, com o desenho, ocupa a carta
folha6n = abrir_px('v2_folha6_numerologo.jpg')
for lin, f in enumerate(FAMS):
    moldura(carta_de(folha6n, FOLHA6, 0, lin), f'num-{f}', 20, 13)
    for col, tipo in enumerate(TIPOS):
        c = carta_de(folha6n, FOLHA6, col, lin)
        e = 41
        salvar(c.crop((e, e, c.width - e, c.height - e)), f'num-{tipo}-{f}', 300)

# Caos: só a linha vermelha tem os desenhos certos; as cores trocadas na arte voltam pelas 4 Famílias
folha7c = abrir_px('v2_folha7_caos.jpg')
BORDA = 13  # a borda creme de fora da moldura de azulejo


def maior(m):
    """Só o maior bloco de uma máscara L (0/255): apaga as lascas soltas dos cantos."""
    r, melhor, n = m.copy(), (0, None), 0
    while True:
        a = np.asarray(r)
        ys, xs = np.nonzero(a == 255)
        if not len(ys):
            break
        n += 1
        t = r.copy()
        ImageDraw.floodfill(t, (int(xs[0]), int(ys[0])), 254)
        tam = int((np.asarray(t) == 254).sum())
        ImageDraw.floodfill(r, (int(xs[0]), int(ys[0])), 1)
        if tam > melhor[0]:
            melhor = (tam, (int(xs[0]), int(ys[0])))
    out = m.copy()
    ImageDraw.floodfill(out, melhor[1], 254)
    return out.point(lambda v: 255 if v == 254 else 0)


def cheio(m):
    """Preenche os buracos de uma máscara L (0/255): o que o fundo, vindo da borda, não alcança."""
    m = m.copy()
    r = Image.new('L', (m.width + 2, m.height + 2), 0)
    r.paste(m, (1, 1))
    ImageDraw.floodfill(r, (0, 0), 128)
    return r.crop((1, 1, m.width + 1, m.height + 1)).point(lambda v: 0 if v == 128 else 255)


for lin, f in enumerate(FAMS):
    moldura(carta_de(folha7c, FOLHA7, 0, lin, BORDA), f'caos-{f}', 14, 12.5)
for col, tipo in enumerate(TIPOS):
    c = carta_de(folha7c, FOLHA7, col, 0, 58)  # dentro da moldura (13 de borda creme + 36 de azulejo)
    c = c.resize((c.width * 2, c.height * 2), Image.LANCZOS)
    # objeto = tudo o que não é papel; as rachaduras soltas são finas, então a abertura as apaga e deixa o objeto
    fora = np.abs(np.asarray(c, float) - PAPEL).sum(-1) > 90
    m = Image.fromarray((fora * 255).astype('uint8'))
    m = m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.MinFilter(15))
    m = maior(cheio(m).filter(ImageFilter.MinFilter(13)))
    if tipo == 'd':  # o rabo da pipa é fino demais para a abertura: volta o trecho dele, que não tem rachadura (caixa em px da carta, a 2x)
        rabo = Image.new('L', m.size, 0)
        ImageDraw.Draw(rabo).rectangle((24, 350, 140, 510), fill=255)
        m = Image.fromarray(np.maximum(np.asarray(m), np.asarray(rabo) & np.asarray(Image.fromarray((fora * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))))
    m = m.filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.GaussianBlur(1.5))
    xy = separar(c, PAPEL, TINTA, cor_tipica(c))
    pc = np.asarray(c, float)
    vermelho = (pc.max(-1) - pc.min(-1) > 60) & (pc[..., 0] - pc[..., 1] > 40)  # só o vermelho de verdade vira cor da Família
    # o resto é papel ou tinta, medido pela luz: o creme do couro não é igual ao PAPEL, e separar() o lia como tinta
    tinta = np.clip((PAPEL.mean() - 18 - pc.mean(-1)) / (PAPEL.mean() - 18 - TINTA.mean()), 0, 1)
    xy[~vermelho] = np.stack([tinta, 0 * tinta], -1)[~vermelho]
    for f, cor in FAM.items():
        im = pintar(xy, TINTA, cor)
        a = np.asarray(im.getchannel('A'), float) * np.asarray(m, float) / 255
        a[a < 12] = 0  # alfa residual pesa no webp
        rgb = np.asarray(im)[..., :3].copy()
        rgb[a == 0] = 0  # sem ruído de cor onde é transparente
        im = Image.fromarray(np.dstack([rgb, a.astype('uint8')]), 'RGBA')
        salvar(im, f'caos-{tipo}-{f}', 270)

# Caos, especiais (folha 8): as molduras e as janelas. Coringa 1, Limpar 2 e Pedra 1 (três pedras), como no Inicial
folha8c = abrir_px('v2_folha8_caos_especiais.jpg')
for nome, col, lin in (('wild', 0, 0), ('clear', 3, 0), ('pedra', 4, 0)):
    c = carta_de(folha8c, FOLHA8, col, lin, BORDA)
    moldura(c, f'caos-{nome}', 14, 10)
    e = 40
    salvar(c.crop((e, e, c.width - e, c.height - e)), f'caos-{nome}', 360)


def objeto_creme(im, nome, ruido=7):
    """Sapo e mão: só creme e tinta, o fundo vira transparente. A máscara é o maior bloco creme, fechado e dilatado."""
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    p = np.asarray(im, float)
    creme = (p.max(-1) - p.min(-1) < 70) & (p.min(-1) > 150)
    m = Image.fromarray((creme * 255).astype('uint8')).filter(ImageFilter.MaxFilter(ruido))
    m = maior(m)
    m = cheio(m).filter(ImageFilter.MinFilter(ruido)).filter(ImageFilter.MaxFilter(ruido + 4)).filter(ImageFilter.GaussianBlur(1.2))
    fundo = np.median(p[:12].reshape(-1, 3), 0)
    out = pintar(separar(im, fundo, TINTA, PAPEL), TINTA, PAPEL)
    a = np.asarray(m, float) / 255
    rgb = np.asarray(out)[..., :3]
    # dentro da máscara tudo é opaco: o creme do corpo não pode ficar translúcido
    out = Image.fromarray(np.dstack([rgb, (a * 255).astype('uint8')]), 'RGBA')
    salvar(out, nome)


for nome, col, lin in (('skip', 0, 1), ('p2', 4, 1)):
    c = carta_de(folha8c, FOLHA8, col, lin, BORDA + 42)
    objeto_creme(c, f'caos-{nome}')
