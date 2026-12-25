"""Campos à venda (VEL-120: lousa, pano e cordel; VEL-163: caju, barco e quintal), das imagens de referencias-design/campo-ideias/campos-a-venda (cv-*).
Sai em src/arte/mesa: chao-<c>-pc e -cel (o fundo vazio), obj-<c> e fx-<c> (objeto parado e os 15 quadros do efeito), campo-mini-<c> (Armazém),
corda-pano-* e risco-cordel-* (linhas do tabuleiro), lampioes-* (corda com os 5 lampiões); em src/arte/ui, tampa-pano (anel vazio).
Na 2ª leva, linha-<c>-* (graveto, tinta e risco na terra) e ui/tampa-<c> (castanha, corda e buraco); o caju vem em fundo magenta, por causa das folhas.
obj-barco tem os dois rostos da carranca lado a lado (normal e de olhos arregalados); obj-quintal, o cordão e o pião, que balança sozinho.
As vazias da 1ª leva vieram sem três coisas, refeitas aqui com pedaços da própria arte: a área de JOGADAS no computador (cópia da área do Baralho),
as caixas da lousa no celular (mais altas, para caber o texto) e, no cordel do celular, a feira menor e mais alta, para os lampiões não cobrirem o tabuleiro.
Uso: python ferramentas/recortar-campos.py   (precisa de Pillow, numpy e opencv)
"""
import sys
from importlib import import_module
from pathlib import Path
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent)); O = import_module('recortar-objetos')
R = Path(__file__).resolve().parent.parent; D = R / 'referencias-design/campo-ideias/campos-a-venda'; S = R / 'src/arte/mesa'
PIAO = [(140, 50), (213, 50), (215, 82), (262, 86), (292, 110), (306, 160), (304, 200), (291, 236), (281, 258), (273, 275), (268, 290), (262, 304), (267, 326), (267, 340), (258, 342), (249, 330), (241, 311), (229, 304), (210, 292), (180, 268), (150, 246), (128, 232), (108, 200), (108, 140), (140, 100)]
NAVY, CREME = np.array([20, 40, 56], 'float32'), np.array([246, 232, 208], 'float32')
ler = lambda n: np.asarray(Image.open(D / f'cv-{n}.jpeg').convert('RGB')).astype('float32')


def salvar(a, nome, tam=None, q=84, pasta=S):
    im = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'))
    if tam: im = im.resize(tam, Image.LANCZOS)
    im.save(pasta / f'{nome}.webp', quality=q, method=6)
    print(f"{nome}: {im.size} {(pasta / f'{nome}.webp').stat().st_size / 1024:.0f} KB")


def tinta(a):  # quanto há de creme (0 a 1) num desenho creme sobre o azul da noite
    return np.clip(((a - NAVY) @ (CREME - NAVY) / ((CREME - NAVY) @ (CREME - NAVY)) - .12) / .76, 0, 1)


def pintar(im, a, x, y):  # a: 0 a 1, desenho creme
    h, w = a.shape; z = im[y:y + h, x:x + w]
    z[:] = z * (1 - a[..., None]) + CREME * a[..., None]


def pena(h, w, n, lados):  # máscara com a beirada macia nos lados pedidos (c, b, e, d)
    m = np.ones((h, w), 'float32'); r = np.linspace(0, 1, n, dtype='float32')
    if 'c' in lados: m[:n] *= r[:, None]
    if 'b' in lados: m[-n:] *= r[::-1, None]
    if 'e' in lados: m[:, :n] *= r
    if 'd' in lados: m[:, -n:] *= r[::-1]
    return m[..., None]


def jogadas(im, x0, x1, y0, y1, sobe):  # a área do Baralho, copiada para cima
    p = im[y0:y1, x0:x1].copy(); z = im[y0 - sobe:y1 - sobe, x0:x1]
    p += np.median(z, (0, 1)) - np.median(p, (0, 1)); m = pena(*p.shape[:2], 8, 'cbed')
    z[:] = z * (1 - m) + p * m


def lousa_cel(im):  # caixas de Descartar e Baralho: o topo sobe até perto da tábua
    x0, x1, a, b, c = 62, 1450, 2362, 2404, 2606
    p = cv2.resize(im[b:c, x0:x1], (x1 - x0, c - a), interpolation=cv2.INTER_AREA); m = pena(c - a, x1 - x0, 8, 'cb')
    im[a:c, x0:x1] = im[a:c, x0:x1] * (1 - m) + p * m


