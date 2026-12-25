"""Cenas maiores para tablet (referencias-design/campo-ideias/tablets/guia-*.jpeg, VEL-166): a mesma pintura do celular (em pé, 4:5) ou do computador
(deitado, 5:4), continuada até a borda. A cena de sempre ocupa o meio, em 1512/2150 da imagem, e fica por cima (src/estilo/tablet.css).
Uso: python ferramentas/recortar-tablets.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias/tablets'  # fora do git: numa worktree, passe a pasta

for nome in ['mapa-em-pe', 'mascate-em-pe', 'fim-em-pe', 'lousa-em-pe', 'risca-em-pe', 'mapa-deitado', 'mascate-deitado', 'fim-deitado', 'lousa-deitado', 'evento-deitado']:
    im = Image.open(REF / f'guia-{nome}.jpeg').convert('RGB').resize((1536, 1920) if nome.endswith('em-pe') else (1920, 1536), Image.LANCZOS)
    if nome == 'risca-em-pe':  # só o topo, esfumado embaixo, com as medidas de recortar-risca.py (780 e 1100 em 2688)
        topo = np.asarray(im)[:round(1100 / 1.4)]
        a = np.clip((1100 - np.arange(len(topo)) * 1.4) / 320, 0, 1) * 255
        im = Image.fromarray(np.dstack([topo, np.repeat(a.astype('uint8')[:, None], im.width, 1)]))
    para = RAIZ / 'src/arte/mesa' / f'tb-{nome}.webp'
    im.save(para, quality=86, method=6)
    print(f'{para.name}: {im.size} {para.stat().st_size / 1024:.0f} KB')

# Vitória em pé: no celular a asa do Pitaco acaba na beira da cena. A ponta vem do Pitaco do computador, que é o mesmo desenho (alinhado por pontos em comum)
PONTA = [(1470, 691), (1510, 668), (1546, 643), (1578, 625), (1584, 626), (1584, 630), (1578, 647), (1566, 664), (1550, 679), (1570, 670), (1617, 658), (1619, 660), (1619, 665),
         (1608, 681), (1592, 694), (1570, 705), (1556, 710), (1582, 708), (1613, 707), (1615, 710), (1610, 719), (1594, 731), (1570, 739), (1556, 740), (1592, 744), (1596, 749),
         (1590, 757), (1570, 765), (1550, 767), (1570, 775), (1572, 781), (1564, 788), (1548, 793), (1537, 793), (1545, 800), (1546, 806), (1538, 814), (1516, 815), (1518, 824),
         (1517, 831), (1510, 835), (1490, 835), (1470, 860)]
cel, pc = [np.asarray(Image.open(REF.parent / f'fm1-vitoria-{n}.jpeg').convert('RGB')) for n in ('novo', 'computador')]
sift = cv2.SIFT_create(4000)


def pontos(im, x0, y0, x1, y1):
    m = np.zeros(im.shape[:2], 'uint8')
    m[y0:y1, x0:x1] = 255
    return sift.detectAndCompute(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), m)


(kc, dc), (kp, dp) = pontos(cel, 1000, 560, 1512, 1060), pontos(pc, 950, 480, 1540, 960)
pares = [a for a, b in cv2.BFMatcher().knnMatch(dp, dc, k=2) if a.distance < .75 * b.distance]
M, _ = cv2.estimateAffinePartial2D(np.float32([kp[a.queryIdx].pt for a in pares]), np.float32([kc[a.trainIdx].pt for a in pares]), ransacReprojThreshold=4)
M[0, 2] += 319  # a cena começa em 319 na imagem de 2150
asa = Image.fromarray(cv2.warpAffine(pc, M, (2150, 2688), flags=cv2.INTER_CUBIC))
masc = Image.new('L', asa.size)
ImageDraw.Draw(masc).polygon([(x + 319, y) for x, y in PONTA], fill=255)
fundo = Image.open(REF / 'guia-fim-em-pe.jpeg').convert('RGB').resize(asa.size, Image.LANCZOS)
fundo.paste(asa, (0, 0), masc.filter(ImageFilter.GaussianBlur(1)))
fundo.resize((1536, 1920), Image.LANCZOS).save(RAIZ / 'src/arte/mesa/tb-fim-vitoria-em-pe.webp', quality=86, method=6)
