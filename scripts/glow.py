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
    'window': ((120, 30), 2, '40,185 60,165 130,150 150,130 215,135 270,140 670,70 700,80 790,40 830,25 850,55 845,90 800,100 800,230 820,420 805,480 830,640 820,720 735,740 705,700 250,830 240,860 200,880 150,880 155,800 100,760 100,640 90,600 95,300 85,250 60,235 38,215'),
    'board': ((1140, 100), 2, '45,60 70,30 855,125 878,150 880,555 855,588 75,470 48,445'),
    'computer': ((640, 270), 2, '220,32 600,65 610,75 980,110 985,330 965,340 800,360 790,350 650,380 620,420 595,420 585,370 560,345 470,320 440,305 415,290 225,262 215,240'),
    'notebook': ((1090, 430), 4, '315,405 325,395 530,290 765,325 770,380 760,395 570,505 500,495 325,470 312,460'),
    'drawer': ((1320, 490), 2, '42,130 75,100 160,70 560,70 595,95 592,430 580,560 470,598 70,560 40,520'),
    'figure': ((930, 60), 4, '115,160 220,95 260,85 380,95 395,170 440,235 410,265 380,255 400,390 410,440 395,500 320,505 250,510 180,520 150,480 135,430 160,380 165,350 100,335 105,320'),
    'lamp': ((560, 240), 4, '395,205 380,190 345,185 335,215 165,380 95,400 90,450 120,485 160,480 260,720 155,810 160,870 220,900 355,900 400,820 400,720 335,715 215,470 185,440 190,400 360,265 392,268 405,312 480,320 600,300 690,240 713,195 670,110 580,100 545,78 500,72 465,95 415,150'),
    'mug': ((1090, 380), 4, '110,300 190,290 290,300 300,345 350,355 358,440 330,462 300,470 330,500 332,535 240,575 130,570 65,530 62,500 105,490'),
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
