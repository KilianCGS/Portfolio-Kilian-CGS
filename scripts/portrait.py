"""Crea la versión pixel art enmarcada de la imagen corporativa.

Uso: python scripts/portrait.py RUTA_DE_LA_FOTO.png
No modifica el original. Escribe public/images/portrait-frame.png (requiere Pillow).

Se conservan las proporciones (recorte 2:3 sin estirar) y los colores: la paleta sale de la propia foto.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PIXEL = 2        # píxeles de la ilustración por píxel del cuadro
INNER = (31, 50)  # retrato, en píxeles del cuadro
BORDER = 3
COLORS = 40

# Recorte sobre la foto original (1024x1536): cabeza y cuello, con la proporción exacta del cuadro (sin estirar).
CROP = (190, 0, 850, round(660 * INNER[1] / INNER[0]))

WOOD_DARK, WOOD, WOOD_LIGHT, MAT = (42, 27, 20), (138, 86, 56), (242, 180, 90), (27, 18, 32)


def main(photo: str) -> None:
    image = Image.open(photo).convert('RGB').crop(CROP)
    # Un ligero realce de contraste local conserva los ojos y las cejas al reducir tanto.
    image = image.filter(ImageFilter.UnsharpMask(radius=14, percent=90, threshold=2))
    small = image.resize(INNER, Image.LANCZOS)
    # Paleta limitada tomada de la foto, sin tramado: pixel art limpio.
    portrait = small.quantize(colors=COLORS, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')

    width, height = INNER[0] + 2 * BORDER, INNER[1] + 2 * BORDER
    frame = Image.new('RGBA', (width, height), WOOD_DARK + (255,))
    pixels = frame.load()
    for y in range(1, height - 1):
        for x in range(1, width - 1):
            pixels[x, y] = WOOD + (255,)
    for x in range(1, width - 1):          # brillo en el borde superior y el izquierdo
        pixels[x, 1] = WOOD_LIGHT + (255,)
    for y in range(1, height - 1):
        pixels[1, y] = WOOD_LIGHT + (255,)
    for x in range(BORDER - 1, width - BORDER + 1):  # paspartú oscuro de 1 píxel
        for y in range(BORDER - 1, height - BORDER + 1):
            pixels[x, y] = MAT + (255,)
    frame.paste(portrait, (BORDER, BORDER))

    out = ROOT / 'public/images/portrait-frame.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    frame.resize((width * PIXEL, height * PIXEL), Image.NEAREST).save(out, optimize=True)
    print(out.name, frame.size, '->', (width * PIXEL, height * PIXEL))


if __name__ == '__main__':
    main(sys.argv[1])