def cordel_cel(im):
    x0, x1 = 46, 1464
    feira = tinta(im[352:606, x0:x1]).copy(); cx = [tinta(im[1380:1720, x0:560]).copy(), tinta(im[1380:1720, 950:x1]).copy()]
    for y0, y1 in ((345, 612), (1370, 1730)): im[y0:y1] = im[660:660 + y1 - y0]  # limpa com o azul liso do meio, borda junto
    f = cv2.resize(feira, None, fx=.62, fy=.62, interpolation=cv2.INTER_AREA); h, w = f.shape
    f[:8] *= np.linspace(0, 1, 8)[:, None]
    tira = np.hstack([f[:, ::-1], f, f[:, ::-1]]); meio = (tira.shape[1] - (x1 - x0)) // 2  # aos lados, a mesma feira espelhada
    pintar(im, tira[:, meio:meio + x1 - x0], x0, 492 - h)
    for c, lado in zip(cx, (0, 1)):
        c = cv2.resize(c, None, fx=.48, fy=.48, interpolation=cv2.INTER_AREA); pintar(im, c, x1 - c.shape[1] if lado else x0, 1745 - c.shape[0])


def lampioes(nome, tela, x0, x1, y0, y1, centros, corda, boca, dy, larg):
    """A corda com os 5 lampiões. Os dois primeiros vêm tampados: abaixo da corda (boca) entra a cópia do 3º; dy = quanto
    cada um está acima dele. corda = altura dela na ponta, em cada lampião e na outra ponta: acima dela é a feira, que sai; entre os lampiões, também."""
    a = tinta(tela[y0:y1, x0:x1]); m = int((centros[1] - centros[0]) * .48); c3 = centros[2] - x0
    for c, s in zip(centros[:2], dy):
        c -= x0; ini = boca - y0 - s
        a[ini:, c - m:c + m] = np.vstack([a[ini + s:, c3 - m:c3 + m], np.zeros((s, 2 * m), 'float32')])
    xs, ys = np.arange(x0, x1), np.arange(y0, y1)[:, None]; alto = np.interp(xs, [x0, *centros, x1], corda)
    perto = np.min([np.abs(xs - c) for c in centros], 0) < m * .62
    a[(ys < alto - np.where(perto, .055, .035) * (centros[1] - centros[0])) | (~perto & (ys > alto + .05 * (centros[1] - centros[0])))] = 0
    salvar(np.dstack([np.broadcast_to(CREME, (*a.shape, 3)), a * 255]), nome, (larg, round(larg * a.shape[0] / a.shape[1])))


def verde(nome, x, y, w, h, rosa=False):  # peça da folha verde (ou magenta), na moldura justa
    c = ler(nome)[y:y + h, x:x + w]; v = lambda p: np.minimum(p[..., 0], p[..., 2]) - p[..., 1] if rosa else p[..., 1] - np.maximum(p[..., 0], p[..., 2])
    ref = np.median(c[:8].reshape(-1, 3), 0); a = np.clip((1 - np.clip(v(c) / v(ref), 0, 1) - .12) / .78, 0, 1)
    cor = np.clip((c - ref * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255); cor -= np.maximum(v(cor), 0)[..., None] * ([1, 0, 1] if rosa else [0, 1, 0])
    ys, xs = np.nonzero(a > .4)
    return np.dstack([cor, a * 255])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def corda(q):  # o meio da corda, sem os nós, emendado na volta da trança até dar a linha inteira
    h, w = q.shape[:2]; q = q[:, int(w * .16):int(w * .84)]; ys = np.nonzero(q[..., 3].mean(1) > 60)[0]; q = q[ys.min() - 4:ys.max() + 5]
    e = 18 / q.shape[0]; q = cv2.resize(q, None, fx=e, fy=e, interpolation=cv2.INTER_AREA); w = q.shape[1]; j = 60
    ini = min(range(20, 80), key=lambda i: np.abs(q[:, i:i + j] - q[:, w - j:]).sum())  # onde o começo repete o fim
    r = q
    while r.shape[1] < 950: r = np.hstack([r, q[:, ini + j:]])
    return r[:, :950]


def linha(q, nome, h=16):  # deitada e em pé, nas medidas de risco-h e risco-v; com galhinho ou farelo é mais alta (h), e o --e do campo acompanha
    q = np.pad(cv2.resize(q, (950, h), interpolation=cv2.INTER_AREA), ((5, 5), (0, 0), (0, 0)))
    salvar(q, nome + '-h', (950, h + 10), 86); salvar(np.rot90(q), nome + '-v', (h + 10, 950), 86)


def quadrada(q):  # peça no meio de um quadrado, sem deformar
    h, w = q.shape[:2]; n = max(h, w); r = np.zeros((n, n, 4), 'float32'); y, x = (n - h) // 2, (n - w) // 2; r[y:y + h, x:x + w] = q
    return r


def rostos(corpo):  # a carranca normal e a de olhos arregalados, no lugar e no tamanho da que veio na caixa 1
    ys, xs = np.nonzero(corpo[..., 3] > 40); x, y, w, h = xs.min(), ys.min(), np.ptp(xs) + 1, np.ptp(ys) + 1; r = []
    for lado in (0, 1344):
        q = verde('barco-olhos', lado, 0, 1344, 1512); f = np.zeros_like(corpo); f[y:y + h, x:x + w] = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA).clip(0, 255); r.append(f)
    return r


