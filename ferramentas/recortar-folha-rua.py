"""Recorta a Pausa em folha de papel (referencias-design/campo-ideias/ds-*): ícones e botão de tinta, interruptor, moeda,
a folha em branco das telas-alvo (sem furos: eles são uma máscara em CSS) e a moeda nova na plaqueta saldo.webp.
Uso: python ferramentas/recortar-folha-rua.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
Rode depois do recortar-ui.py: ele refaz a saldo.webp com a moeda antiga.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
UI = RAIZ / 'src/arte/ui'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta
TINTA = (0x17, 0x13, 0x1F)


def ler(nome):
    return np.asarray(Image.open(REF / nome).convert('RGB')).astype('float32')


def salvar(im, nome, q=90):
    im.save(UI / nome, quality=q, method=6, exact=False)
    print(f'{nome}: {im.size} {(UI / nome).stat().st_size / 1024:.1f} KB')


def rgba(cor, alfa):
    a = np.dstack([np.broadcast_to(np.array(cor, 'float32'), alfa.shape + (3,)) if np.ndim(cor) == 1 else cor, alfa * 255])
    return Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'), 'RGBA')


def alfa_tinta(a, branco=240, preto=45):
    """Tinta sobre papel branco: a opacidade é o quanto escureceu (as falhas das cerdas ficam)."""
    return np.clip((branco - a @ np.array([.3, .59, .11], 'float32')) / (branco - preto), 0, 1)


def caixa(m):
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


# ---- ícones de tinta: cada um num quadrado de 128, o lado maior com 116 (as caixas são das folhas de 2688 x 1512) ----
FOLHAS = {
    'ds-icones-tinta-1-novo.jpeg': {
        'ic-dicas': (150, 205, 550, 650), 'ic-musica': (825, 230, 1185, 640), 'ic-som': (1455, 270, 1890, 600), 'ic-rapido': (2120, 280, 2545, 580),
        'ic-livro': (460, 910, 900, 1255), 'tinta-tela-abrir': (1135, 870, 1550, 1275), 'ic-porta': (1795, 870, 2210, 1300)},
    'ds-icones-tinta-3-novo.jpeg': {
        'tinta-tela-sair': (140, 220, 570, 650), 'ic-pergaminho': (820, 210, 1210, 650), 'tinta-pular': (1440, 310, 1900, 550), 'tinta-trocar': (2110, 220, 2550, 650),
        'tinta-limpar': (810, 850, 1220, 1300), 'tinta-voltar': (1450, 960, 1890, 1200)},
    '../armazem/arm-icones-tinta-novo.jpeg': {  # vendedores do Armazém
        'aba2-ic-deck': (110, 520, 670, 990), 'aba2-ic-gold': (750, 510, 1300, 1010), 'aba2-ic-type': (1450, 510, 1910, 1010), 'aba2-ic-thrift': (2030, 520, 2570, 990)},
}
for folha, nomes in FOLHAS.items():
    a = alfa_tinta(ler(folha))
    for nome, (x0, y0, x1, y1) in nomes.items():
        r = a[y0:y1, x0:x1]
        bx0, by0, bx1, by1 = caixa(r > .3)
        assert bx0 > 0 and by0 > 0 and bx1 < r.shape[1] and by1 < r.shape[0], f'{nome}: a caixa corta o desenho'
        r = r[by0 - 1:by1 + 1, bx0 - 1:bx1 + 1]
        k = 116 / max(r.shape)
        peq = cv2.resize(r, (round(r.shape[1] * k), round(r.shape[0] * k)), interpolation=cv2.INTER_AREA)
        q = np.zeros((128, 128), 'float32')
        oy, ox = (128 - peq.shape[0]) // 2, (128 - peq.shape[1]) // 2
        q[oy:oy + peq.shape[0], ox:ox + peq.shape[1]] = peq
        salvar(rgba(TINTA, q), f'{nome}.webp')

# ---- botão de tinta, escuro (em cima) e claro (embaixo), rente ao traço ----
a = alfa_tinta(ler('ds-botoes-tinta-novo.jpeg'), 242, 35)
meio = a.shape[0] // 2
for nome, r in (('tinta-botao', a[:meio]), ('tinta-botao-claro', a[meio:])):
    r = np.where(r < .04, 0, r)
    x0, y0, x1, y1 = caixa(cv2.morphologyEx((r > .15).astype('uint8'), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')))
    r = r[y0:y1, x0:x1]
    salvar(rgba(TINTA, cv2.resize(r, (1000, round(1000 * r.shape[0] / r.shape[1])), interpolation=cv2.INTER_AREA)), f'{nome}.webp')

# ---- interruptor (só a linha de cima): os dois no mesmo recorte ----
im = ler('ds-interruptor-novo.jpeg')
lados = {}
for nome, x0, x1 in (('troca-off', 0, 756), ('troca-on', 756, 1512)):
    r = im[850:1340, x0:x1]
    lados[nome] = (r, caixa(alfa_tinta(r) > .5))
W = max(c[2] - c[0] for _, c in lados.values()) + 8
H = max(c[3] - c[1] for _, c in lados.values()) + 8
for nome, (r, (bx0, by0, bx1, by1)) in lados.items():
    cx, cy = (bx0 + bx1) // 2, (by0 + by1) // 2
    r = r[cy - H // 2:cy - H // 2 + H, cx - W // 2:cx - W // 2 + W]
    alfa = alfa_tinta(r)
    if nome == 'troca-on':  # cheio: o ✓ creme e a bolinha de latão ficam opacos
        cs, _ = cv2.findContours((alfa > .5).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        dentro = np.zeros(alfa.shape, 'uint8')
        cv2.drawContours(dentro, [max(cs, key=cv2.contourArea)], -1, 1, -1)
        nucleo = cv2.erode(dentro, np.ones((7, 7), 'uint8')) > 0
        alfa = np.where(nucleo, 1, alfa)
        cor = np.where(nucleo[..., None], r, np.array(TINTA, 'float32'))
    else:
        cor = TINTA
    salvar(rgba(cor, alfa).convert('RGBa').resize((260, round(260 * H / W)), Image.LANCZOS).convert('RGBA'), f'{nome}.webp', 92)

# ---- moeda: disco no magenta, recortado 3 px para dentro da borda de tinta (sem franja) ----
im = ler('ds-moeda-2-novo.jpeg')
fora = (np.minimum(im[..., 0], im[..., 2]) - im[..., 1]) > 120
disco = max(cv2.findContours((~fora).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
x, y, w, h = cv2.boundingRect(disco)
cx, cy, raio = x + w / 2, y + h / 2, round((w + h) / 4) - 3
r = im[round(cy) - raio:round(cy) + raio, round(cx) - raio:round(cx) + raio]
m = np.zeros(r.shape[:2], 'uint8')
cv2.circle(m, (raio, raio), raio - 1, 255, -1, cv2.LINE_AA)
MOEDA = rgba(r, m / 255).convert('RGBa').resize((192, 192), Image.LANCZOS).convert('RGBA')
salvar(MOEDA, 'moeda.webp', 92)

# a plaqueta de madeira (menu, Armazém...): sai a moeda de estrela, entra a nova no mesmo lugar e tamanho (270 px na arte de 830)
s = np.array(Image.open(UI / 'saldo.webp').convert('RGBA'))
yy, xx = np.mgrid[:s.shape[0], :s.shape[1]]
velha = np.hypot(xx - 135, yy - 137) < 141
s[..., 3] = np.where(velha & ((yy < 33) | (yy > 243) | (xx < 135)), 0, s[..., 3])  # em volta da madeira não sobra aro dourado
s = Image.fromarray(s, 'RGBA')
s.alpha_composite(MOEDA.resize((274, 274), Image.LANCZOS), (0, 0))
salvar(s, 'saldo.webp', 90)


# ---- a folha em branco: o contorno da tela-alvo, o lado dos furos cheio e a tinta trocada pela cor do papel em volta ----
def folha(origem, nome, furos, larg, orelha=None):
    im = ler(origem)
    papel = ((im[..., 0] > 200) & (im[..., 1] > 185) & (im[..., 2] > 150)).astype('uint8')
    papel = cv2.morphologyEx(papel, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8'))
    _, rot, st, _ = cv2.connectedComponentsWithStats(papel)
    i = 1 + st[1:, 4].argmax()
    papel = (rot == i).astype('uint8')
    x, y, w, h = st[i][:4]
    cheia = papel.copy()
    if orelha:
        cv2.fillPoly(cheia, [np.array(orelha, 'int32')], 1)
    # a beirada reta do lado dos furos: ajustada nas linhas (ou colunas) que chegam até ela
    d = cheia.T if furos == 'esquerda' else cheia
    ao_longo = (y, y + h) if furos == 'esquerda' else (x, x + w)
    u = np.arange(ao_longo[0] + 4, ao_longo[1] - 4)
    v = d[:, u].argmax(0) if furos == 'topo' else cheia[u].argmax(1)
    borda = v < v.min() + 14
    reta = np.polyval(np.polyfit(u[borda], v[borda], 1), u).round().astype(int)
    for ui, v0 in zip(u, reta):
        if furos == 'topo':
            cheia[v0:v0 + 100, ui] = 1
        else:
            cheia[ui, v0:v0 + 100] = 1
    cs, _ = cv2.findContours(cheia, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cheia = np.zeros_like(cheia)
    cv2.drawContours(cheia, [max(cs, key=cv2.contourArea)], -1, 1, -1)
    # tinta, furos e todo o miolo viram a média do papel limpo em volta; a beirada gasta (60 px) e a orelha ficam como pintadas
    sujo = cv2.dilate((cheia & (1 - papel)).astype('uint8'), np.ones((13, 13), 'uint8'))
    troca = ((cv2.distanceTransform(cheia, cv2.DIST_L2, 5) > 60) | (sujo > 0)).astype('float32')
    limpo = (cheia > 0) & (cv2.dilate((1 - papel).astype('uint8'), np.ones((17, 17), 'uint8')) == 0)
    peq = lambda a: cv2.resize(a.astype('float32'), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    num, den = peq(im * limpo[..., None]), peq(limpo)
    liso = cv2.GaussianBlur(num, (0, 0), 24) / np.maximum(cv2.GaussianBlur(den, (0, 0), 24), 1e-4)[..., None]
    liso = cv2.resize(liso, (im.shape[1], im.shape[0]))
    peso = np.maximum(cv2.GaussianBlur(troca, (0, 0), 8), sujo)
    if orelha:
        ox, oy = orelha[0][0] + 80, orelha[2][1] + 15
        peso[:oy, ox:] = 0
    im = im * (1 - peso[..., None]) + liso * peso[..., None]
    alfa = cv2.GaussianBlur(cv2.erode(cheia, np.ones((5, 5), 'uint8')).astype('float32'), (0, 0), 1)
    bx0, by0, bx1, by1 = caixa(alfa > .1)
    saida = rgba(im[by0:by1, bx0:bx1], alfa[by0:by1, bx0:bx1]).convert('RGBa')
    salvar(saida.resize((larg, round(larg * (by1 - by0) / (bx1 - bx0))), Image.LANCZOS).convert('RGBA'), nome, 88)


folha('ds-pausa-celular-2-novo.jpeg', 'folha-rua-cel.webp', 'topo', 920)
folha('ds-pausa-computador-2-novo.jpeg', 'folha-rua-pc.webp', 'esquerda', 1600, orelha=[(2150, 155), (2257, 151), (2379, 274), (2379, 330), (2150, 330)])

# ---- um furo com o rasgo até a beirada (opaco em volta, vazado no furo): um período da máscara. Medidas da imagem do celular, em 2x ----
m = np.full((160 * 4, 192 * 4), 255, 'uint8')
cv2.fillPoly(m, [(np.array([(83, -4), (109, -4), (105, 30), (106, 70), (86, 70), (87, 30)]) * 4).astype('int32')], 0, cv2.LINE_AA)
cv2.circle(m, (96 * 4, 105 * 4), 45 * 4, 0, -1, cv2.LINE_AA)
m = cv2.resize(m, (192, 160), interpolation=cv2.INTER_AREA) / 255
salvar(rgba(TINTA, m), 'furo-rua.webp')
salvar(rgba(TINTA, m.T), 'furo-rua-pc.webp')  # o computador tem os furos à esquerda

# ---- Bola e Xis (só a linha de cima da folha): recorte por contorno, 2 px para dentro (sem o cinza do fundo).
# As `-claras`, para fundo escuro, trocam as duas cores: ficha creme, sinal em tinta ----
im = ler('ds-bola-xis-novo.jpeg')
for nome, x0, x1 in (('bola', 690, 1046), ('xis', 1640, 2001)):
    r = im[120:506, x0 - 8:x1 + 8]
    lum = r @ np.array([.3, .59, .11], 'float32')
    cs, _ = cv2.findContours((lum < 120).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros(lum.shape, 'uint8')
    cv2.drawContours(m, [max(cs, key=cv2.contourArea)], -1, 255, -1)
    alfa = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), 'uint8')), (0, 0), .8) / 255
    dentro = alfa > .99
    escuro, creme = (np.median(r[dentro & c], 0) for c in (lum < 80, lum > 180))
    t = np.clip((lum - escuro @ [.3, .59, .11]) / ((creme - escuro) @ [.3, .59, .11]), 0, 1)[..., None]
    bx0, by0, bx1, by1 = caixa(alfa > .1)
    k = 124 / max(bx1 - bx0, by1 - by0)
    for sufixo, a, b in (('', escuro, creme), ('-clara', creme, escuro)):
        peca = rgba(a + (b - a) * t, alfa).crop((bx0, by0, bx1, by1)).convert('RGBa').resize((round((bx1 - bx0) * k), round((by1 - by0) * k)), Image.LANCZOS).convert('RGBA')
        q = Image.new('RGBA', (128, 128))
        q.paste(peca, ((128 - peca.width) // 2, (128 - peca.height) // 2))
        salvar(q, f'{nome}{sufixo}.webp', 92)
