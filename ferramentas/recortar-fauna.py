"""Recorta as cartas do baralho Fauna (referencias-design/cartas-fauna/, fora do git) para src/arte/cartas.
Uso: python ferramentas/recortar-fauna.py   (precisa de Pillow e numpy)

Cada imagem traz 4 ou 2 pinturas prontas, com o bicho e o lugar juntos, separadas por um vão branco. A borda, o canto
de papel e os símbolos de dieta são camadas do jogo. A mesma pintura serve à mão e à mesa, onde o CSS mostra só uma parte (--corte).
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design/cartas-fauna', RAIZ / 'src/arte/cartas'
TINTA = '#17131F'
JANELA = 440, 603  # a janela da carta em pé; a carta chega a 390 px reais


def nova(nome):
    return Image.open(next(REF.glob(f'{nome}-novo.*'))).convert('RGB')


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


def pinturas(nome, linhas):
    """Divide a imagem nos vãos brancos do meio: 2 colunas e 1 ou 2 linhas. Devolve da esquerda para a direita, de cima para baixo."""
    im = nova(nome)
    branco = np.asarray(im).min(2) > 235

    def partes(media):  # as duas metades, com 4 px de folga do vão
        n = len(media)
        vao = [i for i in range(n * 2 // 5, n * 3 // 5) if media[i] > .95]
        assert vao, f'{nome}: falta o vão branco no meio'
        return (0, vao[0] - 4), (vao[-1] + 5, n)
    xs = partes(branco.mean(0))
    ys = partes(branco.mean(1)) if linhas == 2 else [(0, im.height)]
    return [im.crop((x[0], y[0], x[1], y[1])) for y in ys for x in xs]


# imagem, linhas e a carta de cada pintura. '<' espelha: o rabo do quati e a cabeça da ariranha ficavam embaixo do número
FOLHAS = (
    ('teste-A', 2, ('G2', 'G3', 'G7<', 'G6')),
    ('35-verde', 2, ('G0', 'G4', 'G8', 'G1')),
    ('36-verde', 1, ('G5', 'G9')),
    ('37-azul', 2, ('B0', 'B8', 'B6', 'B7')),
    ('38-azul', 2, ('B1', 'B2<', 'B4', 'B3')),
    ('39-azul', 1, ('B5', 'B9')),
    ('40-amarelo', 2, ('Y6', 'Y2', 'Y7', 'Y3')),
    ('41-amarelo', 2, ('Y1', 'Y5', 'Y9', 'Y0')),
    ('42-amarelo', 1, ('Y4', 'Y8')),
    ('43-vermelho', 2, ('R3', 'R7', 'R1', 'R5')),
    ('44-vermelho', 2, ('R0', 'R4', 'R8', 'R9')),
    ('45-vermelho', 1, ('R2', 'R6')),
)

if __name__ == '__main__':
    for sai, cor in {'R': '#D8343F', 'Y': '#F2A71B', 'G': '#3E9B4F', 'B': '#2477C9'}.items():
        moldura(cor, sai)
    dietas()
    for nome, linhas, cartas in FOLHAS:
        for im, carta in zip(pinturas(nome, linhas), cartas):
            if carta.endswith('<'):
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            ImageOps.fit(im, JANELA, Image.LANCZOS).save(SAI / f'fauna-{carta[:2]}.webp', quality=82, method=6)
