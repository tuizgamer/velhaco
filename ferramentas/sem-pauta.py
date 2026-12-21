"""Tira a pauta (linhas horizontais) das folhas de caderno pintadas em src/arte/mesa, no lugar.
Uso: python ferramentas/sem-pauta.py   (precisa de Pillow, numpy e opencv)

Acha traços escuros, longos e horizontais sobre papel claro e apaga com inpaint; o alfa é preservado.
Roda de novo sem estrago (sem linha para achar, quase nada muda).
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

MESA = Path(__file__).resolve().parent.parent / 'src/arte/mesa'
# fração da largura que um traço precisa ter para ser pauta; menu-pc e livro têm sombra e vinco que quebram a linha em pedaços curtos
FOLHAS = {'menu-celular': 18, 'menu-pc': 200, 'livro': 200, 'livro-celular': 18, 'folha-solta': 18}


def sem_pauta(im, fracao):
    alfa = im.getchannel('A') if im.mode == 'RGBA' else None
    bgr = cv2.cvtColor(np.asarray(im.convert('RGB')), cv2.COLOR_RGB2BGR)
    cinza = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    fundo = cv2.medianBlur(cinza, 9).astype(np.int16)
    escuro = ((fundo - cinza.astype(np.int16)) > 1) & (fundo > 110)  # traço mais escuro que o papel claro em volta
    m = escuro.astype(np.uint8) * 255
    w = max(40, bgr.shape[1] // fracao)  # só o que é longo e horizontal
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_RECT, (1, 3)))  # linhas levemente inclinadas
    linhas = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (w, 1)))
    linhas = cv2.dilate(linhas, cv2.getStructuringElement(cv2.MORPH_RECT, (7, 5)))
    out = Image.fromarray(cv2.cvtColor(cv2.inpaint(bgr, linhas, 4, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB))
    if alfa:
        out.putalpha(alfa)
    return out


for nome, fracao in FOLHAS.items():
    arq = MESA / f'{nome}.webp'
    sem_pauta(sem_pauta(Image.open(arq), fracao), fracao).save(arq, quality=82, alpha_quality=80, method=6)
    print(nome, arq.stat().st_size // 1024, 'KB')
