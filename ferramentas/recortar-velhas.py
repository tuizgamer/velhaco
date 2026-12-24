"""O chão de cada Velha (referencias-design/campo-ideias/vl-*, dr3-4-vazia e a sombra dr3-5): o objeto dela sai do fundo e vira peça solta.
O contorno é um polígono marcado à mão e acertado pelo GrabCut; o fundo debaixo do objeto vem de outra imagem alinhada onde a pedra está
livre (no computador a 01e; no celular a 01c), com o tom acertado ao da imagem. Imprime a caixa de cada peça
em % da imagem (números de src/estilo/campo-velhas.css).
Uso: python ferramentas/recortar-velhas.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / 'src/arte/mesa'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta
K = 1920 / 2688  # computador; no celular é 1080 / 1512, o mesmo número
VELHAS = 'gelo reta eclipse pressa ladra desbotada'.split()


def ler(nome):
    return np.asarray(Image.open(REF / f'{nome}.jpeg').convert('RGB')).astype('float32')


def salvar(a, nome, q=85, maximo=None):
    im = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
    while True:
        im.save(ARTE / nome, quality=q, method=6)
        kb = (ARTE / nome).stat().st_size / 1024
        if not maximo or kb <= maximo:
            break
        q -= 3
    print(f'{nome}: {im.size} q{q} {kb:.0f} KB')


def p(txt, dx=0, dy=0):
    return np.array([par.split(',') for par in txt.split()], 'int32') + (dx, dy)


# contornos em pixels da imagem gerada: (partes, buracos). Computador 2688 x 1512, a partir de x = 700
def pc(*partes, furos=()):
    return [p(t, 700) for t in partes], [p(t, 700) for t in furos]


def cel(*partes, furos=()):  # celular 1512 x 2688, contados a partir de y = 200
    return [p(t, 0, 200) for t in partes], [p(t, 0, 200) for t in furos]


PC = {
    'risca': pc('72,62 110,20 140,-9 340,-9 398,12 410,62 388,68 388,96 340,95 300,110 225,128 190,162 165,168 140,140 120,105 75,75'),
    'gelo': pc('120,5 150,-9 185,12 200,30 215,-9 370,-9 390,30 400,95 470,135 520,110 540,140 505,168 465,192 420,194 380,202 340,224 300,230 255,224 208,196 183,160 173,110 178,72 152,58 122,35',
               furos=['148,6 180,14 194,44 170,42 148,22']),
    'reta': pc('128,-9 192,-9 242,74 338,-9 424,-9 246,150 232,157', '328,124 345,106 372,86 540,-9 614,-9 402,116 340,126'),
    'eclipse': pc('158,80 180,66 193,30 207,20 219,58 226,74 252,84 260,116 330,128 334,100 340,74 370,63 402,70 428,90 430,115 456,130 490,156 482,182 456,190 440,202 430,226 402,237 386,266 356,280 340,292 300,297 280,287 250,292 222,276 214,242 198,230 158,227 141,200 150,180 136,164 150,148 168,138 160,118 155,100',
                  '394,262 402,253 415,253 422,263 414,272 400,272'),
    'pressa': pc('246,68 268,43 280,39 281,30 296,30 298,41 318,40 340,16 372,18 408,34 428,70 427,97 446,99 446,128 447,162 425,167 408,152 414,190 410,232 397,267 372,292 340,302 329,305 332,332 317,334 310,307 260,297 232,277 214,263 188,276 179,265 203,243 194,215 196,173 208,133 234,103 268,90 285,87',
                 furos=['325,47 345,27 376,29 401,45 418,84 396,89 376,93 350,78 326,62']),
    'ladra': pc('220,-9 342,-9 346,40 312,62 302,102 297,167 275,178 260,162 264,132 242,176 226,207 194,210 190,192 180,202 158,204 148,190 138,176 112,174 116,150 130,132 112,132 110,116 140,88 165,62 190,38 214,23',
                '432,82 458,44 550,33 600,-9 800,-9 670,52 576,82 532,136 506,142 470,130 456,138 440,108 410,122 422,132 390,148 366,166 352,182 366,206 390,212 410,200 419,218 397,234 360,235 328,212 319,180 328,148 360,128 408,108'),
    'desbotada': pc('90,-9 556,-9 546,50 537,90 512,142 472,182 432,207 380,222 330,228 258,218 218,197 188,167 166,170 148,152 133,116 108,96 70,68 74,48 100,28 132,18 114,-9'),
}
CEL = {
    'gelo': cel('-9,238 30,246 55,260 75,243 110,226 150,220 202,233 242,258 270,298 284,343 292,366 330,363 354,363 371,385 364,402 332,408 308,427 292,447 252,448 227,473 180,485 118,481 78,468 43,432 23,392 20,345 -9,337',
                furos=['-9,262 20,267 36,280 31,301 10,302 -9,302']),
    'reta': cel('-9,210 201,131 209,141 23,622 -2,592 -9,510 108,226 -9,270', '277,168 282,172 276,232 112,612 80,599 240,213'),
    'eclipse': cel('20,325 53,298 62,266 73,260 82,298 112,310 119,345 122,353 152,360 160,373 188,365 193,320 222,303 230,292 240,303 272,318 280,344 302,354 333,390 327,408 297,410 294,442 272,447 267,462 272,497 250,503 215,497 200,518 168,518 138,500 108,503 78,498 72,468 48,458 13,442 7,410 6,388 28,378',
                   '243,483 252,477 268,478 272,487 262,494 248,494'),
    'pressa': cel('-9,168 20,153 37,149 40,133 57,136 57,150 74,148 79,128 110,117 152,123 197,148 207,189 222,213 231,222 218,236 228,260 220,292 199,293 186,278 192,320 190,362 177,402 151,428 121,448 96,453 94,480 79,485 70,458 30,453 -9,442',
                  furos=['86,150 110,131 150,137 184,154 195,194 166,204 141,194 121,188 101,169']),
    'ladra': cel('-9,214 25,188 49,173 59,143 75,132 86,144 100,128 113,128 119,143 140,137 157,144 152,165 162,174 172,180 167,201 132,236 152,255 157,276 126,292 101,312 86,333 60,348 41,382 20,393 -9,393',
                 '194,243 219,198 250,173 292,166 322,179 334,210 332,251 311,272 290,268 289,250 305,229 299,207 280,197 250,207 230,232 205,281 192,297 201,312 195,333 183,337 169,310 176,288',
                 '164,289 197,320 200,400 172,422 137,467 122,522 92,612 42,692 -9,740 -9,500 40,462 70,438 89,385 99,334 140,303'),
    'desbotada': cel('-9,78 60,83 122,103 173,139 218,199 241,260 243,320 228,392 202,453 162,503 111,538 50,555 -9,559'),
}


def recortar(img, partes, furos, folga=75):
    """Máscara do objeto (0/1) e a área pintada a refazer (objeto + sombra, que cai para baixo e para a direita)."""
    H, W = img.shape[:2]
    poli = np.zeros((H, W), 'uint8')
    for q in partes:
        cv2.fillPoly(poli, [q], 1)
    for q in furos:
        cv2.fillPoly(poli, [q], 0)
    elem = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
    fora, dentro = cv2.dilate(poli, elem), cv2.erode(poli, elem)
    m = np.full((H, W), cv2.GC_BGD, 'uint8')
    m[fora > 0] = cv2.GC_PR_BGD
    m[poli > 0] = cv2.GC_PR_FGD
    m[dentro > 0] = cv2.GC_FGD
    x, y, w, h = cv2.boundingRect(fora)
    x0, y0, x1, y1 = max(0, x - 40), max(0, y - 40), min(W, x + w + 40), min(H, y + h + 40)
    sub = m[y0:y1, x0:x1].copy()
    cv2.setRNGSeed(1)
    cv2.grabCut(img[y0:y1, x0:x1].astype('uint8'), sub, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    obj = np.zeros((H, W), 'uint8')
    obj[y0:y1, x0:x1] = np.isin(sub, (cv2.GC_FGD, cv2.GC_PR_FGD))
    obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    n, rot, st, _ = cv2.connectedComponentsWithStats(obj)
    obj = np.isin(rot, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 250]).astype('uint8')
    sombra = cv2.warpAffine(obj | poli, np.float32([[1, 0, folga // 2], [0, 1, folga * 2 // 3]]), (W, H))
    area = cv2.dilate(obj | poli | sombra, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (folga, folga)))
    return obj, area


def peca(img, obj, nome):
    alfa = cv2.GaussianBlur(cv2.erode(obj, np.ones((3, 3), 'uint8')).astype('float32'), (0, 0), .9)
    x, y, w, h = cv2.boundingRect((alfa > .02).astype('uint8'))
    salvar(np.dstack([img[y:y + h, x:x + w], alfa[y:y + h, x:x + w] * 255]), nome, 88)
    H, W = obj.shape
    print(f'  caixa % x={x / W * 100:.2f} y={y / H * 100:.2f} w={w / W * 100:.2f} h={h / H * 100:.2f}  razao {w}/{h}')


def clonar(img, area, doador):
    """Cola o doador na área por Poisson: a diferença de tom some a partir da beirada. A margem deixa a área encostar na borda."""
    m = 60
    tom = np.clip(doador + np.median((img - doador)[area == 0], 0), 0, 255)
    a, b = (cv2.copyMakeBorder(x.astype('uint8'), m, m, m, m, cv2.BORDER_REFLECT) for x in (img, tom))
    mask = cv2.copyMakeBorder(area * 255, m, m, m, m, cv2.BORDER_REPLICATE)
    fora = mask > 0
    fora[m:-m, m:-m] = False
    a[fora] = b[fora]  # além da borda vale o doador, senão o tom do próprio objeto vaza para dentro
    mask[:2] = mask[-2:] = 0
    mask[:, :2] = mask[:, -2:] = 0
    x, y, w, h = cv2.boundingRect(mask)
    r = cv2.seamlessClone(b, a, mask, (x + w // 2, y + h // 2), cv2.NORMAL_CLONE)
    return r[m:-m, m:-m].astype('float32')


SOLTAS = ('reta', 'ladra')  # os outros objetos vêm inteiros das folhas de quadros (recortar-chaleira.py e recortar-objetos.py)

# computador
limpo = ler('01e-rua-computador-vazia-novo')
for v in ['risca', *VELHAS]:
    img = ler('dr3-4-vazia-novo' if v == 'risca' else f'vl-{v}-computador-novo')
    obj, area = recortar(img, *PC[v])
    if v in SOLTAS:
        peca(img, obj, f'obj-{v}-pc.webp')
    fundo = clonar(img, area, limpo)
    if v == 'desbotada':  # o prendedor pintado embaixo do "?"
        pino = np.zeros_like(area)
        pino[25:200, 170:330] = 1
        fundo = clonar(fundo, pino, limpo)
    salvar(fundo, f'chao-{v}-pc.webp', 90, 200)
sombra = ler('dr3-5-vazia-novo')
salvar(sombra, 'chao-sombra-pc.webp', 90, 200)
Image.fromarray(sombra[:1460, 700:1795].astype('uint8')).resize((180, 240), Image.LANCZOS).save(ARTE / 'campo-mini.webp', quality=85, method=6)  # miniatura no Armazém

# celular: o doador é a 01c; onde ela tem o caixote de milho entra a própria pedra ao lado, espelhada (as juntas deitadas continuam)
vazio = ler('01c-chao-vazio-novo')
caixote = np.zeros(vazio.shape[:2], 'float32')
cv2.rectangle(caixote, (0, 255), (192, 755), 1, -1)
caixote = cv2.GaussianBlur(caixote, (0, 0), 6)[..., None]
espelho = vazio.copy()
espelho[:, :200] = vazio[:, 200:400][:, ::-1]
vazio = vazio * (1 - caixote) + espelho * caixote
for v in VELHAS:
    img = ler(f'vl-{v}-celular-novo')
    obj, area = recortar(img, *CEL[v], folga=45)
    if v in SOLTAS:
        peca(img, obj, f'obj-{v}-cel.webp')
    salvar(clonar(img, area, vazio), f'chao-{v}-cel.webp', 82, 200)

# a cova das tampinhas (ui/furo.webp, da rua) só como luz e sombra: talha o chão de qualquer Velha sem trazer a cor da rua
cova = np.asarray(Image.open(ARTE.parent / 'ui/furo.webp').convert('RGBA')).astype('float32')
luz = cova[..., :3].mean(2) / 98  # 98 = a pedra lisa em volta da cova
forca = np.clip(np.abs(1 - luz) * np.where(luz < 1, 1.25, 1.2), 0, .85) * cova[..., 3]
cor = np.where(luz[..., None] < 1, [10, 12, 18], [255, 240, 214])
Image.fromarray(np.dstack([cor, forca]).round().astype('uint8')).save(ARTE.parent / 'ui/furo-relevo.webp', quality=88, method=6)
