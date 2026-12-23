"""Recorta as cartas do Baralho Espaço (referencias-design/cartas-espaco/, fora do git) para src/arte/cartas.
Uso: python ferramentas/recortar-espaco.py [pasta das imagens]   (precisa de Pillow e numpy)

As 40 pinturas numeradas (01 a 12), as ações e os símbolos.
O Pular tem duas versões: espaco-pular-* (a que aparece) e espaco-pular2-* (guardada); a troca é uma linha em src/estilo/baralhos.css.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/cartas-espaco', RAIZ / 'src/arte/cartas'
JANELA = 440, 603  # a mesma da Fauna
# matiz e saturação de cada Família no portal do Pular; o azul é o original
TINTAS = {'R': (253, 1.1), 'Y': (29, 1.05), 'G': (95, 1.0)}

# as cartas de cada folha, da esquerda para a direita, de cima para baixo
FOLHAS = {
    '01-vermelho-traco-2': 'R4 R5 R8 R9', '02-vermelho-novo': 'R2 R1 R7 R0', '03-vermelho-novo': 'R6 R3',
    '04-amarelo-novo': 'Y1 Y7 Y4 Y8', '05-amarelo-novo': 'Y0 Y9 Y5 Y2', '06-amarelo-novo': 'Y3 Y6',
    '07-azul-novo': 'B9 B4 B0 B7', '08-azul-novo': 'B8 B6 B1 B3', '09-azul-novo': 'B5 B2',
    '10-verde-novo': 'G7 G8 G9 G5', '11-verde-novo': 'G3 G2 G6 G4', '12-verde-novo': 'G0 G1',
}


def nova(nome):
    return Image.open(REF / nome).convert('RGB')


def paineis(nome):
    """Recorta os painéis escuros de uma folha de estudo, da esquerda para a direita, de cima para baixo."""
    im = nova(nome)
    escuro = np.asarray(im).min(2) < 200

    def trechos(v):
        out, ini = [], None
        for i, x in enumerate(list(v) + [False]):
            if x and ini is None:
                ini = i
            if not x and ini is not None:
                if i - ini > 200:
                    out.append((ini + 4, i - 4))
                ini = None
        return out
    return [im.crop((x0, y0, x1, y1)) for y0, y1 in trechos(escuro.mean(1) > .35) for x0, x1 in trechos(escuro.mean(0) > .35)]


def tinge(im, matiz, sat):
    """Muda só o que é azul; a pedra e o branco ficam."""
    hsv = np.asarray(im.convert('HSV')).astype(float)
    m = (np.clip((hsv[..., 1] - 60) / 50, 0, 1) * ((hsv[..., 0] > 125) & (hsv[..., 0] < 175)))[..., None]
    novo = hsv.copy()
    novo[..., 0] = matiz
    novo[..., 1] = np.clip(hsv[..., 1] * sat, 0, 255)
    rgb = lambda a: np.asarray(Image.fromarray(a.astype('uint8'), 'HSV').convert('RGB')).astype(float)
    return Image.fromarray((rgb(hsv) * (1 - m) + rgb(novo) * m).astype('uint8'))


def guardar(im, nome):
    ImageOps.fit(im, JANELA, Image.LANCZOS).save(SAI / f'espaco-{nome}.webp', quality=82, method=6)


def simbolos():
    """Máscaras do canto: a estrela, b planeta, c lua, d cometa (como as dieta-*.webp da Fauna)."""
    s = nova('13-simbolos-novo.jpeg').convert('L')
    lado = s.height
    for i, sai in enumerate('abcd'):
        m = s.crop((i * lado, 0, (i + 1) * lado, lado)).point(lambda v: min(255, max(0, round((210 - v) * 1.6))))
        m = m.crop(m.getbbox())
        m.thumbnail((112, 112), Image.LANCZOS)
        f = Image.new('L', (112, 112), 0)
        f.paste(m, ((112 - m.width) // 2, (112 - m.height) // 2))
        Image.merge('RGBA', (*[Image.new('L', f.size, 0)] * 3, f)).save(SAI / f'corpo-{sai}.webp', lossless=True)


if __name__ == '__main__':
    for folha, cartas in FOLHAS.items():
        p = paineis(f'{folha}.jpeg')
        assert len(p) == len(cartas.split()), folha
        for nome, im in zip(cartas.split(), p):
            guardar(im, nome)
    for nome, folha in (('pular', '14-pular-ideias-novo.jpeg'), ('pular2', '14-pular-ideias-novo-2.jpeg')):
        p = paineis(folha)
        assert len(p) == 3, folha
        guardar(p[0], f'{nome}-B')
        for cor, (matiz, sat) in TINTAS.items():
            guardar(tinge(p[0], matiz, sat), f'{nome}-{cor}')
    mais = paineis('15-comprar-novo.jpeg')
    assert len(mais) == 4
    for cor, im in zip('RYBG', mais):
        guardar(im, f'mais-{cor}')
    guardar(paineis('16-limpar-ideias-novo.jpeg')[0], 'limpar')
    guardar(nova('17-pedra-novo.jpeg'), 'pedra')
    guardar(ImageOps.mirror(nova('18-coringa-novo.jpeg')), 'coringa')  # espelhada: o canto cobria a cabeça da gralha
    simbolos()
