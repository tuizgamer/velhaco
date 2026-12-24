"""Tampinhas com acabamento: as 3 tampas vazias (Rodada 26) com os desenhos já aprovados de tampas.webp por cima.
Sai uma folha por acabamento, na mesma grade de 6 x 5. Rodar na raiz: python ferramentas/recortar-acabamentos.py <pasta campo-ideias>"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

REF, ARTE = Path(sys.argv[1]), Path('src/arte/mesa')
C = 160
folha = Image.open(ARTE / 'tampas.webp').convert('RGBA')
assert folha.size == (6 * C, 5 * C)
celula = [np.asarray(folha.crop((i % 6 * C, i // 6 * C, i % 6 * C + C, i // 6 * C + C))) for i in range(30)]
usadas = [i for i, a in enumerate(celula) if (a[..., 3] > 200).sum() > C * C * .4]
latao = np.maximum(np.median(np.stack([celula[i][..., :3] for i in usadas]).astype(float), 0).mean(2), 1)  # a tampa lisa: a mediana apaga os desenhos
yy, xx = np.mgrid[:C, :C]
raio = np.hypot(xx - C / 2 + .5, yy - C / 2 + .5)
centro = np.clip((C * .375 - raio) / 3, 0, 1)  # só o miolo plano: a borda dentada é da tampa nova
ELIPSE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))


def tampa(nome):
    a = np.asarray(Image.open(next(REF.glob(f'ac-tampa-{nome}-novo.*'))).convert('RGB'))
    m = (np.abs(a.astype(int) - a[8, 8].astype(int)).sum(2) > 90).astype('uint8')
    maior = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0], key=cv2.contourArea)
    m = cv2.drawContours(np.zeros_like(m), [maior], -1, 1, -1)
    m = cv2.erode(m, ELIPSE)  # tira o fio verde do contorno
    x, y, w, h = cv2.boundingRect(m)
    im = Image.fromarray(np.dstack([a, m * 255])[y:y + h, x:x + w]).resize((C - 4, C - 4), Image.LANCZOS)
    o = np.zeros((C, C, 4), 'uint8')
    o[2:-2, 2:-2] = np.asarray(im)
    return o


def objeto(i):
    """tinta (1 = papel, 0 = traço) e a silhueta cheia do desenho."""
    q = np.clip(celula[i][..., :3].astype(float).mean(2) / latao, 0, 1)
    q = np.where(q > .93, 1, q) * centro + 1 - centro
    traco = cv2.morphologyEx((q < .72).astype('uint8'), cv2.MORPH_CLOSE, ELIPSE)
    fora = traco.copy()
    cv2.floodFill(fora, np.zeros((C + 2, C + 2), 'uint8'), (C // 2, 2), 2)
    cheio = ((fora != 2) & (raio < C * .375)).astype('uint8')
    cheio = cv2.morphologyEx(cheio, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    return q, cv2.GaussianBlur(cv2.dilate(cheio, ELIPSE).astype(float), (0, 0), 1)


for nome in ('brilho', 'holo', 'prisma'):
    vazia, saida = tampa(nome), Image.new('RGBA', folha.size)
    cor = vazia[..., :3].astype(float)
    claro = np.percentile(cor[raio < C * .33], 82, axis=0)
    veu = np.clip((C * .34 - raio) / (C * .12), 0, 1) * .35  # o padrão perde força no meio, onde fica o desenho
    for i in usadas:
        q, cheio = objeto(i)
        a = np.maximum(veu, cheio)[..., None]
        rgb = (cor * (1 - a) + claro * a) * q[..., None]
        saida.paste(Image.fromarray(np.dstack([np.clip(rgb, 0, 255).round().astype('uint8'), vazia[..., 3]])), (i % 6 * C, i // 6 * C))
    saida.save(ARTE / f'tampas-{nome}.webp', quality=88, method=6)
    print(nome, len(usadas), f'{(ARTE / f"tampas-{nome}.webp").stat().st_size / 1024:.0f} KB')
