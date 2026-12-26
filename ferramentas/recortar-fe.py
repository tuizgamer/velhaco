"""Baralho Fé (VEL-167): cartas, borda creme, números, símbolos, verso, capa e campo, das imagens de referencias-design/cartas-fe (fora do git).
Sai em src/arte/cartas: fe-<Família><Valor>, fe-pular-*, fe-mais-*, fe-coringa, fe-limpar, fe-pedra; fe-borda-<n|p|a>[-q], a borda de uma peça só
(n = número e símbolo, p = só o número, a = sem nenhum; -q = a da carta quadrada da mesa); fe-numeros, os 10 números e o +2 nas 4 cores; santo-a a santo-d
e santo-b2 (a vela apagada), os símbolos em máscara. Em src/arte/ui, capa-fe e tampa-fe. Em src/arte/mesa, as peças do campo, como em recortar-campos.py.
Uso: python ferramentas/recortar-fe.py [pasta das imagens]   (precisa de Pillow, numpy, opencv e scipy)
"""
import sys
from importlib import import_module
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).parent)); C = import_module('recortar-campos')
RAIZ = Path(__file__).resolve().parent.parent
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/cartas-fe'
CARTAS, UI, MESA = (RAIZ / 'src/arte' / p for p in ('cartas', 'ui', 'mesa'))
C.ler = lambda n: np.asarray(Image.open(REF / f'{n}.jpeg').convert('RGB')).astype('float32')
FOLHAS = {'01-vermelho': 'R1 R3 R8 R6', '02-vermelho': 'R0 R2 R4 R5', '03-vermelho': 'R7 R9', '04-amarelo': 'Y0 Y1 Y2 Y3', '05-amarelo': 'Y4 - Y6 Y7', '06-amarelo': 'Y8 Y9',
          '07-azul': 'B0 B1 B2 B3', '08-azul': 'B4 B5 B6 B7', '09-azul': 'B8 B9', '10-verde': 'G0 G1 G2 G3', '11-verde': 'G4 G5 G6 G7', '12-verde': 'G8 G9'}
TINTA, CREME = (23, 19, 31), (243, 230, 203)
# os três tons de vidro de cada Família, do claro ao escuro
VIDRO = {'R': ('#EE5A4C', '#C22B35', '#8E1F2B'), 'Y': ('#FFC94D', '#E8951A', '#B9690B'), 'G': ('#62BE73', '#2F8547', '#1B5A2F'), 'B': ('#5AA3EC', '#2467B5', '#164583')}
LARG = 440
CEL_L, CEL_A = 29, 31  # caixa de cada número, em % da largura da carta


