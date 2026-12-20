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
# menu e título: as duas cenas de cada um, e o logo sem o verde
for nome, lado in (('menu_pc', 2560), ('menu_celular', 1920), ('titulo_pc', 2560), ('titulo_celular', 1920)):
    salvar(Image.open(REF / f'v2_{nome}.jpg').convert('RGB'), nome.replace('_', '-'), lado, 78)


def sem_verde(p):
    """Tira o fundo verde #33CC33 e o reflexo dele, e corta rente à peça."""
    v = p.astype('float32')
    verde = v[..., 1] - np.maximum(v[..., 0], v[..., 2])
    a = 1 - np.clip((verde - 12) / 100, 0, 1)
    v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]))
    ys, xs = np.nonzero(a > .5)
    return Image.fromarray(np.dstack([v, a * 255]).astype('uint8')[ys.min() - 4:ys.max() + 4, xs.min() - 4:xs.max() + 4], 'RGBA')


salvar(sem_verde(ler('v2_logo.jpg')), 'logo', 1400, 82)

# Desafios da Velha: seis molduras (v2_desafios_pc.jpg) e seis retratos (v2_velha_<id>.jpg)
VELHAS = ['gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada']
# medidas em px reais da pintura (2688x1512): bordas esquerdas por linha/coluna, topo e base de cada linha
_E, _T, _B, _W = [[272, 714, 1157], [271, 713, 1157]], [390, 943], [852, 1406], 358
_PX, _UP, _DN = 7, 62, 7  # margens do quadro: lados, acima (o entalhe sobe), abaixo
_pm = ler('v2_desafios_pc.jpg').astype(int)
_tinta = (_pm.max(-1) < 80).astype('uint8')
for _i, _id in enumerate(VELHAS):
    _r, _c = divmod(_i, 3)
    _L, _Tp, _Bp = _E[_r][_c], _T[_r], _B[_r]
    _x0, _x1, _y0, _y1 = _L - _PX, _L + _W + _PX, _Tp - _UP, _Bp + _DN
    _y1 = _y0 + 531  # a linha de baixo mede 1 px a mais: mesmo quadro nas seis
    _p = _pm[_y0:_y1, _x0:_x1]
    _h, _w = _p.shape[:2]
    _m = np.zeros((_h, _w), 'uint8')
    _bx0, _bx1, _by0, _by1 = _L - _x0 - 1, _L + _W - _x0 + 2, _Tp - _y0 - 1, _Bp - _y0 + 2
    _m[_by0:_by1, _bx0:_bx1] = 1
    # o entalhe de cima: o que a tinta fecha acima do corpo da moldura
    _sh = _Tp - _y0 + 4
    _s = cv2.dilate(_tinta[_y0:_y0 + _sh, _x0:_x1], np.ones((3, 3), 'uint8'))
    _, _rot = cv2.connectedComponents(1 - _s, connectivity=4)
    _fora = np.isin(_rot, np.unique(np.concatenate([_rot[0], _rot[:, 0], _rot[:, -1]]))) & (_s == 0)
    _fg = cv2.morphologyEx((~_fora).astype('uint8'), cv2.MORPH_OPEN, np.ones((11, 11), 'uint8'))
    _fg[:, :_bx0] = 0
    _fg[:, _bx1:] = 0
    _n, _lab, _st, _ = cv2.connectedComponentsWithStats(_fg)
    for _j in range(1, _n):
        if _st[_j, 1] + _st[_j, 3] >= _sh - 3:
            _m[:_sh][_lab == _j] = 1
    # o miolo (índigo) fica vazio: o retrato aparece atrás
    _az = ((_p[..., 2] >= _p[..., 0] - 6) & (_p.max(-1) > 35)).astype('uint8')
    _az[:_by0 + 20] = 0
    _az[_by1 - 20:] = 0
    _az[:, :_bx0 + 20] = 0
    _az[:, _bx1 - 20:] = 0
    _az = cv2.morphologyEx(_az, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8'))
    _n, _lab, _st, _ = cv2.connectedComponentsWithStats(_az)
    _casco = cv2.convexHull(cv2.findNonZero((_lab == 1 + _st[1:, 4].argmax()).astype('uint8')))
    _mi = np.zeros_like(_m)
    cv2.fillConvexPoly(_mi, _casco, 1)
    _m[cv2.erode(_mi, np.ones((3, 3), 'uint8')) > 0] = 0  # deixa a linha de tinta de dentro
    _a = cv2.GaussianBlur(_m * 255, (3, 3), 0)
    salvar(Image.fromarray(np.dstack([_p.astype('uint8'), _a])), f'moldura-{_id}', 514, 80)

# retratos: v2_velha_<id>.jpg (1728x2304, pintados até a borda), uma caixa 3:4 por retrato (x, y, altura em px reais): rosto com ~1/3 da altura, cabeça e objeto inteiros
_CAIXAS = {'gelo': (390, 80, 1400), 'reta': (394, 380, 1320), 'eclipse': (288, 320, 1520), 'pressa': (310, 340, 1600), 'ladra': (408, 260, 1600), 'desbotada': (416, 280, 1520), 'risca': (185, 200, 1840)}
for _id, (_x, _y, _h) in _CAIXAS.items():
    _im = Image.open(REF / ('v2_risca_retrato.jpg' if _id == 'risca' else f'v2_velha_{"apressada" if _id == "pressa" else _id}.jpg')).convert('RGB')
    salvar(_im.crop((_x, _y, _x + _h * 3 // 4, _y + _h)), f'velha-{_id}', 480, 80)

# Armazém: ferramentas dos 4 vendedores, placa, folha de preços (border-image)
f = ler('v2_armazem_ferramentas.jpg')
cortes = [round(f.shape[1] * x) for x in (0, .27, .505, .735, 1)]
for nome, x0, x1 in zip(('deck', 'gold', 'type', 'thrift'), cortes, cortes[1:]):
    salvar(sem_verde(f[:, x0:x1]), f'vende-{nome}', 320)
arm = ler('v2_armazem_pc.jpg')
pedaco = lambda x0, y0, x1, y1: arm[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)]

t = pedaco(143, 377, 759, 592)
h, w = t.shape[:2]
y, x = np.mgrid[0:h, 0:w]
d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y))
salvar(Image.fromarray(np.dstack([t, (np.clip(d / 3, 0, 1) * 255).astype('uint8')]), 'RGBA'), 'tabuleta', 640)
folha = pedaco(848, 347, 2442, 1358)
m = cv2.morphologyEx(np.pad((folha.min(-1) > 110).astype('uint8'), 30), cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))[30:-30, 30:-30]
_, rot, st, _ = cv2.connectedComponentsWithStats(m)
m = (rot == 1 + st[1:, 4].argmax()).astype('uint8')
m = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), 'uint8')) * 255, (3, 3), 0)  # devolve o contorno de tinta
salvar(Image.fromarray(np.dstack([folha, m]), 'RGBA'), 'folha', 1200, 82)

