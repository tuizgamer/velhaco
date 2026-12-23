"""Fundos da lousa do tutorial (referencias-design/campo-ideias/tl-a-*-vazia-novo-2): a feira com o Pitaco e a lousa vazia.
Balão, tábuas e o que se escreve a giz são HTML/CSS (src/estilo/tutorial.css). Uso: python ferramentas/recortar-lousa.py [pasta]   (precisa de Pillow)
"""
import sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
REF = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'referencias-design/campo-ideias'  # fora do git: numa worktree, passe a pasta

for de, para, largura in [('tl-a-celular-vazia-novo-2.jpeg', 'lousa-cel.webp', 1080), ('tl-a-computador-vazia-novo-2.jpeg', 'lousa-pc.webp', 1920)]:
    im = Image.open(REF / de).convert('RGB')
    im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    im.save(RAIZ / 'src/arte/mesa' / para, quality=92, method=6)
    print(f'{para}: {im.size} {(RAIZ / "src/arte/mesa" / para).stat().st_size / 1024:.1f} KB')
    print('  céu (canto de cima):', '#%02x%02x%02x' % im.getpixel((4, 4)), ' lados:', '#%02x%02x%02x' % im.getpixel((2, im.height // 3)))
