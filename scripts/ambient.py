"""Genera los bordes de la ilustración que se prolongan en los márgenes de la escena.

Uso: python scripts/ambient.py  (requiere Pillow). Escribe public/images/ambient/edge-{left,right,top,bottom}.png.

Cada archivo es el color medio de los píxeles del borde correspondiente, suavizado a lo largo del borde. La web lo estira
hacia fuera y lo funde con el fondo oscuro, de modo que en pantallas más anchas o más altas que la ilustración los
márgenes continúan la escena en lugar de quedar como bandas vacías. La ilustración nunca se recorta ni se deforma.
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ROOM = ROOT / 'public/images/portfolio-room.png'
OUT = ROOT / 'public/images/ambient'
BAND = 6      # píxeles del borde que se promedian
SMOOTH = 7    # suavizado a lo largo de los bordes laterales
SMOOTH_ROW = 48  # arriba y abajo se suaviza mucho más, para que no queden columnas marcadas


def main():
    room = Image.open(ROOM).convert('RGB')
    width, height = room.size
    OUT.mkdir(parents=True, exist_ok=True)

    # Izquierda y derecha: una columna de colores (uno por fila), estirada en horizontal por la web.
    for name, box in (('left', (0, 0, BAND, height)), ('right', (width - BAND, 0, width, height))):
        column = room.crop(box).resize((1, height), Image.BOX)
        column = column.resize((8, height), Image.NEAREST).filter(ImageFilter.GaussianBlur(SMOOTH))
        column.save(OUT / f'edge-{name}.png', optimize=True)

    # Arriba y abajo: una fila de colores (uno por columna), estirada en vertical por la web.
    for name, box in (('top', (0, 0, width, BAND)), ('bottom', (0, height - BAND, width, height))):
        row = room.crop(box).resize((width, 1), Image.BOX)
        row = row.resize((width, 8), Image.NEAREST).filter(ImageFilter.GaussianBlur(SMOOTH_ROW))
        row.save(OUT / f'edge-{name}.png', optimize=True)
    print('bordes generados en', OUT)


if __name__ == '__main__':
    main()
