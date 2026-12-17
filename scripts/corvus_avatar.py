"""Genera el avatar circular de Corvus para la cabecera del chat (cabeza, pecho y amuleto con ancla).

Uso: python scripts/corvus_avatar.py RUTA_DE_LA_ILUSTRACION.png
No modifica el original ni lo copia al proyecto. Escribe public/images/corvus-avatar.png (requiere Pillow).
Es un recurso independiente de la habitación: cuadrado, con fondo violeta oscuro; el círculo lo recorta el CSS.
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZE = 256
BOX = (10, 0, 750, 740)  # cabeza, collar y ancla sobre la ilustración original


def main(source: str) -> None:
    bird = Image.open(source).convert('RGBA').crop(BOX).resize((SIZE, SIZE), Image.LANCZOS)
    # Fondo: resplandor violeta suave detrás del cuervo.
    glow = Image.new('RGB', (SIZE, SIZE))
    pixels = glow.load()
    center = SIZE / 2
    for y in range(SIZE):
        for x in range(SIZE):
            t = min(1.0, (((x - center) ** 2 + (y - center * 0.9) ** 2) ** 0.5) / (SIZE * 0.62))
            pixels[x, y] = tuple(round(a + (b - a) * t) for a, b in zip((74, 54, 112), (17, 12, 27)))
    glow = glow.convert('RGBA')
    glow.alpha_composite(bird)
    out = ROOT / 'public/images/corvus-avatar.png'
    glow.convert('RGB').save(out, optimize=True)
    print(out.name, glow.size, out.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1])
