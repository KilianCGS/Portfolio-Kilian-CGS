"""Genera las siluetas luminosas de los objetos de la habitación.

Uso: python scripts/glow.py  (requiere Pillow). Escribe public/images/glow/*.png y src/shapes.ts.
Cada contorno está trazado sobre un recorte ampliado: (origen, ampliación, puntos).
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PIXEL = 3  # tamaño de cada "píxel" de la silueta, en píxeles de la ilustración
PAD = 4 * PIXEL

SHAPES = {
    'window': ((0, 90), 2, '40,75 65,45 110,50 170,62 260,75 305,95 720,138 750,140 840,155 880,165 885,200 860,215 840,215 840,350 855,500 845,590 865,860 830,875 745,865 740,830 745,780 225,880 230,950 200,970 120,980 62,965 60,930 95,700 85,600 80,300 90,130 50,105'),
    'board': ((1110, 150), 2, '55,90 80,68 910,46 935,65 938,490 915,510 75,512 53,490'),
    'computer': ((640, 370), 2, '178,55 545,55 551,66 558,57 912,60 915,275 553,278 551,268 545,276 250,276 235,215 180,205'),
    'notebook': ((1060, 470), 4, '370,385 520,305 765,320 775,385 660,462 372,450'),
    'drawer': ((1320, 480), 2, '52,185 120,140 130,135 340,135 620,145 632,160 628,520 628,610 540,628 90,628 65,600 62,535 55,525'),
    'figure': ((940, 160), 4, '245,132 380,145 385,190 425,245 400,268 360,270 355,310 385,360 405,415 385,440 375,480 175,482 180,420 178,390 210,340 215,330 170,335 165,310 190,265 215,250 168,200 180,185 235,180'),
    'lamp': ((580, 360), 4, '390,62 435,65 440,75 540,100 585,180 560,215 420,255 320,255 300,225 180,350 185,390 165,395 270,620 292,625 290,670 340,700 330,740 290,770 150,760 105,735 108,690 215,665 215,625 225,615 130,405 80,390 80,345 120,325 140,330 270,195 275,160 310,150 330,110 385,78'),
    'mug': ((1060, 450), 4, '165,262 200,248 295,248 330,268 335,295 385,300 392,350 370,395 335,395 362,430 360,465 290,480 170,478 120,455 118,425 165,415'),
}

# De dentro afuera: crema, ámbar y ámbar tenue. Escalones planos, sin degradados.
RINGS = [(255, 240, 200, 215), (242, 180, 90, 130), (242, 180, 90, 50)]


def outline(points):
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    x, y = int(min(xs)), int(min(ys))
    width, height = int(max(xs)) - x, int(max(ys)) - y
    size = (-(-(width + 2 * PAD) // PIXEL), -(-(height + 2 * PAD) // PIXEL))

    mask = Image.new('L', size, 0)
    ImageDraw.Draw(mask).polygon([((px - x + PAD) / PIXEL, (py - y + PAD) / PIXEL) for px, py in points], fill=255)

    glow = Image.new('RGBA', size, (0, 0, 0, 0))
    inner = mask
    for colour in RINGS:
        outer = inner.filter(ImageFilter.MaxFilter(3))
        glow.paste(Image.new('RGBA', size, colour), mask=ImageChops.subtract(outer, inner))
        inner = outer
    full = (size[0] * PIXEL, size[1] * PIXEL)
    return (x, y, width, height), glow.resize(full, Image.NEAREST)


def main():
    out = ROOT / 'public/images/glow'
    out.mkdir(parents=True, exist_ok=True)
    lines = []
    for name, ((ox, oy), zoom, raw) in SHAPES.items():
        points = [(ox + int(px) / zoom, oy + int(py) / zoom) for px, py in (p.split(',') for p in raw.split())]
        box, glow = outline(points)
        glow.save(out / f'{name}.png', optimize=True)
        lines.append(f'  {name}: {{ box: {list(box)}, glow: {[box[0] - PAD, box[1] - PAD, *glow.size]} }},')
    (ROOT / 'src/shapes.ts').write_text(
        '// Generado por scripts/glow.py. No editar a mano.\n'
        'export const shapes = {\n' + '\n'.join(lines) + '\n} satisfies Record<string, { box: Rect; glow: Rect }>;\n\n'
        'type Rect = [number, number, number, number];\n',
        encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