def guardar(im, nome, pasta=CARTAS, **k):
    im.save(pasta / f'{nome}.webp', **{'quality': 82, 'method': 6, **k})
    print(nome, im.size, (pasta / f'{nome}.webp').stat().st_size // 1024, 'KB')


def trechos(v, m=200):
    b = np.flatnonzero(np.diff(np.r_[0, np.asarray(v, int), 0]))
    return [(a, z) for a, z in zip(b[::2], b[1::2]) if z - a > m]


def paineis(nome):
    im = Image.open(REF / nome).convert('RGB'); a = np.asarray(im).min(2) < 225
    return [im.crop((x0 + 4, y0 + 4, x1 - 4, y1 - 4)) for y0, y1 in trechos(a.mean(1) > .4) for x0, x1 in trechos(a.mean(0) > .4)]


pintura = lambda im, nome: guardar(ImageOps.fit(im, (LARG, round(LARG * 1.355)), Image.LANCZOS), 'fe-' + nome)


def borda(quais, quad):
    """A borda numa máscara só: a faixa, os leques que nascem dela e os cantos pequenos com furo. u = 1% da largura."""
    u = LARG * 3 / 100; W = LARG * 3; H = W if quad else W * 4 // 3; h = H / u
    yy, xx = np.mgrid[0:H, 0:W] / u; b = 4.2
    leque = lambda dx, dy, rx, ry, n: ((np.clip(dx, 0, None) / rx) ** n + (np.clip(dy, 0, None) / ry) ** n) < 1
    esq, dir_, topo, pe = xx - b, 100 - b - xx, yy - b, h - b - yy
    pequeno = lambda dx, dy: leque(dx, dy, 10.5, 10.5, 2)
    m = (esq < 0) | (dir_ < 0) | (topo < 0) | (pe < 0) | pequeno(dir_, topo) | pequeno(esq, pe)
    m |= pequeno(esq, topo) if quais == 'a' else leque(esq, topo, 32.5, 37.5, 2.7)
    m |= leque(dir_, pe, 25, 25, 2.6) if quais == 'n' else pequeno(dir_, pe)
    p = round(12 * u); r = round(9 * u / 3)  # curva larga onde o leque encontra a faixa: fechamento por disco, em 1/3 do tamanho
    g = cv2.resize(np.pad(m.astype('uint8') * 255, p, constant_values=255), None, fx=1 / 3, fy=1 / 3, interpolation=cv2.INTER_AREA)
    f = cv2.morphologyEx(np.pad((g > 127).astype('uint8'), r + 2, constant_values=1), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2))[r + 2:-r - 2, r + 2:-r - 2]
    m |= cv2.GaussianBlur(cv2.resize(f * 255., (W + 2 * p, H + 2 * p), interpolation=cv2.INTER_CUBIC), (0, 0), u * .5)[p:-p, p:-p] > 127
    d = nd.distance_transform_edt(~m) / u  # o fio de tinta acompanha a peça, por dentro
    tinta = (d > 0) & (d < 1.05)
    cheio = m | tinta
    furos = [(91, 9), (9, h - 9)] + ([(9, 9)] if quais == 'a' else []) + ([] if quais == 'n' else [(91, h - 9)])
    for cx, cy in furos:
        q = np.hypot(xx - cx, yy - cy); tinta |= q < 3.1; cheio &= q > 2.3
    q = np.hypot(np.clip(np.abs(xx - 50) - 45.5, 0, None), np.clip(np.abs(yy - h / 2) - h / 2 + 4.5, 0, None))  # canto redondo e contorno de fora
    beira = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, h - yy)); canto = (np.abs(xx - 50) > 45.5) & (np.abs(yy - h / 2) > h / 2 - 4.5)
    tinta |= (beira < 1) | (canto & (q > 3.5)); cheio |= tinta & (beira < 1.5); cheio &= ~(canto & (q > 4.5))
    o = np.dstack([np.where(tinta[..., None], TINTA, CREME), cheio * 255]).astype('uint8')
    guardar(Image.fromarray(o, 'RGBA').resize((LARG, round(LARG * h / 100)), Image.LANCZOS), f"fe-borda-{quais}{'-q' if quad else ''}", quality=90)


def numeros():
    im = np.asarray(Image.open(REF / 'numeros-novo.jpeg').convert('L')).astype('float32'); m = im < 236
    y0, y1 = trechos(m.mean(1) > .02, 150)[2]; xs = trechos(m[y0:y1].any(0), 20); print('números', xs)
    if len(xs) == 12: xs[10:] = [(xs[10][0], xs[11][1])]  # o + e o 2
    assert len(xs) == 11, xs
    u = LARG / 100; cw, ch = round(CEL_L * u), round(CEL_A * u); t = Image.new('RGBA', (cw * 11, ch * 4)); z = 4
    rgb = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]
    for col, (x0, x1) in enumerate(xs):
        g = im[y0 - 6:y1 + 6, x0 - 6:x1 + 6]; rot, _ = nd.label(g > 247); area = np.bincount(rot.ravel())
        s = ~nd.binary_propagation((rot > 0) & (area[rot] > 600), mask=g > 170)  # fora do número só o branco liso, até a tinta: o vidro claro tem manchas quase brancas
        ys = np.flatnonzero(s.any(1)); g, s = g[ys[0]:ys[-1] + 1], s[ys[0]:ys[-1] + 1]
        alt = 29 if col < 10 else 29 * min(1, 27 / (29 * g.shape[1] / g.shape[0])); f = alt * u * z / g.shape[0]
        g = cv2.resize(g, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); s = cv2.resize(s * 255., (g.shape[1], g.shape[0]), interpolation=cv2.INTER_AREA) > 127
        H, W = ch * z, cw * z; G, S = np.full((H, W), 255., 'float32'), np.zeros((H, W), bool); y, x = (H - g.shape[0]) // 2, (W - g.shape[1]) // 2
        G[y:y + g.shape[0], x:x + g.shape[1]] = g; S[y:y + g.shape[0], x:x + g.shape[1]] = s
        fora = nd.distance_transform_edt(~S) < .4 * u * z; dentro = nd.distance_transform_edt(S) > .55 * u * z
        for lin, fam in enumerate('RYGB'):
            c = [rgb(v) for v in VIDRO[fam]]
            cor = np.where((G > 195)[..., None], c[0], np.where((G > 146)[..., None], c[1], np.where((G > 90)[..., None], c[2], TINTA)))
            o = np.dstack([np.where(dentro[..., None], cor, TINTA), fora * 255]).astype('uint8')
            t.paste(Image.fromarray(o, 'RGBA').resize((cw, ch), Image.LANCZOS), (col * cw, lin * ch))
    guardar(t, 'fe-numeros', quality=88)


