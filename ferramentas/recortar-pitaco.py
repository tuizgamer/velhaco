"""Pitaco do menu: recorta só a ave de referencias-design/telas-fora-da-partida/pitaco-segurando-carta.jpeg (fundo verde).
A carta sai do recorte: no jogo ela é o verso de verdade, com o lacre da Velha, presa atrás do bico (menu.css, .pr-c). Rodar na raiz: python ferramentas/recortar-pitaco.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

a = np.asarray(Image.open('referencias-design/telas-fora-da-partida/pitaco-segurando-carta.jpeg').convert('RGB')).astype(np.float32)
H, W = a.shape[:2]
# o quanto o verde passa dos outros dois canais: 0 na ave, ~150 no fundo
sobra = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
alfa = (1 - sobra / 140).clip(0, 1)
alfa[alfa < .12] = 0
# carta: o polígono dela, com folga por fora, menos o bico que passa na frente
S = 2
m = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(m)
pol = lambda ps, v: d.polygon([(x * S, y * S) for x, y in ps], v)
pol([(85, 740), (412, 628), (565, 580), (590, 590), (604, 634), (612, 660), (825, 1300), (780, 1365), (340, 1490), (300, 1460)], 255)
pol([(420, 560), (412, 635), (407, 664), (407, 688), (412, 696), (420, 693), (440, 672), (470, 646), (505, 623), (530, 607), (553, 591), (566, 588), (640, 560)], 0)
alfa *= 1 - np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
# tira o reflexo verde da borda
rgb = a.copy(); rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]))
im = Image.fromarray(np.dstack([rgb, alfa * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox())
print('proporção', im.size, round(im.width / im.height, 3))
# reduz com o alfa multiplicado, para a borda não puxar a cor do fundo
im = im.convert('RGBa').resize((640, round(640 * im.height / im.width)), Image.LANCZOS).convert('RGBA')
im.save('src/arte/mesa/gralha-fio.webp', quality=88, method=6)
