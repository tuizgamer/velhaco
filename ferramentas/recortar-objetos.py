"""Objetos das Velhas que se mexem (campo-velhas.css): tira o fundo verde ou magenta das folhas de quadros (referencias-design/props-animados/<v>-animation-loop-novo.jpeg).
Cada folha tem 16 caixas: 1 a 8, o objeto com o efeito; 9 a 16, só o efeito. Sai mesa/fx-<v>.webp, os 7 quadros do efeito lado a lado (a 9 é vazia), e,
quando o objeto veio inteiro e igual ao do campo, mesa/obj-<v>.webp, o corpo parado da caixa 1, na mesma moldura do efeito.
Uso: python ferramentas/recortar-objetos.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2, numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent; D = R / 'referencias-design/props-animados'; S = R / 'src/arte/mesa'
CORPO = {'eclipse', 'pressa', 'desbotada', 'risca'}  # os outros ficam com o desenho que já está no campo


def caixas(im):
    m = cv2.morphologyEx((im.min(2) < 200).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    cx = [c[:4] for c in cv2.connectedComponentsWithStats(m)[2][1:] if c[4] > 60000]
    assert len(cx) == 16, len(cx)
    cx.sort(key=lambda c: (round(c[1] / 460), c[0]))
    return cx, min(c[2] for c in cx) - 16, min(c[3] for c in cx) - 16


def limpa(im, x, y, W, H, rosa, nuvem=False):
    c = im[y + 8:y + 8 + H, x + 8:x + 8 + W].copy()
    chave = (lambda p: np.minimum(p[..., 0], p[..., 2]) - p[..., 1]) if rosa else (lambda p: p[..., 1] - np.maximum(p[..., 0], p[..., 2]))
    ref = np.median(c[3:9, 4:W - 4].reshape(-1, 3), 0) if not rosa else np.array([252, 2, 252], 'float32')
    a = np.clip((1 - np.clip(chave(c) / chave(ref), 0, 1) - .12) / .78, 0, 1)
    cor = np.clip((c - ref * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255)
    sobra = np.maximum(chave(cor), 0)[..., None]
    cor -= sobra * ([1, 0, 1] if rosa else [0, 1, 0])  # sem franja da cor do fundo
    n, rot, st, _ = cv2.connectedComponentsWithStats((a > .15).astype('uint8'))
    lum = cor.mean(2)
    a[(a < .5) & (lum > 90)] = 0  # o clarão da vela no fundo
    for i in range(1, n):  # sai a sujeira e o desenho que nasceu desbotado: sem o contorno de tinta, ou a nuvem cinza que só existe num quadro do lápis
        z = rot == i; area = st[i, cv2.CC_STAT_AREA]
        if area < 14 or (area > 40 and np.percentile(lum[z], 3) > 95) or (nuvem and area > 60 and np.ptp(np.median(cor[z], 0)) < 32): a[z] = 0
    a[rot == 0] = 0
    return np.dstack([cor, a * 255]).clip(0, 255).astype('uint8')


if __name__ == '__main__':
    for v in ('reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca', 'milho'):
        im = np.asarray(Image.open(D / f'{v}-animation-loop-novo.jpeg').convert('RGB')).astype('float32')
        cx, W, H = caixas(im); rosa = v in ('ladra', 'milho')
        fx = [limpa(im, cx[i][0], cx[i][1], W, H, rosa, v == 'reta') for i in range(9, 16)]
        corpo = limpa(im, *cx[0][:2], W, H, rosa) if v in CORPO else None
        tudo = np.max([q[..., 3] for q in fx + ([corpo] if corpo is not None else [])], 0) > 40
        ys, xs = np.nonzero(tudo); y0, y1, x0, x1 = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
        lg = 300; al = round(lg * (y1 - y0) / (x1 - x0))
        px = lambda q: Image.fromarray(q[y0:y1, x0:x1], 'RGBA').resize((lg, al), Image.LANCZOS)
        t = Image.new('RGBA', (lg * 7, al))
        for i, q in enumerate(fx): t.paste(px(q), (i * lg, 0))
        t.save(S / f'fx-{v}.webp', quality=84, method=6)
        if corpo is not None: px(corpo).save(S / f'obj-{v}.webp', quality=86, method=6)
        print(v, f'{lg}x{al}', 'caixa', (x0, y0, x1, y1), 'de', (W, H), f"{(S / f'fx-{v}.webp').stat().st_size / 1024:.0f} KB")
