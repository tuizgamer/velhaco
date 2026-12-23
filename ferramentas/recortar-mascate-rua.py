"""Recorta o Mascate das imagens aprovadas (referencias-design/campo-ideias/ms4-*): os fundos (cenas vazias), o cavalete (para esticar no
celular alto) e as peças soltas, tiradas da diferença entre a tela pronta e a vazia. Imprime a caixa de cada tampinha em % da cena
(os números de src/estilo/cavalete.css). Uso: python ferramentas/recortar-mascate-rua.py   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / 'src/arte'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta


def ler(nome):
    return np.asarray(Image.open(REF / nome).convert('RGB')).astype('float32')


def salvar(a, nome, escala, q=90):
    im = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    im.save(ARTE / nome, quality=q, method=6)
    print(f'{nome}: {im.size} {(ARTE / nome).stat().st_size / 1024:.1f} KB')


CEL, CELV = ler('ms4-celular-novo.jpeg'), ler('ms4-celular-vazia-novo.jpeg')
PC, PCV = ler('ms4-computador-novo.jpeg'), ler('ms4-computador-vazia-novo.jpeg')
KC, KP = 1080 / CEL.shape[1], 1920 / PC.shape[1]
salvar(CELV, 'mesa/mascate-cel.webp', KC, 92)  # abaixo disso o degradê do céu vira blocos
salvar(PCV, 'mesa/mascate-pc.webp', KP, 92)


def mascara(forma, desenho):
    m = np.zeros(forma, 'uint8')
    desenho(m)
    return m


def poligono(m, pontos):
    cv2.fillPoly(m, [np.array(pontos, 'int32')], 255, cv2.LINE_AA)


# cavalete: a moldura, as travessas e as pernas da cena vazia do celular (o chão entre as pernas fica transparente)
D = 1512 / 1449  # pontos medidos na imagem exibida em 1449 de largura
cav = [(round(x * D), round(y * D)) for x, y in [(162, 1479), (1285, 1477), (1299, 2338), (1246, 2338), (1243, 2266), (1192, 2266), (1190, 2296), (1141, 2296), (1139, 2266), (311, 2266), (309, 2296), (256, 2296), (254, 2266), (216, 2266), (213, 2338), (150, 2338)]]
alfa = mascara(CELV.shape[:2], lambda m: poligono(m, cav))
x, y, w, h = cv2.boundingRect((alfa > 0).astype('uint8'))
salvar(np.dstack([CELV, alfa])[y:y + h, x:x + w], 'mesa/cavalete.webp', KC, 92)
print('cavalete', [round(v, 2) for v in (x / 15.12, y / 26.88, w / 15.12, h / 26.88)], (w * KC, h * KC))


def tampinha(nome, pronta, vazia, k, cabo, no, pe, rotulo):
    """O que sai junto com a oferta: o cordão até a asa (cabo), o nó sobre a tampa (no), o cordão de baixo (pe) e a etiqueta sem letra."""
    H, W = pronta.shape[:2]
    m = mascara((H, W), lambda m: (cv2.polylines(m, [np.array(cabo, 'int32')], False, 255, 17, cv2.LINE_AA),
                                   cv2.ellipse(m, no, (24, 19), 0, 0, 360, 255, -1, cv2.LINE_AA),
                                   cv2.polylines(m, [np.array(pe, 'int32')], False, 255, 17, cv2.LINE_AA)))
    x0, y0 = np.min(rotulo, 0) - 4
    x1, y1 = np.max(rotulo, 0) + 5
    etq = mascara((y1 - y0, x1 - x0), lambda m: poligono(m, [(x - x0, y - y0) for x, y in rotulo]))
    bx, by, bw, bh = cv2.boundingRect((etq > 0).astype('uint8'))
    m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], etq)
    img = pronta.copy()
    reg = img[y0:y1, x0:x1].astype('uint8')
    luz = reg.mean(2)
    letra = ((luz > 105) if luz[etq > 0].mean() < 120 else (luz < 175)) & (cv2.erode(etq, np.ones((31, 31), 'uint8')) > 0)
    letra[:by + 42] = 0  # o furo e o cordão ficam
    img[y0:y1, x0:x1] = cv2.inpaint(reg, cv2.dilate(letra.astype('uint8'), np.ones((9, 9), 'uint8')), 7, cv2.INPAINT_TELEA)
    x, y, w, h = cv2.boundingRect((m > 0).astype('uint8'))
    salvar(np.dstack([img, m])[y:y + h, x:x + w], f'ui/{nome}.webp', k)
    pc = lambda v, t: round(v / t * 100, 2)
    return [pc(x, W), pc(y, H), pc(w, W), pc(h, H)], [pc(x0 + bx, W), pc(y0 + by, H), pc(bw, W), pc(bh, H)], (x, y, w, h), (x0 + bx, y0 + by, bw, bh)


# cordões e etiquetas, em pixels da imagem. Tampa: centro e diâmetro (o da borda dentada com o contorno)
SLOTS = {
    'c': (CEL, CELV, KC, 212, [
        (((222, 930), (220, 1066)), (220, 1071), ((220, 1282), (220, 1326)), [(145, 1318), (296, 1314), (297, 1410), (145, 1413)], (220, 1182)),
        (((455, 996), (454, 1140)), (453, 1146), ((454, 1355), (454, 1408)), [(377, 1396), (530, 1391), (531, 1487), (380, 1491)], (456, 1256)),
        (((1058, 992), (1058, 1138)), (1058, 1143), ((1060, 1355), (1060, 1402)), [(985, 1388), (1135, 1385), (1136, 1481), (985, 1485)], (1060, 1254)),
        (((1287, 928), (1292, 1066)), (1291, 1072), ((1294, 1282), (1294, 1330)), [(1194, 1315), (1392, 1312), (1394, 1474), (1196, 1476)], (1294, 1182))]),
    'p': (PC, PCV, KP, 197, [
        (((330, 522), (320, 517), (312, 529), (307, 558), (306, 670)), (307, 686), ((309, 876), (309, 926)), [(239, 914), (379, 911), (380, 999), (241, 1000)], (307, 787)),
        (((544, 594), (535, 590), (529, 601), (527, 624), (530, 690), (532, 764)), (533, 778), ((531, 968), (531, 1010)), [(460, 1005), (601, 1002), (603, 1090), (461, 1092)], (532, 880)),
        (((1158, 598), (1151, 590), (1143, 593), (1147, 600), (1157, 615), (1159, 690), (1159, 760)), (1157, 771), ((1159, 960), (1159, 1006)), [(1091, 996), (1231, 994), (1232, 1082), (1092, 1085)], (1160, 872)),
        (((1360, 520), (1368, 522), (1372, 545), (1374, 660), (1372, 682)), (1372, 690), ((1374, 882), (1375, 928)), [(1283, 918), (1466, 916), (1468, 1066), (1284, 1068)], (1374, 795))])}
for s, (pronta, vazia, k, diam, lista) in SLOTS.items():
    H, W = pronta.shape[:2]
    for i, (cabo, no, pe, rotulo, (cx, cy)) in enumerate(lista, 1):
        caixa, etq, (x, y, w, h), (ex, ey, ew, eh) = tampinha(f'ms-{s}{i}', pronta, vazia, k, cabo, no, pe, rotulo)
        d = diam * 160 / 156  # a célula de tampas.webp tem 2 px de folga de cada lado
        x0, x1 = min(x, cx - d / 2), max(x + w, cx + d / 2)  # o botão: cordão, tampa e etiqueta
        pct = lambda a, b: round(a / b * 100, 2)
        print(f'{s}{i} botão x {pct(x0, W)} y {pct(y, H)} w {pct(x1 - x0, W)} h {pct(h, H)} | nele (%): arte {pct(x - x0, x1 - x0)} {pct(w, x1 - x0)} | tampa {pct(cx - d / 2 - x0, x1 - x0)} {pct(cy - d / 2 - y, h)} {pct(d, x1 - x0)} {pct(d, h)} | etiqueta {pct(ex - x0, x1 - x0)} {pct(ey - y, h)} {pct(ew, x1 - x0)} {pct(eh, h)}')


def solta(x0, y0, x1, y1, piso=12, faixa=60):
    """Peça de giz ou brilho: alfa pela diferença, cor sem o fundo."""
    a, b = CEL[y0:y1, x0:x1], CELV[y0:y1, x0:x1]
    alfa = np.clip((np.abs(a - b).max(2) - piso) / faixa, 0, 1)
    cor = (a - b * (1 - alfa[..., None])) / np.maximum(alfa, .05)[..., None]
    return np.dstack([np.clip(cor, 0, 255), alfa * 255])


# o círculo de giz da seleção: a coroa em volta da tampa, sem os cordões (o trecho coberto por eles é copiado de outro ângulo)
cx, cy, r = 456, 1253, 156
anel = solta(cx - r, cy - r, cx + r, cy + r, 8, 110)
yy, xx = np.mgrid[-r:r, -r:r] + .5
raio, ang = np.hypot(xx, yy), np.degrees(np.arctan2(yy, xx))
tapa = (np.abs((ang + 90 + 180) % 360 - 180) < 9) | (np.abs((ang - 90 + 180) % 360 - 180) < 9)
gira = cv2.warpAffine(anel, cv2.getRotationMatrix2D((r - .5, r - .5), 24, 1), (2 * r, 2 * r))
anel[tapa] = gira[tapa]
anel[..., 3] *= np.clip((raio - 110) / 6, 0, 1) * np.clip((r - raio) / 10, 0, 1)
salvar(anel, 'ui/ms-anel.webp', KC)

salvar(solta(683, 2150, 833, 2292), 'ui/ms-vaga.webp', KC)
salvar(solta(272, 2028, 1236, 2068), 'ui/ms-fio.webp', KC)
salvar(solta(100, 152, 196, 236), 'ui/ms-menu.webp', KC)


def tabua(nome, caixa, limpo, brilho=0):
    """Tábua sem letra: as duas pontas como estão e, no meio, um trecho limpo esticado (o veio é deitado)."""
    x0, y0, x1, y1 = caixa
    esq, (a, b), dir_ = limpo
    q = solta(x0 - brilho, y0 - brilho, x1 + brilho, y1 + brilho, 8, 90) if brilho else np.zeros((y1 - y0, x1 - x0, 4), 'float32')
    dentro = CEL[y0:y1, x0:x1].copy()
    meio = cv2.resize(dentro[:, a - x0:b - x0], (dir_ - esq, y1 - y0), interpolation=cv2.INTER_LINEAR)
    dentro[:, esq - x0:dir_ - x0] = meio
    m = np.zeros(dentro.shape[:2], 'uint8')
    cv2.rectangle(m, (12, 0), (m.shape[1] - 13, m.shape[0] - 1), 255, -1)
    cv2.rectangle(m, (0, 12), (m.shape[1] - 1, m.shape[0] - 13), 255, -1)
    for px in (12, m.shape[1] - 13):
        for py in (12, m.shape[0] - 13):
            cv2.circle(m, (px, py), 12, 255, -1, cv2.LINE_AA)
    al = m[..., None] / 255
    q[brilho:brilho + y1 - y0, brilho:brilho + x1 - x0] = q[brilho:brilho + y1 - y0, brilho:brilho + x1 - x0] * (1 - al) + np.dstack([dentro, m]) * al
    salvar(q, f'ui/{nome}.webp', KC)


tabua('ms-tabua-rer', (83, 2466, 740, 2618), (148, (137, 153), 690), 0)
tabua('ms-tabua-comprar', (484, 1897, 1026, 2003), (540, (522, 540), 975), 0)


def etiqueta(nome, fonte, largura):
    """Peça solta sobre magenta (também no furo e entre os cordões): o fundo e o halo viram transparência, o rosa sai da cor, corte rente."""
    p = ler(fonte)
    rosa = np.minimum(p[..., 0], p[..., 2]) - p[..., 1]
    alfa = np.clip((.6 - rosa / 235) / .5, 0, 1)
    alfa = cv2.erode(alfa, np.ones((5, 5), 'uint8'))  # a beirada misturada fica de fora; o contorno escuro é bem mais grosso
    p[..., [0, 2]] -= np.maximum(rosa, 0)[..., None]  # papel e corda nunca têm azul acima do verde
    im = Image.fromarray(np.dstack([p, alfa * 255]).clip(0, 255).round().astype('uint8'))
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    im.save(ARTE / f'ui/{nome}.webp', quality=90, method=6)
    print(f'{nome}: {im.size} {(ARTE / f"ui/{nome}.webp").stat().st_size / 1024:.1f} KB')


etiqueta('ms-etq', 'ms-etiqueta-grande-novo.jpeg', 900)
etiqueta('ms-rer', 'ms-etiqueta-rerrolar-novo.jpeg', 260)