def piao(corpo):  # o cordão e o pião, em dois quadros: o contorno dele, até a ponta, separa os dois
    m = np.zeros(corpo.shape[:2], 'uint8'); cv2.fillPoly(m, [np.array(PIAO)], 1); r = [corpo.copy(), corpo.copy()]
    r[0][m == 1, 3] = 0; r[1][m == 0, 3] = 0
    return r


if __name__ == '__main__':
    for c in ('lousa', 'pano', 'cordel', 'caju', 'barco', 'quintal'):
        pc, cel = ler(c + '-computador-vazia'), ler(c + '-celular-vazia')
        if c == 'lousa': jogadas(pc, 2022, 2626, 1130, 1454, 352); lousa_cel(cel)
        if c == 'pano':
            m = pena(68, 1512, 8, 'cb'); cel[54:122] = cel[54:122] * (1 - m) + cel[122:190] * m  # o bordado passava atrás do menu e da fase
            jogadas(pc, 2010, 2630, 1122, 1450, 348)
        if c == 'cordel':
            cordel_cel(cel)
            for im, y0, y1, x0, x1, de in ((pc, 100, 172, 60, 780, 800), (cel, 80, 200, 60, 1450, 700), (cel, 200, 345, 430, 1120, 700)): im[y0:y1, x0:x1] = im[de:de + y1 - y0, x0:x1]  # sem estrela atrás do placar: ao lado do saldo ela parecia um sinal
        salvar(pc, f'chao-{c}-pc', (1920, 1080)); salvar(cel, f'chao-{c}-cel', (1080, 1920))
        salvar(ler(c + '-celular')[400:2120, (x := 111 if c == 'cordel' else 20):x + 1290], f'campo-mini-{c}', (360, 480))
        im = ler(c + '-objeto'); cx, W, H = O.caixas(im)
        qs = [O.limpa(im, *cx[i][:2], W, H, c == 'caju') for i in range(16)]; corpos = rostos(qs[0]) if c == 'barco' else piao(qs[0]) if c == 'quintal' else [qs[0]]
        if c == 'cordel':
            for q in qs[1:]: q[qs[0][..., 3] > 40, 3] = 0  # a estrela cadente passa por trás da lua
        ys, xs = np.nonzero(np.max([q[..., 3] for q in qs], 0) > 40)
        y0, y1, x0, x1 = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
        lg = 260; al = round(lg * (y1 - y0) / (x1 - x0)); corpo = np.nonzero(qs[0][y0:y1, x0:x1, 3] > 40)
        px = lambda q: Image.fromarray(q[y0:y1, x0:x1], 'RGBA').resize((lg, al), Image.LANCZOS)
        t = Image.new('RGBA', (lg * 15, al))
        for i, q in enumerate(qs[1:]): t.paste(px(q), (i * lg, 0))
        t.save(S / f'fx-{c}.webp', quality=82, method=6)
        Image.fromarray(np.hstack([q[y0:y1, x0:x1] for q in corpos]), 'RGBA').save(S / f'obj-{c}.webp', quality=86, method=6)
        n = lambda v, t: f'{v.min() / t:.3f} a {v.max() / t:.3f}'
        print(f"fx-{c}: {lg}x{al} {(S / f'fx-{c}.webp').stat().st_size / 1024:.0f} KB; r {al / lg:.4f}; corpo x {n(corpo[1], x1 - x0)} y {n(corpo[0], y1 - y0)}")
    salvar(verde('pano-pecas', 420, 180, 1200, 1230), 'tampa-pano', (256, 256), 86, R / 'src/arte/ui')
    linha(corda(verde('pano-pecas', 60, 1500, 1900, 240)), 'corda-pano')
    risco = verde('cordel-pecas', 60, 1540, 1900, 240); risco[..., :3] = CREME  # uma cor só: a beirada vinha arroxeada
    linha(risco, 'risco-cordel')
    lampioes('lampioes-cel', ler('cordel-celular'), 40, 1472, 572, 886, [218, 488, 757, 1026, 1296], [580, 603, 617, 628, 620, 603, 580], 640, (24, 8), 1040)
    lampioes('lampioes-pc', ler('cordel-computador'), 38, 798, 756, 986, [147, 289, 427, 566, 705], [764, 783, 793, 798, 794, 782, 766], 806, (14, 4), 540)
    for c, tampa, fio, h in (('caju', (640, 280, 740, 1040), (60, 1520, 1940, 200), 32), ('barco', (360, 160, 1320, 1320), (100, 1580, 1840, 300), 16), ('quintal', (460, 220, 1120, 1120), (90, 1500, 1880, 290), 44)):
        salvar(quadrada(verde(c + '-pecas', *tampa, c == 'caju')), 'tampa-' + c, (256, 256), 86, R / 'src/arte/ui')
        q = verde(c + '-pecas', *fio, c == 'caju')
        if c == 'barco': q[..., :3] = CREME
        if c == 'quintal': q[..., :3] += (np.array([240, 205, 155], 'float32') - q[..., :3]) * .4  # mais claro que a terra, para o tabuleiro aparecer
        linha(q, 'linha-' + c, h)
