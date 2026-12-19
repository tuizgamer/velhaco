"""Recorta as peças da mesa, as poses da gralha e o fundo de madeira (referencias-design/, fora do git) para src/arte/mesa.
Uso: python ferramentas/recortar-mesa.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
REF, SAI = RAIZ / 'referencias-design', RAIZ / 'src/arte/mesa'
SAI.mkdir(parents=True, exist_ok=True)


def ler(nome):
    return np.asarray(Image.open(REF / nome).convert('RGB'))


def salvar(im, nome, lado, q=78):
    im = im.copy()
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(SAI / f'{nome}.webp', quality=q, alpha_quality=75, method=6)


def pecas(nome, tol):
    """Objetos da folha, da esquerda para a direita e de cima para baixo, sem o fundo que encosta na borda."""
    p = ler(nome).astype(int)
    fundo = np.median(p[:40].reshape(-1, 3), 0)
    perto = (np.abs(p - fundo).max(-1) < tol).astype('uint8')
    _, rot = cv2.connectedComponents(perto, connectivity=4)
    borda = np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))
    obj = (~np.isin(rot, borda[borda > 0])).astype('uint8')
    obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8'))
    n, rot, st, _ = cv2.connectedComponentsWithStats(obj, connectivity=8)
    out = []
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if a < 4000:
            continue
        m = cv2.erode((rot[y:y + h, x:x + w] == k).astype('uint8') * 255, np.ones((3, 3), 'uint8'))  # come a franja do fundo
        m = cv2.GaussianBlur(m, (3, 3), 0)
        out.append(((y + h // 2) // (p.shape[0] // 2), x, Image.fromarray(np.dstack([p[y:y + h, x:x + w].astype('uint8'), m]), 'RGBA')))
    return [im for *_, im in sorted(out, key=lambda v: v[:2])]


for folha, tol, nomes, lado in (
    ('v2_peca_carimbo.jpg', 26, ['carimbo', 'carimbo-bate', 'carimbo-seco', 'mancha'], 360),
    ('v2_peca_plaquinha.jpg', 70, ['placa', 'placa-acesa', 'placa-baixa', 'placa-baixa-acesa'], 900),
    ('v2_peca_saco.jpg', 70, ['saco-fitas', 'saco', 'saco-vazio', 'fita-creme', 'fita-latao', 'fita-indigo'], 360),
    ('v2_peca_tampinhas.jpg', 70, ['tampa-piao', 'tampa-sino', 'tampa-domino', 'tampa', 'tampa-avesso'], 220),
    ('v2_peca_bandeirinhas.jpg', 22, ['bandeira-creme-cai', 'bandeira-indigo-cai', 'pregador', 'bandeira-creme', 'bandeira-indigo'], 200),
    ('v2_peca_caixote.jpg', 70, ['caixote', 'caixote-meio', 'caixote-pouco', 'caixote-vazio'], 460),
    ('v2_peca_caderninho.jpg', 70, ['caderno', 'caderno-marcado', 'caderno-aberto'], 700),
    ('v2_gralha_poses.jpg', 22, ['gralha', 'gralha-pisca', 'gralha-dica', 'gralha-asas', 'gralha-triste', 'gralha-velha', 'gralha-loja', 'gralha-vai'], 620),
):
    achadas = pecas(folha, tol)
    print(folha, len(achadas), [im.size for im in achadas])
    if len(achadas) != len(nomes):
        Image.fromarray(ler(folha)).close()
        raise SystemExit(f'{folha}: esperava {len(nomes)} peças')
    for im, nome in zip(achadas, nomes):
        salvar(im, nome, lado)

# madeira: as duas pinturas do fundo, com a luz já pintada
for nome, larg, alt in (('madeira-pc', 2560, 1440), ('madeira-celular', 1080, 1920)):
    im = Image.open(REF / f"v2_{nome.replace('-', '_')}.jpg").convert('RGB')
    im.resize((larg, alt), Image.LANCZOS).save(SAI / f'{nome}.webp', quality=78, method=6)

campo, k = ler('v2_campo_pc.jpg'), 2688 / 2576
corte = lambda x0, y0, x1, y1: Image.fromarray(campo[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)])
# lamparina: some aos poucos na madeira
l = corte(60, 0, 470, 330).convert('RGBA')
w, h = l.size
yy, xx = np.mgrid[0:h, 0:w]
r = np.sqrt(((xx - w * .5) / (w * .5)) ** 2 + (np.maximum(yy - h * .42, 0) / (h * .58)) ** 2)
l.putalpha(Image.fromarray((np.clip((1 - r) / .22, 0, 1) * 255).astype('uint8')))
salvar(l, 'lamparina', 420)
# o campo inteiro, para o menu
for nome, lado in (('v2_campo_pc.jpg', 1920), ('v2_campo_celular.jpg', 1600)):
    salvar(Image.open(REF / nome).convert('RGB'), nome[3:-4].replace('_', '-'), lado, 68)

# giz: o que é mais claro que a madeira em volta e quase sem cor vira branco com transparência
def giz(x0, y0, x1, y1, forca=1.0, vao=0, limpa=None):
    c = campo[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)].astype('float32')
    luz, cor = c.mean(-1), c.max(-1) - c.min(-1)
    madeira = cv2.medianBlur(luz.astype('uint8'), 151).astype('float32') if limpa is None else limpa[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)].mean(-1)
    a = np.clip((luz - madeira - 22) / 95, 0, 1) * np.clip((95 - cor) / 35, 0, 1) * forca
    if vao:  # linha: apaga os tocos das que cruzam
        (a if a.shape[0] < a.shape[1] else a.T)[:vao] = 0
        (a if a.shape[0] < a.shape[1] else a.T)[-vao:] = 0
    return np.dstack([np.full(c.shape, (239, 230, 214), 'uint8'), (a * 255).astype('uint8')])


# linhas do tabuleiro, uma deitada e uma em pé
for nome, caixa in (('risco-h', (835, 537, 1745, 562)), ('risco-v', (1123, 270, 1151, 1160))):
    r = giz(*caixa, vao=6)
    if nome == 'risco-v':
        r[750:800] = r[690:740]  # aqui passava o risco da forma pronta
    Image.fromarray(r, 'RGBA').save(SAI / f'{nome}.webp', quality=80, method=6)

# rabiscos e pó na mesa inteira, cada um no seu lugar da imagem; apagados, porque são só enfeite
folha, vazia = np.zeros((1512, 2688, 4), 'uint8'), ler('v2_madeira_pc.jpg')
for x0, y0, x1, y1, f in (
    (580, 115, 755, 285, .6), (40, 860, 135, 1040, .6), (135, 860, 222, 1000, .6), (55, 1110, 150, 1210, .6),  # velhas e estrela, à esquerda
    (2375, 525, 2535, 695, .6), (2395, 735, 2510, 845, .6), (2055, 1315, 2235, 1400, .6), (2280, 1315, 2420, 1400, .6),  # velha, pássaro e contagem
    (1840, 90, 2000, 245, .6), (2012, 190, 2092, 275, .6),  # sol e estrela
    (1800, 325, 2125, 568, 0),  # mancha de apagar: maior que a régua acima, compara com a madeira vazia
    (770, 240, 855, 420, .8), (1590, 450, 1760, 536, .8), (1590, 563, 1760, 640, .8), (770, 1060, 850, 1200, .8), (1728, 1060, 1800, 1200, .8),  # pó
):
    g = giz(x0, y0, x1, y1, f) if f else giz(x0, y0, x1, y1, .6, limpa=vazia)
    y, x = round(y0 * k), round(x0 * k)
    folha[y:y + g.shape[0], x:x + g.shape[1]] = g
Image.fromarray(folha, 'RGBA').resize((1920, 1080), Image.LANCZOS).save(SAI / 'rabiscos.webp', quality=70, method=6)

# corda: um pedaço limpo, esticado em linha reta e repetido sobre uma curva nova
P = 2688 / 100  # 1% da largura da imagem, em pixels
xs = np.arange(1885, 2100)
topo, pe = np.array([[1880, 14.4], [1920, 29.6], [1980, 51], [2040, 69], [2100, 84]]), 7
centro = np.polyval(np.polyfit(topo[:, 0], topo[:, 1], 2), xs)
yy = (centro[None, :] + np.linspace(-pe, pe, 25)[:, None]) * k
fita = cv2.remap(campo, np.broadcast_to(xs * k, yy.shape).astype('float32'), yy.astype('float32'), cv2.INTER_LINEAR)


def corda(larg, alt, curva):
    """RGBA com a corda seguindo curva(x), de 0 a 1, em pixels."""
    y, x = np.mgrid[0:alt, 0:larg].astype('float32')
    d = (y - curva(x / larg)) / k + pe  # distância ao centro, na escala da fita
    u = np.abs((x / k) % (2 * fita.shape[1] - 2) - (fita.shape[1] - 1))  # vai e volta, sem emenda
    cor = cv2.remap(fita, u.astype('float32'), (d / (2 * pe) * 24).astype('float32'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return np.dstack([cor, (np.clip(pe - np.abs(d - pe), 0, 1) * 255).astype('uint8')])


# varal das jogadas: 45% da largura, barriga de 3,5%
Image.fromarray(corda(round(45 * P), round(4.2 * P), lambda t: 4 * t * (1 - t) * 3.5 * P), 'RGBA').save(SAI / 'corda.webp', quality=80, method=6)
# varal da direita: 28% da largura, com a carta do pássaro e o verso do baralho
v = Image.fromarray(corda(round(28 * P), round(13.2 * P), lambda t: (-.1 + 7.4 * t - 2.7 * t * t) * P), 'RGBA')
ox = 2576 - 28 * 25.76
quad = lambda *p: ((np.float32(p) - (ox, 0)) * k).astype('float32')


def cola(im, pontos):
    """cola im (RGB) no quadrilátero, com a borda suave"""
    h, w = im.shape[:2]
    m = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), pontos)
    arte = cv2.warpPerspective(im, m, v.size, flags=cv2.INTER_AREA)
    forma = Image.new('L', (w, h), 0)
    ImageDraw.Draw(forma).rounded_rectangle((1, 1, w - 2, h - 2), w // 14, fill=255)
    v.alpha_composite(Image.fromarray(np.dstack([arte, cv2.warpPerspective(np.asarray(forma), m, v.size)]), 'RGBA'))


cola(np.asarray(corte(2245, 926, 2451, 1224)), quad((2318, 144), (2451, 144), (2450, 328), (2317, 327)))
passaro = quad((2158, 115), (2290, 132), (2255, 318), (2122, 297))
m = cv2.getPerspectiveTransform((passaro + (ox * k, 0)).astype('float32'), np.float32([[0, 0], [206, 0], [206, 290], [0, 290]]))
cola(cv2.warpPerspective(campo, m, (206, 290)), passaro)
for x, y in ((2225, 38), (2374, 54)):  # pregadores
    p = Image.open(SAI / 'pregador.webp')
    p = p.resize((round(p.width * 122 * k / p.height), round(122 * k)), Image.LANCZOS)
    v.alpha_composite(p, (round((x - ox) * k - p.width / 2 + 10), round(y * k)))
v.save(SAI / 'varal.webp', quality=80, method=6)
