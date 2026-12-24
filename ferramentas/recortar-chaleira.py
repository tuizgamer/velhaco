"""Chaleira da Velha do Gelo: tira o verde da folha de quadros (referencias-design/props-animados/chaleira) e grava mesa/chaleira.webp, 9 quadros lado a lado
(0 parada, 1 e 2 a tampa treme, 3 a 7 o vapor sobe, 8 parada). Os passos estão em campo-velhas.css.
Uso: python ferramentas/recortar-chaleira.py   (precisa de Pillow, numpy e opencv)
"""
from pathlib import Path
import cv2, numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent; D = R / 'referencias-design/props-animados/chaleira'
im = np.asarray(Image.open(D / 'chaleira-animation-loop-novo.jpeg').convert('RGB')).astype('float32')
g = im[..., 1] - np.maximum(im[..., 0], im[..., 2])
# as 16 caixas verdes
m = cv2.morphologyEx((g > 60).astype('uint8'), cv2.MORPH_CLOSE, np.ones((9, 9), 'uint8'))
cx = sorted([c[:4] for c in cv2.connectedComponentsWithStats(m)[2][1:] if c[4] > 60000], key=lambda c: (round(c[1] / 460), c[0]))
assert len(cx) == 16, len(cx)
W, H = min(c[2] for c in cx) - 12, min(c[3] for c in cx) - 12
def limpa(i):
    x, y = cx[i][0] + 6, cx[i][1] + 6
    c = im[y:y + H, x:x + W].copy(); v = c[..., 1] - np.maximum(c[..., 0], c[..., 2])
    ref = np.median(c[5:60, 120:300].reshape(-1, 3), 0); a = 1 - np.clip(v / (ref[1] - max(ref[0], ref[2])) , 0, 1)
    a = np.clip((a - .12) / .78, 0, 1); a[:62, :80] = 0  # o número do canto
    cor = np.clip((c - ref * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255)
    cor[..., 1] = np.minimum(cor[..., 1], np.maximum(cor[..., 0], cor[..., 2]))  # sem franja verde
    return np.dstack([cor, a * 255])
corpo = limpa(0)
alvo = cv2.cvtColor(corpo[..., :3].clip(0, 255).astype('uint8'), cv2.COLOR_RGB2GRAY).astype('float32')[230:, 100:330]
Q = []
for i in range(9):
    q = limpa(i); c = cv2.cvtColor(q[..., :3].clip(0, 255).astype('uint8'), cv2.COLOR_RGB2GRAY).astype('float32')[230:, 100:330]
    (dx, dy), _ = cv2.phaseCorrelate(alvo, c)
    Q.append(np.clip(cv2.warpAffine(q, np.float32([[1, 0, -dx], [0, 1, -dy]]), (W, H)), 0, 255).astype('uint8'))
im = Image.fromarray(np.hstack([q[70:376, 60:436] for q in Q]))  # a caixa que contém a chaleira e o vapor em todos os quadros
saida = R / 'src/arte/mesa/chaleira.webp'
im.resize((2700, 244), Image.LANCZOS).save(saida, quality=84, method=6)
print(f'{saida.stat().st_size / 1024:.1f} KB')