# banco de Tostões: o "T$ 9.999" da pintura sai da ardósia, e o código escreve o saldo no lugar
b = ler('v2_tostoes_banco.jpg')
y0, y1, x0, x1 = (round(v * k) for v in (616, 852, 1000, 1990))
ard = b[y0:y1, x0:x1].copy()
letra = cv2.dilate((ard.max(-1) > 92).astype('uint8'), np.ones((13, 13), 'uint8'))
ard = cv2.inpaint(ard, letra, 15, cv2.INPAINT_TELEA)
b = b.copy()
b[y0:y1, x0:x1] = np.where(letra[..., None] > 0, cv2.GaussianBlur(ard, (0, 0), 9), ard)
salvar(sem_verde(b), 'banco', 860, 82)

# Mascate: a caixa, a etiqueta, o tabuleiro de tampas e a correia, cortados da pintura em peças (border-image) para o texto crescer com a etiqueta
def mascate():
    pc, cel = ler('v2_mascate_pc.jpg'), ler('v2_mascate_celular.jpg')
    D = lambda v: round(v * k)  # coordenada de exibição -> pixel

    def recorte(c, tinta=55, semente='tblr', abre=5):
        """RGBA: mesa é o que toca as bordas de `semente` sem cruzar o contorno de tinta. Sai só a maior peça, sem a franja nem os riscos da madeira"""
        ink = cv2.morphologyEx((c.astype(int).mean(-1) < tinta).astype('uint8'), cv2.MORPH_CLOSE, np.ones((abre, abre), 'uint8'))
        _, rot = cv2.connectedComponents(1 - ink, connectivity=4)
        lados = {'t': rot[0], 'b': rot[-1], 'l': rot[:, 0], 'r': rot[:, -1]}
        ids = np.unique(np.concatenate([lados[s] for s in semente]))
        peca = cv2.morphologyEx((~np.isin(rot, ids[ids > 0])).astype('uint8'), cv2.MORPH_OPEN, np.ones((abre, abre), 'uint8'))
        _, rot, est, _ = cv2.connectedComponentsWithStats(peca)
        peca = (rot == 1 + est[1:, 4].argmax()).astype('uint8')
        a = cv2.GaussianBlur(cv2.erode(peca * 255, np.ones((3, 3), 'uint8')), (3, 3), 0)
        return np.dstack([c, a])

    # caixa: 9 partes. Cantos inteiros, bordas de um trecho liso e o pano índigo chapado no meio
    X0, X1, Y0, Y1 = 557, 2110, 367, 1084
    sl, sr, st, sb = 98, 98, 105, 125
    caixa = recorte(pc[Y0 - 30:Y1 + 30, X0 - 30:X1 + 30])
    R = lambda ya, yb, xa, xb: caixa[ya - Y0 + 30:yb - Y0 + 30, xa - X0 + 30:xb - X0 + 30].astype('float32')
    xa, xb = D(985), D(1235)  # entre as divisórias e as dobradiças
    tl, tr, bl, br = R(Y0, Y0 + st, X0, X0 + sl), R(Y0, Y0 + st, X1 - sr, X1), R(Y1 - sb, Y1, X0, X0 + sl), R(Y1 - sb, Y1, X1 - sr, X1)
    topo, fundo = R(Y0, Y0 + st, xa, xb), R(Y1 - sb, Y1, xa, xb)
    esq, dir_ = R(D(460), D(600), X0, X0 + sl), R(D(460), D(600), X1 - sr, X1)

    def ponta(m, eixo, fim):  # cor mediana das 4 linhas (eixo 0) ou colunas (eixo 1) da ponta
        return np.median((m[-4:] if fim else m[:4]) if eixo == 0 else (m[:, -4:] if fim else m[:, :4]), eixo)[..., :3]

    def casar(tira, a, b, eixo):
        """a luz da pintura cai da esquerda: a tira ganha, linha a linha, a cor dos dois cantos que ela encosta"""
        ga = np.clip(ponta(a, eixo, True) / np.maximum(ponta(tira, eixo, False), 1), .5, 2)
        gb = np.clip(ponta(b, eixo, False) / np.maximum(ponta(tira, eixo, True), 1), .5, 2)
        t = np.linspace(0, 1, tira.shape[eixo])[None, :, None] if eixo else np.linspace(0, 1, tira.shape[eixo])[:, None, None]
        g = (ga[:, None] if eixo else ga[None]) * (1 - t) + (gb[:, None] if eixo else gb[None]) * t
        return np.dstack([np.clip(tira[..., :3] * g, 0, 255), tira[..., 3:]])

    topo, fundo = casar(topo, tl, tr, 1), casar(fundo, bl, br, 1)
    esq, dir_ = casar(esq, tl, bl, 0), casar(dir_, tr, br, 0)
    meio = np.empty(esq.shape[:1] + topo.shape[1:2] + (4,), 'float32')
    chato = np.median(pc[D(480):D(640), D(1330):D(1560)].reshape(-1, 3), 0)
    meio[:] = np.append(chato, 255)
    quadro = np.vstack([np.hstack([tl, topo, tr]), np.hstack([esq, meio, dir_]), np.hstack([bl, fundo, br])])
    # o pano perto da parede fica como na pintura; mais para dentro vira o pano chapado (que o meio estica)
    H, W = quadro.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    dentro = np.minimum.reduce([xx - 77, W - 82 - xx, yy - 88, H - 75 - yy])
    w = np.clip((dentro - 1) / 12, 0, 1)[..., None]
    quadro[..., :3] = np.where(dentro[..., None] > 0, quadro[..., :3] * (1 - w) + chato * w, quadro[..., :3])
    salvar(Image.fromarray(quadro.round().astype('uint8'), 'RGBA'), 'caixa', 1000, 86)
    print('caixa', quadro.shape, 'fatias', st, sr, sb, sl)
    # divisórias: a de pé, da pintura do computador, e a deitada, da do celular
    for nome, c, caixa_ in (('caixa-div-v', pc, (906, 374, 958, 980)), ('caixa-div-h', cel, (195, 884, 1252, 938))):
        x0, y0, x1, y1 = (D(v) for v in caixa_)
        salvar(Image.fromarray(c[y0:y1, x0:x1]), nome, 1200, 86)
    # etiqueta: um papel só, endireitado (a 2ª do celular), sem furo nem cordão; o furo com o cordão vai à parte, em barbante
    ox, oy = D(860), D(880)
    reg = cel[oy:D(1180), ox:D(1220)]
    h, w = reg.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), -.7, 1)
    reg = cv2.warpAffine(reg, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    luz = reg.astype(int).mean(-1)
    elipse = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    papel = cv2.morphologyEx(cv2.morphologyEx((luz > 120).astype('uint8'), cv2.MORPH_CLOSE, np.ones((9, 9), 'uint8')), cv2.MORPH_OPEN, elipse(15))
    _, rot, est, _ = cv2.connectedComponentsWithStats(papel)
    papel = (rot == 1 + est[1:, 4].argmax()).astype('uint8')
    fora = papel.copy()
    cv2.floodFill(fora, np.zeros((h + 2, w + 2), 'uint8'), (0, 0), 2)
    papel = (fora != 2).astype('uint8')  # fecha o furo
    # o furo: o escuro dentro do papel, perto do canto de cima à direita
    hx, hy = (M @ [D(1130.7) - ox, D(999) - oy, 1]).round().astype(int)
    esc_ = (luz < 80)[hy - 20:hy + 20, hx - 20:hx + 20] & (papel[hy - 20:hy + 20, hx - 20:hx + 20] > 0)
    yy, xx = np.nonzero(esc_)
    hx, hy = hx - 20 + int(xx.mean()), hy - 20 + int(yy.mean())
    borda = int(np.median([np.nonzero(papel[:, c])[0].min() for c in range(hx - 30, hx - 9)]))  # a beira de cima do papel, antes do nó
    # o cordão, a partir do furo (px): sobre o papel, o nó e dois rabos
    fio = lambda pts: np.array([(hx + x, hy + y) for x, y in pts], 'int32')
    sobre, rabo1, rabo2 = fio([(0, 0), (8, -10), (16, -23), (24, -30)]), fio([(24, -30), (36, -36), (51, -47), (62, -60), (64, -67)]), fio([(24, -30), (36, -33), (52, -35), (69, -42), (73, -44)])

    def traco(linhas, larg, extra=()):
        m = np.zeros((h, w), 'uint8')
        cv2.polylines(m, list(linhas), False, 1, larg)
        for cx, cy, r in extra:
            cv2.circle(m, (hx + cx, hy + cy), r, 1, -1)
        return m

    sob = traco([sobre], 15, [(0, 0, 16), (24, -30, 9)])
    resto = np.zeros((h, w), 'uint8')  # o que sobrou do nó: escuro dentro do papel, junto da beira
    resto[borda:borda + 30, hx + 6:] = ((luz < 110) & (papel > 0))[borda:borda + 30, hx + 6:]
    sob = np.maximum(sob, cv2.dilate(resto, elipse(5)))
    sob[:borda + 1] = 0
    ref = reg.copy()  # acima da beira só há tinta e pano: pinta de papel para o remendo não puxar escuro
    ref[:borda + 2, hx - 6:] = np.median(reg[borda + 6:borda + 12, hx - 30:hx - 10].reshape(-1, 3), 0)
    limpo = cv2.inpaint(ref, sob, 4, cv2.INPAINT_TELEA)
    papel[:borda, hx - 2:] = 0  # o nó e o cordão acima da beira não são papel
    ys, xs = np.nonzero(papel)
    py0, py1, px0, px1 = ys.min(), ys.max(), xs.min(), xs.max()
    print('etiqueta', px1 - px0, py1 - py0, 'furo a', px1 - hx, hy - py0, 'do canto')
    dil = cv2.dilate(papel, elipse(5))
    rgb = np.where((dil > papel)[..., None], np.array([23, 19, 31], 'uint8'), limpo)  # contorno de tinta
    pad = 2
    sl_ = (slice(py0 - pad, py1 + pad), slice(px0 - pad, px1 + pad))
    salvar(Image.fromarray(np.dstack([rgb, cv2.GaussianBlur(dil * 255, (3, 3), 0)])[sl_], 'RGBA'), 'etiqueta', 700, 88)
    # barbante: o anel de tinta do furo e o cordão com o contorno, sem o papel nem o pano que estavam atrás
    cor = reg.astype(int)
    creme = (luz > 205) & (cor[..., 0] - cor[..., 2] > 15)
    fita = (traco([rabo1, rabo2], 16, [(24, -30, 9)]) > 0) & ~creme
    fio_ = cv2.morphologyEx((fita & (cor[..., 0] - cor[..., 2] > 28) & (luz > 105)).astype('uint8'), cv2.MORPH_CLOSE, elipse(5))  # fecha as falhas do cordão
    liso = traco([sobre], 6, [(24, -30, 4)]) > 0  # sobre o papel o cordão se confunde com ele: refeito liso
    miolo = (fio_ > 0) | liso | (traco([], 1, [(0, 0, 13)]) > 0)
    forma = cv2.dilate(miolo.astype('uint8'), elipse(5))
    reg = np.where(miolo[..., None], np.where(((fio_ > 0) & (luz < 105) | liso)[..., None], np.array([203, 176, 128], 'uint8'), reg), np.array([23, 19, 31], 'uint8'))  # contorno de tinta; falha do cordão, cor de cordão
    quad = (slice(hy - 80, hy + 20), slice(hx - 20, hx + 82))
    Image.fromarray(np.dstack([reg, cv2.GaussianBlur(forma * 255, (3, 3), 0)])[quad], 'RGBA').save(SAI / 'barbante.webp', quality=88, method=6)
    # bandeja de 5 covas
    x0, y0, x1, y1 = D(536), D(1108), D(1523), D(1349)
    bandeja = recorte(pc[y0:y1, x0:x1], 40)
    ys, xs = np.nonzero(bandeja[..., 3] > 8)
    salvar(Image.fromarray(bandeja[ys.min():ys.max() + 1, xs.min():xs.max() + 1]), 'tabuleiro-tampas', 1000, 86)  # rente à peça: as covas ficam em % da imagem
    # as duas pontas da correia: a esquerda com a fivela, a direita com a ponta; as duas entram por baixo da caixa
    x0, y0, x1, y1 = D(360), D(650), D(540), D(776)
    fe = recorte(pc[y0:y1, x0:x1], 38, 'tbl')
    tira = np.zeros(fe.shape[:2], 'uint8')  # entre a argola e a caixa a correia é clara e escapa do contorno: esse trecho é desenhado à mão
    cv2.fillPoly(tira, [np.array([(94, 11), (184, 1), (184, 79), (94, 91)], 'int32')], 255)
    fe[..., 3] = np.maximum(fe[..., 3], tira)
    salvar(Image.fromarray(fe), 'correia-e', 600, 86)
    x0, y0, x1, y1 = D(2015), D(622), D(2234), D(778)
    salvar(Image.fromarray(recorte(pc[y0:y1, x0:x1], 38, 'tbr')), 'correia-d', 600, 86)


mascate()

# escolha do baralho: bandeja, cadeado e o letreiro de lâmpadas, aceso e apagado
esc = ler('v2_escolha_pc.jpg')
x0, y0 = round(1100 * k), round(349 * k)
band = esc[y0:round(806 * k), x0:round(1473 * k)]
forma = Image.new('L', (band.shape[1] * 4, band.shape[0] * 4), 0)
ImageDraw.Draw(forma).polygon([((x * k - x0) * 4, (y * k - y0) * 4) for x, y in ((1147, 351), (1461, 351), (1470, 766), (1425, 804), (1111, 804), (1102, 399))], fill=255)
salvar(Image.fromarray(np.dstack([band, np.asarray(forma.resize(band.shape[1::-1], Image.LANCZOS))]), 'RGBA'), 'bandeja', 560)
pc = ler('v2_escolha_pecas.jpg')
salvar(sem_verde(pc[:round(840 * k), :pc.shape[1] // 2]), 'cadeado', 200)
for nome, dx in (('aceso', 0), ('apagado', 1122)):
    q = np.asarray(sem_verde(pc[round(850 * k):, round((230 + dx) * k):round((1230 + dx) * k)]).resize((934, 468), Image.LANCZOS))
    # quatro cantos e uma lâmpada de cada lado, que se repete (border-image: round); a tábua do meio vai à parte
    X, Y = (0, 74, 146, 860, 934), (0, 68, 134, 394, 468)
    lin = lambda ya, yb, meio=True: np.hstack([q[ya:yb, X[0]:X[1]], q[ya:yb, X[1]:X[2]] * (1 if meio else 0), q[ya:yb, X[3]:X[4]]])
    Image.fromarray(np.vstack([lin(Y[0], Y[1]), lin(Y[1], Y[2], False), lin(Y[3], Y[4])]).astype('uint8'), 'RGBA').save(SAI / f'letreiro-{nome}.webp', quality=86, method=6)
    salvar(Image.fromarray(q[62:400, 68:866, :3]), f'tabua-{nome}', 700)

# giz: o que é mais claro que a madeira em volta e quase sem cor vira branco com transparência
def giz(x0, y0, x1, y1, forca=1.0, vao=0):
    c = campo[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)].astype('float32')
    luz, cor = c.mean(-1), c.max(-1) - c.min(-1)
    madeira = cv2.medianBlur(luz.astype('uint8'), 151).astype('float32')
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

# pó de giz em volta do tabuleiro, cada mancha no seu lugar da imagem
folha = np.zeros((1512, 2688, 4), 'uint8')
for x0, y0, x1, y1 in ((770, 240, 855, 420), (1590, 450, 1760, 536), (1590, 563, 1760, 640), (770, 1060, 850, 1200), (1728, 1060, 1800, 1200)):
    g = giz(x0, y0, x1, y1, .8)
    y, x = round(y0 * k), round(x0 * k)
    folha[y:y + g.shape[0], x:x + g.shape[1]] = g
Image.fromarray(folha, 'RGBA').resize((1920, 1080), Image.LANCZOS).save(SAI / 'po.webp', quality=70, method=6)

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

# chapa: moldura de ardósia em 9 partes (border-image), feita com os cantos e as bordas do botão "Descartar"
cel, j, L, M = ler('v2_campo2_celular.jpg'), 1512 / 1449, 40, 24
x0, y0, x1, y1 = (round(v * j) for v in (43, 2323.5, 480, 2531.5))
xm, ym = round(250 * j), round(2440 * j)  # trechos lisos das bordas
linha = lambda ys: np.hstack([cel[ys, x1 - L:x1][:, ::-1], cel[ys, xm:xm + M], cel[ys, x1 - L:x1]])  # a esquerda é o espelho da direita, porque o saco encosta nela
chapa = np.vstack([linha(slice(y0, y0 + L)), linha(slice(ym, ym + M)), linha(slice(y1 - L, y1))])
chapa[L:-L, L:-L] = np.median(cel[y0 + 30:y0 + 60, xm:xm + 120].reshape(-1, 3), 0)
forma, fim = Image.new('L', chapa.shape[1::-1], 0), chapa.shape[0] - 1
ImageDraw.Draw(forma).polygon([(15, 0), (fim - 15, 0), (fim, 13), (fim, fim - 13), (fim - 15, fim), (15, fim), (0, fim - 13), (0, 13)], fill=255)
Image.fromarray(np.dstack([chapa, np.asarray(forma)]), 'RGBA').save(SAI / 'chapa.webp', quality=88, method=6)

# números e sinais em giz: o brilho sobre o preto vira transparência. 14 colunas (0 a 9, + × = ≠) e 3 versões de cada sinal
C = 72
tira = np.zeros((3 * C, 14 * C), 'uint8')


def glifo(folha, cols, lins, c, l, lado, meio=None):
    h, w = folha.shape[0] // lins, folha.shape[1] // cols
    q = folha[l * h:(l + 1) * h, c * w:(c + 1) * w].max(-1).astype('float32')
    q = np.clip((q - 40) / 170, 0, 1)
    ys, xs = np.nonzero(q > .5)
    cx, cy = (xs.min() + xs.max()) // 2, meio or (ys.min() + ys.max()) // 2
    quadro = np.pad(q, lado)[cy + lado - lado // 2:cy + 2 * lado - lado // 2, cx + lado - lado // 2:cx + 2 * lado - lado // 2]
    return np.clip(cv2.resize(quadro, (C, C), interpolation=cv2.INTER_AREA) * 255 * 1.15, 0, 255).astype('uint8')


nums, sinais = ler('v2_giz_numeros.jpg'), ler('v2_giz_sinais.jpg')
for n in range(10):
    tira[:, n * C:(n + 1) * C] = np.tile(glifo(nums, 6, 2, n % 6, n // 6, 410, 420 if n < 6 else 343), (3, 1))
for s in range(4):
    for v in range(3):
        tira[v * C:(v + 1) * C, (10 + s) * C:(11 + s) * C] = glifo(sinais, 4, 3, s, v, 345)
Image.fromarray(np.dstack([np.full(tira.shape + (3,), (239, 230, 214), 'uint8'), tira]), 'RGBA').save(SAI / 'giz.webp', quality=80, method=6)

# mãos das Velhas: cada mão com o objeto dela, sem o fundo magenta e sem a franja rosada; a mesma escala nas seis
def maos_velha(nome):
    im = ler(f'v2_maos_{nome}.jpg').astype(np.float32)
    m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]  # 255 no magenta puro; o tecido roxo da eclipse fica bem abaixo
    claro = np.minimum(im[..., 0], im[..., 2]) > 170  # o halo é claro; o roxo escuro da eclipse não
    a = np.clip(1 - (m - 25) / np.where(claro, 50, 120), 0, 1)
    bg = (m > 230).astype('uint8')
    borda = np.maximum(cv2.dilate(bg, np.ones((31, 31), 'uint8')) - bg, (claro & (m > 60)).astype('uint8'))  # só a faixa em volta do fundo é desmisturada
    mag = np.array([255, 0, 255], np.float32)
    ar = np.maximum(a, .05)[..., None]
    lim = np.clip((im - (1 - ar) * mag) / ar, 0, 255)
    im = np.where((borda > 0)[..., None] & (a < 1)[..., None], lim, im)
    a = np.where(bg > 0, 0, np.where(borda > 0, a, 1))
    a = cv2.GaussianBlur(a.astype(np.float32), (3, 3), 0) * (a > 0)
    rgba = np.dstack([im, a * 255]).astype('uint8')
    meio = rgba.shape[1] // 2
    for lado, parte in (('e', rgba[:, :meio]), ('d', rgba[:, meio:])):
        ys, xs = np.nonzero(parte[..., 3] > 8)
        c = parte[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        c = Image.fromarray(c, 'RGBA')
        c = c.resize((round(c.width * .48), round(c.height * .48)), Image.LANCZOS)  # .48 igual para as seis
        c.save(SAI / f'maos-{nome}-{lado}.webp', quality=82, alpha_quality=90, method=6)


for _n in ('gelo', 'reta', 'eclipse', 'pressa', 'ladra', 'desbotada', 'risca'):
    maos_velha(_n)

# mapa pintado da Feira: só a folha de papel de cada pintura, com o contorno de tinta e sem a madeira
def folha_mapa(arq, caixa, larg, nome):
    """Recorta a folha (máscara por brilho, maior componente, preenchida por dentro). Devolve a caixa exata do recorte, em pixels da pintura."""
    im, pad = ler(arq), 8
    x0, y0, x1, y1 = (round(v * 2688 / 2576) for v in caixa)
    x0 = max(x0 - pad, 0)  # em cima não sobra margem: a madeira ali tem veios claros
    p = im[y0:y1 + pad, x0:x1 + pad]
    m = cv2.morphologyEx((p.min(-1) > 90).astype('uint8'), cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((31, 31), 'uint8'))  # corta as frestas claras da madeira que encostam na folha
    _, rot, st, _ = cv2.connectedComponentsWithStats(m)
    m = (rot == 1 + st[1:, 4].argmax()).astype('uint8')
    fora = np.pad(1 - m, 1, constant_values=1).astype('uint8')
    cv2.floodFill(fora, np.zeros((fora.shape[0] + 2, fora.shape[1] + 2), 'uint8'), (0, 0), 2)
    m = (fora[1:-1, 1:-1] != 2).astype('uint8')  # o que não é fora é papel: o desenho escuro não fura
    m = cv2.dilate(m, np.ones((13, 13), 'uint8'))  # devolve o contorno de tinta
    q = p.astype(int)
    madeira = (q.max(-1) > 66) & (q.max(-1) - q.min(-1) > .36 * q.max(-1)) & (q.min(-1) < 125)  # castanho, mais saturado que o papel: madeira, não tinta
    m = m & ~(madeira & (m - cv2.erode(m, np.ones((31, 31), 'uint8'))).astype(bool)).astype('uint8')  # só na faixa junto à borda
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    ys, xs = np.nonzero(m)
    ya, yb, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = cv2.GaussianBlur(m * 255, (3, 3), 0)
    im = Image.fromarray(np.dstack([p, a])[ya:yb, xa:xb], 'RGBA')
    salvar(im, nome, round(larg * max(1, im.height / im.width)), 80)  # a largura é que manda
    return x0 + xa, y0 + ya, xb - xa, yb - ya


for arq, caixa, larg, nome in (('v2_mapa_pc.jpg', (198, 355, 2380, 1095), 2000, 'mapa-pc'), ('v2_mapa_celular.jpg', (100, 938, 1350, 2488), 1100, 'mapa-celular')):
    print(nome, 'caixa (x, y, w, h):', folha_mapa(arq, caixa, larg, nome))

# as 8 marcas, em grade 4x2 sobre verde
marcas = ler('v2_mapa_marcas.jpg')
for i, nome in enumerate(('mascate', 'evento', 'banco', 'tesouro', 'normal', 'dificil', 'velha', 'feita')):
    h, w = marcas.shape[0] // 2, marcas.shape[1] // 4
    c = marcas[i // 4 * h:(i // 4 + 1) * h, i % 4 * w:(i % 4 + 1) * w].astype('float32')
    verde = c[..., 1] - np.maximum(c[..., 0], c[..., 2])
    a = 1 - np.clip((verde - 4) / 40, 0, 1) ** .7  # corte mais seco que o sem_verde: o halo das lanternas e a sombra da relva não deixam mancha verde
    a = np.clip(cv2.erode(a, np.ones((3, 3), 'uint8')), 0, 1)
    c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) - 4 * (1 - a))
    ys, xs = np.nonzero(a > .5)
    salvar(Image.fromarray(np.dstack([c, a * 255]).astype('uint8')[ys.min() - 4:ys.max() + 4, xs.min() - 4:xs.max() + 4], 'RGBA'), f'marca-{nome}', 200)

# tampinhas das Trapaças: as 25 + a seta do Molde numa folha só (tampas.webp, 6 colunas x 5 linhas), cada tampa rente à borda dentada e com o mesmo diâmetro
def tampas(grossa=True, lado=160, saida='tampas'):
    def da_folha(nome, n):
        v = ler(nome).astype('float32')
        verde = v[..., 1] - np.maximum(v[..., 0], v[..., 2])
        a = 1 - np.clip((verde - 12) / 100, 0, 1)
        v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]))
        _, _, st, _ = cv2.connectedComponentsWithStats((a > .5).astype('uint8'), connectivity=8)
        caixas = sorted([s for s in st[1:] if s[4] > 20000], key=lambda s: (int((s[1] + s[3] / 2) / (v.shape[0] / 2)), s[0]))
        assert len(caixas) >= n, (nome, len(caixas))
        return [np.dstack([v, a * 255])[y:y + h, x:x + w] for x, y, w, h, _a in caixas[:n]]  # as lisas, no fim, ficam de fora

    # a-d: seis cada, menos a d (cinco: a sexta é lisa); a da peça: prumo, sino, dominó
    todas = [c for nome, n in [('v2_tampinhas_a.jpg', 6), ('v2_tampinhas_b.jpg', 6), ('v2_tampinhas_c.jpg', 6), ('v2_tampinhas_d.jpg', 5), ('v2_peca_tampinhas.jpg', 3)] for c in da_folha(nome, n)]
    folha = Image.new('RGBA', (6 * lado, 5 * lado))
    for i, c in enumerate(todas):
        d = max(c.shape[:2])
        q = np.zeros((d, d, 4), 'float32')
        q[(d - c.shape[0]) // 2:(d - c.shape[0]) // 2 + c.shape[0], (d - c.shape[1]) // 2:(d - c.shape[1]) // 2 + c.shape[1]] = c
        if grossa:  # engrossa a tinta do desenho interno (só o miolo; a borda dentada fica como está)
            rgb = q[..., :3]
            miolo = cv2.circle(np.zeros((d, d), 'uint8'), (d // 2, d // 2), int(d * .36), 1, -1)
            q[..., :3] = np.where(miolo[..., None] > 0, np.minimum(rgb, cv2.erode(rgb, np.ones((3, 3), 'uint8'))), rgb)
        folha.paste(Image.fromarray(q.astype('uint8'), 'RGBA').resize((lado - 4, lado - 4), Image.LANCZOS), (i % 6 * lado + 2, i // 6 * lado + 2))
    folha.save(SAI / f'{saida}.webp', quality=82, alpha_quality=80, method=6)
    return len(todas)


tampas()

# Caderno e fim de partida: livro aberto, abas, folha solta, selos e o giz da vitória (k = 2688 / 2576, definido mais acima)
# contorno do livro à mão, na escala 2576 (a cor da capa é a da madeira, então não dá para separar por cor)
POLI = [(207, 495), (211, 477), (224, 470), (280, 468), (292, 457), (320, 452), (700, 444), (1200, 441), (1290, 447), (1335, 450), (1500, 442), (2000, 444), (2280, 457), (2310, 466), (2338, 472), (2355, 484), (2365, 505), (2366, 1300), (2352, 1326), (2332, 1334), (1349, 1334), (1362, 1380), (1376, 1410), (1377, 1433), (1350, 1414), (1323, 1428), (1318, 1400), (1308, 1360), (1304, 1334), (242, 1334), (222, 1324), (208, 1300)]
def livro_recorte():
    im = ler('v2_caderno_pc.jpg')
    x0, y0, x1, y1 = (round(v * k) for v in (195, 425, 2380, 1447))
    m = np.zeros(im.shape[:2], 'uint8')
    cv2.fillPoly(m, [np.array([(round(x * k), round(y * k)) for x, y in POLI], np.int32)], 255)
    m = cv2.dilate(m, np.ones((5, 5), 'uint8'))
    a = cv2.GaussianBlur(m, (3, 3), 0)[y0:y1, x0:x1]
    return np.dstack([im[y0:y1, x0:x1], a]), (x0, y0)
def giz2(img, x0, y0, x1, y1):
    c = img[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)].astype('float32')
    luz, cor = c.mean(-1), c.max(-1) - c.min(-1)
    madeira = cv2.medianBlur(luz.astype('uint8'), 151).astype('float32')
    a = np.clip((luz - madeira - 22) / 95, 0, 1) * np.clip((95 - cor) / 35, 0, 1)
    return np.dstack([np.full(c.shape, (239, 230, 214), 'uint8'), (a * 255).astype('uint8')])


def novo_caderno():
    r, _ = livro_recorte()
    salvar(Image.fromarray(r, 'RGBA'), 'livro', 2000, 80)
    ach = pecas('v2_caderno_pecas.jpg', 70)
    assert len(ach) == 6, len(ach)
    print([im.size for im in ach])
    v = np.asarray(ach[2]).astype('float32')  # os furos de cima são buracos fechados: tira o verde também de dentro
    verde = v[..., 1] - np.maximum(v[..., 0], v[..., 2])
    v[..., 3] = np.minimum(v[..., 3], 255 * (1 - np.clip((verde - 12) / 100, 0, 1)))
    v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2]))
    ach[2] = Image.fromarray(v.astype('uint8'), 'RGBA')
    salvar(ach[2], 'folha-solta', 520, 82)  # as duas abas da folha saíram: a aba agora é do papel do livro
    for i, im in enumerate(ach[3:], 1):  # o mesmo fator nos três: o disco tem o mesmo diâmetro
        f = 140 / 410
        im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).save(SAI / f'selo-{i}.webp', quality=85, alpha_quality=85, method=6)
    vit = ler('v2_vitoria_pc.jpg')
    Image.fromarray(giz2(vit, 220, 435, 1100, 1335), 'RGBA').save(SAI / 'velha-venceu.webp', quality=80, method=6)



novo_caderno()


# Caderno no celular e o # de giz da derrota
def livro_celular():
    """O caderno em pé da pintura (v2_caderno_celular.jpg, 1512x2688), só a capa e as folhas, para border-image (cantos e lombada ficam, o meio estica)."""
    im = ler('v2_caderno_celular.jpg')
    x0, y0, x1, y1 = 150, 765, 1360, 2625
    m = np.zeros(im.shape[:2], 'uint8')
    cv2.rectangle(m, (159, 777), (1349, 2610), 255, -1, cv2.LINE_AA)
    r = 40  # cantos arredondados da capa
    for cx, cy, sx, sy in ((159, 777, 1, 1), (1349, 777, -1, 1), (159, 2610, 1, -1), (1349, 2610, -1, -1)):
        disco = np.zeros_like(m)
        cv2.circle(disco, (cx + sx * r, cy + sy * r), r, 255, -1, cv2.LINE_AA)
        canto = np.zeros_like(m)
        cv2.rectangle(canto, (min(cx, cx + sx * r), min(cy, cy + sy * r)), (max(cx, cx + sx * r), max(cy, cy + sy * r)), 255, -1)
        m = np.where((canto > 0) & (disco == 0), 0, m).astype('uint8')
    a = cv2.GaussianBlur(m, (3, 3), 0)
    c = np.dstack([im, a])[y0:y1, x0:x1]
    salvar(Image.fromarray(c, 'RGBA'), 'livro-celular', 1200, 80)


def velha_empate():
    """O # empatado: o mesmo recorte e a mesma escala de velha-venceu, para as duas trocarem sem pulo."""
    Image.fromarray(giz2(ler('v2_derrota_pc.jpg'), 220, 435, 1100, 1335), 'RGBA').save(SAI / 'velha-empate.webp', quality=80, method=6)


livro_celular()
velha_empate()


def aba():
    """Aba do Caderno (ideia em v2_caderno_abas_ideia.png): o papel da própria pintura do livro, sem as pautas, com o contorno de tinta. Embaixo fica aberta: entra atrás da página."""
    w, h, e = 520, 190, 3
    papel = ler('v2_caderno_pc.jpg')[round(480 * k):, round(480 * k):][:h, :w]
    papel = cv2.GaussianBlur(cv2.morphologyEx(papel, cv2.MORPH_CLOSE, np.ones((13, 1), 'uint8')), (3, 3), 0)  # a pauta é mais escura que o papel
    def curva(a, b, c, n=16):
        return [tuple((1 - u) ** 2 * np.array(a) + 2 * u * (1 - u) * np.array(b) + u * u * np.array(c)) for u in np.linspace(0, 1, n)]
    lado = [(6, h + 8), (10, 120)] + curva((10, 120), (24, 60), (34, 34)) + curva((34, 34), (43, 8), (74, 9))
    topo = [(200, 6), (330, 10)]
    forma = np.array([(x * e, y * e) for x, y in lado + topo + [(w - x, y + 1) for x, y in lado[::-1]]], np.int32)
    m, t = np.zeros((h * e, w * e), 'uint8'), np.zeros((h * e, w * e), 'uint8')
    cv2.fillPoly(m, [forma], 255)
    cv2.polylines(t, [forma], False, 255, 5 * e, cv2.LINE_AA)
    for x0, y0, x1, y1 in ((52, 40, 70, 22), (60, 46, 84, 22), (446, 24, 464, 44), (440, 30, 452, 44)):  # hachura dos cantos, como na página
        cv2.line(t, (x0 * e, y0 * e), (x1 * e, y1 * e), 150, 2 * e, cv2.LINE_AA)
    m, t = (cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA).astype('float32') / 255 for v in (np.maximum(m, t), t))
    cor = papel * (1 - t[..., None]) + np.array([43, 23, 18]) * t[..., None]
    Image.fromarray(np.dstack([cor, m * 255]).astype('uint8'), 'RGBA').save(SAI / 'aba.webp', quality=85, method=6)


aba()

# abertura e final: quatro quadros 4:3 cada; o essencial fica no quadrado do meio
for parte in ('abertura', 'final'):
    for i in range(1, 5):
        salvar(Image.open(REF / f'v2_{parte}_{i}.jpg').convert('RGB'), f'{parte}-{i}', 1440, 76)

# quem atende nos eventos e no Banco da praça, sem o verde; o corpo termina reto na borda de baixo
for nome in ('troca', 'ourives', 'afiador', 'banco'):
    v = np.pad(ler(f'v2_evento_{nome}.jpg'), ((0, 4), (0, 0), (0, 0)), mode='edge')
    im = sem_verde(v)
    salvar(im.crop((0, 0, im.width, im.height - 4)), f'pessoa-{nome}', 1000, 80)

# bloco de gelo da Velha do Gelo: inteiro e rachado, na mesma escala, sem o magenta
v = ler('v2_gelo.jpg').astype('float32')
m = np.minimum(v[..., 0], v[..., 2]) - v[..., 1]  # 255 no magenta puro; o azul do gelo e a tinta ficam perto de zero
a = cv2.erode((1 - np.clip((m - 25) / 60, 0, 1)).astype('float32'), np.ones((3, 3), 'uint8'))
v[..., 0] = np.minimum(v[..., 0], np.maximum(v[..., 1], 43))  # tira a franja rosada do contorno
meio, caixas = v.shape[1] // 2, []
for x0 in (0, meio):
    ys, xs = np.nonzero(a[:, x0:x0 + meio] > .5)
    caixas.append((x0 + (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2, max(np.ptp(xs), np.ptp(ys)) // 2 + 4))
r = max(c[2] for c in caixas)
for (cx, cy, _), nome in zip(caixas, ('gelo', 'gelo-rachado')):
    salvar(Image.fromarray(np.dstack([v, a * 255]).astype('uint8')[cy - r:cy + r, cx - r:cx + r], 'RGBA'), nome, 360, 82)