def simbolos():
    for sai, arq, i, n in (('a', '13-simbolos-novo.jpeg', 0, 5), ('b', '13-simbolos-novo.jpeg', 4, 5), ('c', '13-simbolos-novo.jpeg', 2, 5), ('d', 'simbolo-festa-novo.jpeg', 3, 4)):
        s = Image.open(REF / arq).convert('L'); l = s.width // n
        m = np.clip((210 - np.asarray(s.crop((i * l, 0, (i + 1) * l, s.height))).astype(float)) * 1.6, 0, 255)
        ys, xs = np.nonzero(m > 100); m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; todos = [(sai, m)]
        if sai == 'b':  # a mesma vela sem a chama: só o corpo com o pavio, no mesmo lugar
            rot, _ = nd.label(m > 100); todos.append(('b2', m * nd.binary_dilation(rot == 1 + np.argmax(np.bincount(rot.ravel())[1:]), iterations=3)))
        for nome, q in todos:
            q = Image.fromarray(q.astype('uint8')); q.thumbnail((112, 112), Image.LANCZOS); f = Image.new('L', (112, 112)); f.paste(q, ((112 - q.width) // 2, (112 - q.height) // 2))
            Image.merge('RGBA', (*[Image.new('L', f.size)] * 3, f)).save(CARTAS / f'santo-{nome}.webp', lossless=True)


def verso():
    im = Image.open(REF / 'verso-novo.jpeg').convert('RGB'); a = np.asarray(im).astype(int)
    m = ~((a[..., 1] > 150) & (a[..., 0] < 120) & (a[..., 2] < 120)); xs, ys = np.flatnonzero(m.mean(0) > .4), np.flatnonzero(m.mean(1) > .4)
    im = im.crop((xs[0] + 4, ys[0] + 4, xs[-1] - 3, ys[-1] - 3)); a = np.asarray(im).astype(int); creme = np.median(a[:, 4:12].reshape(-1, 3), 0)
    m = np.abs(a - creme).max(2) > 60; xs, ys = np.flatnonzero(m.mean(0) > .3), np.flatnonzero(m.mean(1) > .3)
    o = Image.new('RGB', (420, 560), tuple(int(v) for v in creme)); o.paste(im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)).resize((380, 520), Image.LANCZOS), (20, 20))
    y, x = np.mgrid[0:2240, 0:1680] / 4; q = np.hypot(np.clip(np.abs(x - 210) - 184, 0, None), np.clip(np.abs(y - 280) - 254, 0, None))
    o.putalpha(Image.fromarray(((q < 26) * 255).astype('uint8')).resize((420, 560), Image.LANCZOS)); guardar(o, 'verso-fe')


