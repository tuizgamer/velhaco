"""Recorta as peças da mesa, as poses da gralha e o fundo de madeira (referencias-design/, fora do git) para src/arte/mesa.
Uso: python ferramentas/recortar-mesa.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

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

# madeira: duas tábuas limpas do campo aprovado, esticadas no sentido do veio e espelhadas
campo, k = ler('v2_campo_pc.jpg'), 2688 / 2576
corte = lambda x0, y0, x1, y1: Image.fromarray(campo[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)])
linhas = []
for i in range(8):
    t = corte(*[(1458, 296, 1735, 540), (1458, 566, 1735, 842)][i % 2]).resize((1000, 250), Image.LANCZOS)
    t = t if i // 2 % 2 == 0 else t.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    par = Image.new('RGB', (2000, 250))
    par.paste(t, (0, 0))
    par.paste(t.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (1000, 0))
    a = np.asarray(par, float)
    a *= (190 / a.mean()) * .52 * [1, .93, 1.05, .97][i % 4]  # mesma luz em todas as tábuas
    a[:3] *= .35
    a[3:6] *= .75
    linhas.append(np.clip(a, 0, 255))
Image.fromarray(np.vstack(linhas).astype('uint8')).save(SAI / 'madeira.webp', quality=62, method=6)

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
