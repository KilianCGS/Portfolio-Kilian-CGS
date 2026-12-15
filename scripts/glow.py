"""Genera los contornos luminosos de los objetos de la habitación.

Uso: python scripts/glow.py  (requiere Pillow). Escribe public/images/glow/*.png y src/shapes.ts.

Para cada objeto hay un trazado aproximado (origen, ampliación, puntos). Ese trazado se ajusta al borde oscuro que el
propio dibujo tiene alrededor de cada objeto, se limpia y se suaviza, y con la silueta resultante se dibuja un trazo
fino y un brillo difuso a doble resolución (sin bloques de píxeles).
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ROOM = ROOT / 'public/images/portfolio-room.png'
SCALE = 2          # los PNG salen al doble de la resolución de la ilustración
PAD = 20           # margen (en px de la ilustración) para que quepa el brillo
SEARCH = 8         # hasta dónde (px) puede moverse el contorno desde el trazado aproximado
DARK = 18          # luminosidad por debajo de la cual un píxel cuenta como borde del dibujo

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
# Polígonos que se suman al trazado: los libros apilados forman un solo conjunto con la cajonera.
EXTRA = {'drawer': [[(1394, 506), (1404, 481), (1404, 470), (1526, 470), (1526, 556), (1394, 556)]]}

CREAM, AMBER = (255, 240, 205), (242, 176, 84)


def blur(mask, radius):
    return mask.filter(ImageFilter.GaussianBlur(radius))


def silhouette(room, name, points):
    """Silueta (máscara L a resolución 1x) ajustada al borde del dibujo. Devuelve (máscara, esquina superior izquierda)."""
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    x0, y0 = int(min(xs)) - PAD, int(min(ys)) - PAD
    x1, y1 = int(max(xs)) + PAD, int(max(ys)) + PAD
    for extra in EXTRA.get(name, []):
        x0, y0 = min(x0, int(min(p[0] for p in extra)) - PAD), min(y0, int(min(p[1] for p in extra)) - PAD)
        x1, y1 = max(x1, int(max(p[0] for p in extra)) + PAD), max(y1, int(max(p[1] for p in extra)) + PAD)
    size = (x1 - x0, y1 - y0)

    rough = Image.new('L', size, 0)
    draw = ImageDraw.Draw(rough)
    draw.polygon([(x - x0, y - y0) for x, y in points], fill=255)
    for extra in EXTRA.get(name, []):
        draw.polygon([(x - x0, y - y0) for x, y in extra], fill=255)

    luminosity = room.convert('L').crop((x0, y0, x1, y1))
    region = rough.filter(ImageFilter.MaxFilter(2 * SEARCH + 1))
    barrier = ImageChops.multiply(luminosity.point(lambda v: 255 if v < DARK else 0), region).filter(ImageFilter.MaxFilter(3))
    free = ImageChops.invert(barrier)
    ImageDraw.floodfill(free, (0, 0), 128, thresh=0)   # el exterior: todo lo alcanzable sin cruzar el borde
    snapped = free.point(lambda v: 0 if v == 128 else 255)
    # Se une el interior del trazado (cierra huecos si el borde del dibujo no es continuo) y se limita a la zona de búsqueda.
    snapped = ImageChops.lighter(snapped, rough.filter(ImageFilter.MinFilter(2 * 5 + 1)))
    snapped = ImageChops.multiply(snapped, region)
    # Limpieza: quita apéndices finos y cierra rendijas.
    snapped = snapped.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
    snapped = snapped.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    # Rellena los huecos cerrados que no forman parte del exterior (p. ej. el interior de una anilla).
    outside = ImageChops.invert(snapped)
    ImageDraw.floodfill(outside, (0, 0), 128, thresh=0)
    snapped = ImageChops.lighter(snapped, outside.point(lambda v: 255 if v == 255 else 0))
    return snapped, (x0, y0)


def render(mask):
    """Trazo fino claro + brillo cálido difuso, a SCALE x, con bordes suaves."""
    big = mask.resize((mask.width * SCALE, mask.height * SCALE), Image.BICUBIC)
    core = blur(blur(big, 2.4).point(lambda v: 255 if v > 127 else 0), 0.9)          # silueta suavizada
    expanded = blur(core, 3.0).point(lambda v: 255 if v > 48 else round(v * 255 / 48))  # ~1,5 px hacia fuera
    stroke = ImageChops.subtract(expanded, core)
    halo = ImageChops.subtract(blur(core, 7).point(lambda v: round(v * 0.62)), core)
    haze = ImageChops.subtract(blur(core, 15).point(lambda v: round(v * 0.42)), core)
    glow_alpha = ImageChops.add(halo, haze)

    out = Image.new('RGBA', big.size, AMBER + (0,))
    out.putalpha(glow_alpha)
    line = Image.new('RGBA', big.size, CREAM + (0,))
    line.putalpha(stroke.point(lambda v: round(v * 0.96)))
    return Image.alpha_composite(out, line)


def main():
    room = Image.open(ROOM).convert('RGB')
    out_dir = ROOT / 'public/images/glow'
    out_dir.mkdir(parents=True, exist_ok=True)
    lines = []
    for name, ((ox, oy), zoom, raw) in SHAPES.items():
        points = [(ox + int(px) / zoom, oy + int(py) / zoom) for px, py in (p.split(',') for p in raw.split())]
        mask, (x0, y0) = silhouette(room, name, points)
        box = mask.getbbox()
        if box is None:
            raise SystemExit(f'{name}: silueta vacía')
        render(mask).save(out_dir / f'{name}.png', optimize=True)
        area = [x0 + box[0], y0 + box[1], box[2] - box[0], box[3] - box[1]]
        lines.append(f'  {name}: {{ box: {area}, glow: {[x0, y0, mask.width, mask.height]} }},')
    (ROOT / 'src/shapes.ts').write_text(
        '// Generado por scripts/glow.py. No editar a mano.\n'
        'export const shapes = {\n' + '\n'.join(lines) + '\n} satisfies Record<string, { box: Rect; glow: Rect }>;\n\n'
        'type Rect = [number, number, number, number];\n',
        encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
