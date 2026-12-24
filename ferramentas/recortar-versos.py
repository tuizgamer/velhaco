"""Versos das cartas (referencias-design/versos/): 4 por folha sobre verde, ou um arquivo inteiro. Saem em 3:4, com a mesma borda creme e canto redondo."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
SAI = RAIZ / 'src/arte/cartas'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/versos'  # fora do git: numa worktree, passe a pasta
L, A, BORDA = 420, 560, 20
FOLHAS = {
    'versos-1b-novo.jpeg': 'classico noite roda cume',
    'versos-2-novo.jpeg': 'cordel azulejo luto risco',
    'versos-3-novo.jpeg': 'mono num caos -',
    'versos-4-novo.jpeg': 'fauna espaco pitaco -',
    'versos-5-novo.jpeg': 'chita bandeirinhas calcadao sanfona',
    'versos-6-novo.jpeg': 'catavento piao carrossel lampiao',
    'versos-7-novo.jpeg': 'caju fuxico boi tampinhas',
}
SOLTOS = {'losango': 'losango-limpo.png', 'carranca': 'v-carranca-2-novo.jpeg'}


def cartas(im):
    a = np.asarray(im).astype(int)
    fora = (a[..., 1] > 170) & (a[..., 0] < 110) & (a[..., 2] < 110)
    h, w = fora.shape
    for y0, y1 in ((0, h // 2), (h // 2, h)):
        for x0, x1 in ((0, w // 2), (w // 2, w)):
            m = ~fora[y0:y1, x0:x1]
            xs, ys = np.where(m.mean(0) > .5)[0], np.where(m.mean(1) > .5)[0]
            yield im.crop((x0 + xs[0] + 3, y0 + ys[0] + 3, x0 + xs[-1] - 2, y0 + ys[-1] - 2))


def salvar(im, nome):
    """Acha o desenho dentro da borda creme e o recentra com BORDA igual nos 4 lados."""
    a = np.asarray(im).astype(int)
    creme = np.median(a[:, 4:12].reshape(-1, 3), 0)
    m = np.abs(a - creme).max(2) > 60
    xs, ys = np.where(m.mean(0) > .3)[0], np.where(m.mean(1) > .3)[0]
    dentro = im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
    print(nome, im.size, 'bordas', xs[0], im.width - xs[-1] - 1, ys[0], im.height - ys[-1] - 1, 'razão', round(dentro.width / dentro.height, 3))
    c = Image.new('RGB', (L, A), tuple(int(v) for v in creme))
    c.paste(dentro.resize((L - 2 * BORDA, A - 2 * BORDA), Image.LANCZOS), (BORDA, BORDA))
    k = Image.new('L', (L * 4, A * 4), 0)
    ImageDraw.Draw(k).rounded_rectangle((0, 0, L * 4 - 1, A * 4 - 1), 26 * 4, fill=255)
    c.putalpha(k.resize((L, A), Image.LANCZOS))
    c.save(SAI / f'verso-{nome}.webp', quality=82, method=6)


for arq, nomes in FOLHAS.items():
    for im, nome in zip(cartas(Image.open(REF / arq).convert('RGB')), nomes.split()):
        if nome != '-':
            salvar(im, nome)
for nome, arq in SOLTOS.items():
    salvar(Image.open(REF / arq).convert('RGB'), nome)
