"""Pitaco do menu: recorta só a ave de referencias-design/telas-fora-da-partida/pitaco-segurando-carta.jpeg (fundo verde).
A carta sai do recorte: no jogo ela é o verso de verdade, com o lacre da Velha, presa entre as duas partes do bico (menu.css, .pr-c). Rodar na raiz: python ferramentas/recortar-pitaco.py"""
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
ave = Image.fromarray(np.dstack([rgb, alfa * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
caixa = ave.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()

# camada de trás (gralha-tras): o que fica atrás da carta (a parte de baixo do bico) e atrás do barbante (o rabo)
def mascara(ps):
    m = Image.new('L', (W * S, H * S)); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in ps], 255)
    return m.resize((W, H), Image.LANCZOS)
nada = Image.new('RGBA', (W, H))
# o rabo sai da ave rente às penas claras e desce ANG graus, para cruzar o barbante; um remendo preto fecha o vão embaixo da asa
ANG, QUADRIL = 20, (1690, 1060)
corte = mascara([(1768, 1008), (1700, 992), (1674, 1002), (1712, 1045), (1758, 1083), (1775, 1120), (1740, 1140), (1650, 1140), (1597, 1127), (1700, 1450), (2304, 1450), (2304, 1060), (1885, 1052), (1830, 1034)])
# (o rabo é outra camada: as folhas de quadros, no fim do arquivo)
tras = Image.composite(Image.new('RGBA', (W, H), (8, 8, 10, 255)), nada, mascara([(1660, 985), (1762, 1002), (1790, 1090), (1770, 1190), (1660, 1180), (1640, 1135)]))
frente = Image.composite(nada, ave, corte)
# o bico de baixo vem do Pitaco anterior (bico fechado), na mesma pose e em escala 1,6365: a carta escondia essa parte
ref = Image.open('referencias-design/telas-fora-da-partida/ref-pitaco-no-fio.png').convert('RGB')
r = np.asarray(ref).astype(np.float32)
v = r[..., 1] - np.maximum(r[..., 0], r[..., 2]); al = (1 - v / 140).clip(0, 1); al[al < .12] = 0
r[..., 1] = np.minimum(r[..., 1], np.maximum(r[..., 0], r[..., 2]))
bico = Image.fromarray(np.dstack([r, al * 255]).astype(np.uint8), 'RGBA').transform((W, H), Image.AFFINE, (1 / 1.63653, 0, -308.175 / 1.63653, 0, 1 / 1.63653, -.621 / 1.63653), Image.BICUBIC)
K = lambda ps: [((40 + x / 4) * 1.63653 + 308.175, (200 + y / 4) * 1.63653 + .621) for x, y in ps]  # medido num recorte 4x do ref
bico = Image.composite(bico, nada, mascara(K([(60, 860), (75, 910), (180, 882), (280, 842), (372, 797), (430, 760), (484, 727), (540, 744), (600, 758), (660, 795), (712, 850), (740, 910), (800, 910), (900, 600), (660, 480), (400, 600)])))
tras.alpha_composite(bico)

for nome, im in (('gralha-fio', frente), ('gralha-tras', tras)):
    im = im.crop(caixa)
    # reduz com o alfa multiplicado, para a borda não puxar a cor do fundo
    im = im.convert('RGBa').resize((640, round(640 * im.height / im.width)), Image.LANCZOS).convert('RGBA')
    im.save(f'src/arte/mesa/{nome}.webp', quality=88, method=6)
    print(nome, im.size)

# folhas de quadros (piscar e abrir o rabo), 4x4 cada: viram tiras de 16 quadros, na mesma escala da ave
def quadros(arq, x0, y0, passo, lado):
    f = Image.open(f'referencias-design/telas-fora-da-partida/{arq}').convert('RGB')
    for k in range(16):
        x, y = x0 + k % 4 * passo, y0 + k // 4 * passo
        yield np.asarray(f.crop((round(x), round(y), round(x) + lado, round(y) + lado))).astype(np.float32)
def encaixa(im, M):  # M leva o quadro à imagem-fonte: PIL pede a volta
    A = np.linalg.inv(np.array([*M, [0, 0, 1]]))
    return im.transform((W, H), Image.AFFINE, tuple(A[:2].ravel()), Image.BICUBIC)
def tira(nome, ims, cx):  # cx: a caixa do quadro na imagem-fonte
    e = 640 / (caixa[2] - caixa[0]); w, h = round((cx[2] - cx[0]) * e), round((cx[3] - cx[1]) * e)
    t = Image.new('RGBA', (w * 16, h))
    for k, im in enumerate(ims): t.paste(im.crop(cx).convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'), (w * k, 0))
    t.save(f'src/arte/mesa/{nome}.webp', quality=88, method=6)
    q = [100 * v for v in ((cx[0] - caixa[0]) / (caixa[2] - caixa[0]), (cx[1] - caixa[1]) / (caixa[3] - caixa[1]), (cx[2] - cx[0]) / (caixa[2] - caixa[0]), (cx[3] - cx[1]) / (caixa[3] - caixa[1]))]
    print(nome, t.size, 'left top width height % (menu.css):', [round(v, 2) for v in q])

olho = (622, 300, 822, 500)
borda = Image.new('L', (W, H)); ImageDraw.Draw(borda).ellipse((632, 310, 812, 490), 255); borda = borda.filter(ImageFilter.GaussianBlur(5))
def olhos():
    for q in quadros('pitaco-piscar-novo.jpeg', 54, 53, 498.7, 445):
        im = encaixa(Image.fromarray(q.astype(np.uint8)).convert('RGBA'), [[1.722, .189, 314.2], [-.189, 1.722, 120.8]]); im.putalpha(borda); yield im
tira('gralha-olho', olhos(), olho)

# do quadro do rabo à fonte: ponta (405,338) -> (2190,1310) e canto (250,378) -> (1855,1372); depois gira ANG em torno do quadril
g = lambda z, ang: z * np.exp(1j * np.radians(ang))
f = complex(2190 - 1855, 1310 - 1372) / complex(405 - 250, 338 - 378); z0 = complex(2190, 1310) - f * complex(405, 338)
c = complex(*QUADRIL); f, z0 = g(f, ANG), g(z0 - c, ANG) + c
def rabos():
    for q in quadros('pitaco-rabo-novo.jpeg', 33, 33, 508.3, 457):
        v = q[..., 1] - np.maximum(q[..., 0], q[..., 2]); al = (1 - v / 110).clip(0, 1); al[al < .12] = 0
        q[..., 1] = np.minimum(q[..., 1], np.maximum(q[..., 0], q[..., 2]))
        q = ((q - 34) * 1.12).clip(8, 235)  # o preto e o creme do resto da ave
        im = Image.fromarray(np.dstack([q, al * 255]).astype(np.uint8), 'RGBA')
        d = ImageDraw.Draw(im); d.polygon([(100, 100), (182, 180), (180, 212), (128, 208), (90, 180)], (8, 8, 10, 255)); d.polygon([(0, 0), (150, 0), (150, 150), (118, 178), (112, 240), (0, 260)], (0, 0, 0, 0))
        yield encaixa(im, [[f.real, -f.imag, z0.real], [f.imag, f.real, z0.imag]])
R = list(rabos())
cx = [im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox() for im in R]
tira('gralha-rabo', R, (min(b[0] for b in cx) - 4, min(b[1] for b in cx) - 4, max(b[2] for b in cx) + 4, max(b[3] for b in cx) + 4))
