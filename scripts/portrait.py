"""Crea el retrato enmarcado de "Sobre mí" a partir de la imagen corporativa.

Uso: python scripts/portrait.py RUTA_DE_LA_FOTO.png
No modifica el original ni lo copia al proyecto. Escribe public/images/portrait-frame.png (requiere Pillow).

La foto NO se pixela: se recorta sin estirar (cabeza y hombros) y se reduce con remuestreo de calidad a 3x el
tamaño en pantalla (104 px de ancho), así se ve nítida también en pantallas de alta densidad. Solo el marco de
madera conserva el estilo pixel art, dibujado en bloques de 3 px.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BLOCK = 3                 # un "píxel" del marco, en px de la imagen final
FRAME = (104, 157)        # tamaño en pantalla (CSS px) del cuadro entero
SCALE = 3                 # densidad de la imagen respecto a la pantalla
BORDER = 3                # grosor del marco, en bloques

WOOD_DARK, WOOD, WOOD_LIGHT, MAT = (42, 27, 20), (138, 86, 56), (242, 180, 90), (27, 18, 32)
CROP_LEFT, CROP_TOP, CROP_WIDTH = 120, 60, 784  # sobre la foto original (1024x1536): cabeza y hombros


def main(photo: str) -> None:
    width, height = FRAME[0] * SCALE, FRAME[1] * SCALE
    edge = BORDER * BLOCK
    inner = (width - 2 * edge, height - 2 * edge)
    crop_height = round(CROP_WIDTH * inner[1] / inner[0])  # misma proporción que el hueco: sin estirar
    image = Image.open(photo).convert('RGB').crop((CROP_LEFT, CROP_TOP, CROP_LEFT + CROP_WIDTH, CROP_TOP + crop_height))
    image = image.resize(inner, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))

    frame = Image.new('RGBA', (width, height), WOOD_DARK + (255,))
    px = frame.load()
    for y in range(BLOCK, height - BLOCK):
        for x in range(BLOCK, width - BLOCK):
            px[x, y] = WOOD + (255,)
    for x in range(BLOCK, width - BLOCK):            # brillo en el borde superior y el izquierdo
        for y in range(BLOCK, 2 * BLOCK):
            px[x, y] = WOOD_LIGHT + (255,)
    for y in range(BLOCK, height - BLOCK):
        for x in range(BLOCK, 2 * BLOCK):
            px[x, y] = WOOD_LIGHT + (255,)
    for x in range(edge - BLOCK, width - edge + BLOCK):  # paspartú oscuro de un bloque
        for y in range(edge - BLOCK, height - edge + BLOCK):
            px[x, y] = MAT + (255,)
    frame.paste(image, (edge, edge))

    out = ROOT / 'public/images/portrait-frame.png'
    frame.save(out, optimize=True)
    print(out.name, frame.size, 'foto', inner, 'recorte alto', crop_height)


if __name__ == '__main__':
    main(sys.argv[1])