def capa():  # sem o título: o nome é letra de verdade
    a = C.ler('capa-fe-novo'); rot, _ = nd.label(a.min(2) > 236); beira = np.unique(np.r_[rot[0], rot[-1], rot[:, 0], rot[:, -1]])
    m = nd.binary_opening(~nd.binary_dilation(np.isin(rot, beira[beira > 0]), iterations=2), iterations=3); rot, n = nd.label(m); m = rot == 1 + np.argmax(nd.sum_labels(m, rot, range(1, n + 1)))
    ys, xs = np.nonzero(m); x0, y0, lw, lh = xs.min(), ys.min(), np.ptp(xs), np.ptp(ys)
    x1, x2, y1, y2 = round(x0 + lw * .25), round(x0 + lw * .75), round(y0 + lh * .09), round(y0 + lh * .315)
    s = lambda v: nd.gaussian_filter1d(v, 30, axis=0, mode='nearest'); c, b = s(np.median(a[y1 - 6:y1, x1:x2], 0)), s(np.median(a[y2:y2 + 6, x1:x2], 0))
    v = np.linspace(0, 1, y2 - y1)[:, None, None]; g = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, (y2 - y1, x2 - x1)), 1.5)[..., None] * 3
    p = C.pena(y2 - y1, x2 - x1, 12, 'cbed'); a[y1:y2, x1:x2] = a[y1:y2, x1:x2] * (1 - p) + (c[None] * (1 - v) + b[None] * v + g) * p
    o = Image.fromarray(np.dstack([a.clip(0, 255), nd.gaussian_filter(m.astype(float), .8) * 255]).round().astype('uint8'), 'RGBA').crop((x0, y0, x0 + lw + 1, y0 + lh + 1))
    guardar(o.resize((round(o.width * 720 / o.height), 720), Image.LANCZOS), 'capa-fe', UI)


def campo():
    C.salvar(C.ler('campo-computador-vazia'), 'chao-fe-pc', (1920, 1080)); C.salvar(C.ler('campo-celular-vazia'), 'chao-fe-cel', (1080, 1920))
    C.salvar(C.ler('campo-celular')[400:2120, 0:1290], 'campo-mini-fe', (360, 480))
    im = C.ler('campo-objeto'); cx, W, H = C.O.caixas(im); sobe = 56  # lugar da madeira, em cima do gancho
    qs = [np.pad(C.O.limpa(im, *cx[i][:2], W, H, True), ((sobe, 0), (0, 0), (0, 0))) for i in range(16)]
    mad = C.verde('campo-pecas', 60, 1540, 1960, 340, True); h, w = mad.shape[:2]; print('madeira', w, h)
    e = 84 / h; mad = cv2.resize(mad, None, fx=e, fy=e, interpolation=cv2.INTER_AREA)[:, -round(W * .97):]  # a ponta esquerda fica fora da tela
    fundo = np.zeros_like(qs[0]); fundo[8:8 + mad.shape[0], :mad.shape[1]] = mad.clip(0, 255)
    lg = 260; al = round(lg * (H + sobe) / W); px = lambda q: Image.fromarray(q, 'RGBA').resize((lg, al), Image.LANCZOS)
    t = Image.new('RGBA', (lg * 15, al))
    for i, q in enumerate(qs[1:]): t.paste(px(q), (i * lg, 0))
    guardar(t, 'fx-fe', MESA); guardar(Image.fromarray(np.hstack([fundo, qs[0]]), 'RGBA'), 'obj-fe', MESA, quality=86); print('r', al / lg)
    C.salvar(C.quadrada(C.verde('campo-pecas', 560, 140, 920, 920, True)), 'tampa-fe', (256, 256), 86, UI)
    C.linha(C.verde('campo-pecas', 60, 1180, 1960, 170, True), 'linha-fe', 50)


if __name__ == '__main__':
    for folha, nomes in FOLHAS.items():
        p = paineis(f'{folha}-novo.jpeg'); assert len(p) == len(nomes.split()), (folha, len(p))
        for n, im in zip(nomes.split(), p):
            if n != '-': pintura(im, n)
    pintura(Image.open(REF / '05b-castical-novo.jpeg').convert('RGB'), 'Y5')
    for folha, nome in (('14-pular', 'pular'), ('15-comprar', 'mais')):
        for f, im in zip('RYBG', paineis(f'{folha}-novo.jpeg'), strict=True): pintura(im, f'{nome}-{f}')
    for folha, nome in (('16-coringa', 'coringa'), ('17-limpar', 'limpar'), ('18-pedra', 'pedra')): pintura(Image.open(REF / f'{folha}-novo.jpeg').convert('RGB'), nome)
    for quais in 'npa':
        for quad in (False, True): borda(quais, quad)
    numeros(); simbolos(); verso(); capa(); campo()
