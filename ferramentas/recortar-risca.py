"""A mesa da Dona Risca no celular em pé, da imagem sem texto (referencias-design/campo-ideias/dr1-celular-vazia-novo) em 3 camadas:
o topo (Velha, lampião e começo da mesa; preso no alto e escalado pela largura, esfumado embaixo), o pano (liso, pode esticar)
e o guardanapo de renda dos dois botões de baixo (mostrado sempre na proporção dele). Números em src/estilo/campo-risca.css.
Uso: python ferramentas/recortar-risca.py [pasta das imagens]   (precisa de Pillow, numpy e opencv)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / 'src/arte/mesa'
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta
vazia = np.asarray(Image.open(REF / 'dr1-celular-vazia-novo.jpeg').convert('RGB')).copy()  # 1512 x 2688


def salvar(a, nome, larg, q=85):
    im = Image.fromarray(a)
    im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(ARTE / nome, quality=q, method=6)
    print(f'{nome}: {im.size} {(ARTE / nome).stat().st_size / 1024:.1f} KB')


# (a) topo: opaco até 780, some até 1100 (a beirada da mesa à direita acaba antes, em ~550)
alfa = (np.clip((1100 - np.arange(1100)) / 320, 0, 1) * 255).astype('uint8')
salvar(np.dstack([vazia[:1100], np.repeat(alfa[:, None], vazia.shape[1], 1)]), 'risca-topo.webp', 1080)

# (b) pano: onde há Velha e guardanapo entra o pano vizinho espelhado (sem emenda)
pano = vazia.copy()
pano[:1100] = pano[1100:2200][::-1]
pano[2270:] = pano[2 * 2270 - 2688:2270][::-1]
salvar(pano, 'risca-pano.webp', 756, 80)

# (c) guardanapo da esquerda; o pano em volta das pontas da renda fica transparente
x0, y0, x1, y1 = 68, 2312, 730, 2650
g = vazia[y0:y1, x0:x1]
escuro = (cv2.cvtColor(g, cv2.COLOR_RGB2GRAY) < 75).astype('uint8')
escuro = cv2.copyMakeBorder(escuro, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
cv2.floodFill(escuro, None, (0, 0), 2)
fora = (escuro[1:-1, 1:-1] == 2).astype('float32')
a = (255 * (1 - cv2.GaussianBlur(fora, (0, 0), .8))).astype('uint8')
salvar(np.dstack([g, a]), 'risca-renda.webp', x1 - x0, 90)
