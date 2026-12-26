"""Tampinha do Molde em azul esmaltado: a do Molde em tampas.webp com a cor aprovada em 26/12/2026.
Uso: python ferramentas/azular-molde.py"""
import numpy as np
from PIL import Image

LADO, COLUNA, LINHA = 160, 4, 3
folha = Image.open('src/arte/mesa/tampas.webp').convert('RGBA')
peca = np.asarray(folha.crop((COLUNA * LADO, LINHA * LADO, (COLUNA + 1) * LADO, (LINHA + 1) * LADO))).astype(float)

# as mesmas contas do filtro CSS aprovado: hue-rotate(172deg) saturate(.62) brightness(.92)
LUZ = np.tile([.213, .715, .072], (3, 1))
SENO = np.array([[-.213, -.715, .928], [.143, .140, -.283], [-.787, .715, .072]])
giro = np.radians(172)
gira = LUZ + np.cos(giro) * (np.eye(3) - LUZ) + np.sin(giro) * SENO
satura = LUZ + .62 * (np.eye(3) - LUZ)
cor = np.clip(peca[..., :3] @ gira.T, 0, 255)
cor = np.clip(cor @ satura.T, 0, 255) * .92
Image.fromarray(np.dstack([cor, peca[..., 3]]).round().astype('uint8')).save('src/arte/mesa/tampa-molde.webp', quality=90, method=6)
