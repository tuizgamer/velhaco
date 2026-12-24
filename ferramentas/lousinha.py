"""Lousinha do placar (VEL-148): a moldura do cavalete aprovado, sem as pernas e com a travessa de baixo inteira, e o grão que deixa a letra com cara de giz.
Uso: python ferramentas/lousinha.py  ->  src/arte/ui/lousinha.webp e src/arte/ui/giz-grao.webp"""
import numpy as np
from PIL import Image, ImageChops, ImageFilter

UI = 'src/arte/ui/'
MEIO = 287
cav = Image.open('src/arte/mesa/cavalete.webp').convert('RGBA')
W, H = cav.width, MEIO * 2
topo = cav.crop((0, 0, W, MEIO))
# os lados alargam para baixo: espelhar a metade de cima fecha a moldura sem emenda
r, g, b, a = topo.transpose(Image.FLIP_TOP_BOTTOM).split()
sombra = Image.linear_gradient('L').resize((W, MEIO)).point(lambda v: 255 - v * 36 // 255)  # a luz vem de cima
baixo = Image.merge('RGBA', [ImageChops.multiply(c, sombra) for c in (r, g, b)] + [a])
out = Image.new('RGBA', (W, H))
out.paste(topo, (0, 0))
out.paste(baixo, (0, MEIO))
out.save(UI + 'lousinha.webp', quality=88, method=6)

rng = np.random.default_rng(7)
n = Image.fromarray((rng.random((256, 256)) * 255).astype('uint8'))
n = ImageChops.offset(n, 128, 128).filter(ImageFilter.GaussianBlur(.75))
v = np.asarray(n).astype(float)
v = (v - v.mean()) / v.std()
alfa = np.clip(1.3 + v * .5, .4, 1)  # furinhos do quadro que o giz não cobre
Image.merge('RGBA', [Image.new('L', (256, 256), 255)] * 3 + [Image.fromarray((alfa * 255).astype('uint8'))]).save(UI + 'giz-grao.webp', quality=70, method=6)
print(out.size)
