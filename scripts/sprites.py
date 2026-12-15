"""Genera las animaciones por fotogramas de la habitación (lámpara, vapor y luna).

Uso: python scripts/sprites.py  (requiere Pillow). Cada salida es una tira horizontal
de fotogramas transparentes dibujados en píxeles de PIXEL x PIXEL de la ilustración.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'public/images/sprites'
PIXEL = 3


def strip(name, box, frames, paint, pixel=PIXEL):
    """box = (x, y, ancho, alto) en la ilustración; paint(x, y, fotograma) devuelve RGBA o None."""
    x0, y0, width, height = box
    w, h = width // pixel, height // pixel
    sheet = Image.new('RGBA', (w * frames, h), (0, 0, 0, 0))
    for frame in range(frames):
        for j in range(h):
            for i in range(w):
                colour = paint(x0 + (i + 0.5) * pixel, y0 + (j + 0.5) * pixel, frame)
                if colour:
                    sheet.putpixel((frame * w + i, j), colour)
    sheet.resize((w * frames * pixel, h * pixel), Image.NEAREST).save(OUT / f'{name}.png', optimize=True)


def checker(x, y):
    return (int(x // PIXEL) + int(y // PIXEL)) % 2 == 0


# Lámpara: resplandor escalonado bajo la pantalla, sin pisar la silla ni el monitor.
chair = Image.new('1', (1672, 941), 0)
ImageDraw.Draw(chair).polygon([(660, 480), (661, 410), (672, 388), (700, 382), (740, 382), (758, 392), (770, 480)], fill=1)


def lamp(x, y, frame):
    if x >= 748 or chair.getpixel((int(x), int(y))):
        return None
    swell = [0.94, 1.0, 1.05, 1.0, 0.97, 1.03][frame]
    # El foco de la bombilla
    if ((x - 697) / (13 * swell)) ** 2 + ((y - 302) / (9 * swell)) ** 2 <= 1:
        return (255, 236, 180, [50, 80, 105, 70, 55, 90][frame])
    if y < 324:
        return None
    d = ((x - 692) / (60 * swell)) ** 2 + ((y - 350) / (46 * swell)) ** 2
    if d <= 0.35:
        return (255, 170, 60, 34)
    if d <= 0.7 or (d <= 0.9 and checker(x, y)):
        return (255, 160, 50, 20)
    if d <= 1.15 and checker(x, y):
        return (255, 150, 40, 14)
    return None


# Luna: halo de anillos tramados que respira, recortado al cristal.
def moon(x, y, frame):
    if not (256 <= x <= 343 and 138 <= y <= 250):
        return None
    d = math.hypot(x - 300, y - 180)
    reach = [32, 35, 38, 41, 38, 35][frame]
    if 27 <= d < 32:
        return (214, 228, 255, 80)
    if 32 <= d < reach and checker(x, y):
        return (170, 196, 255, 70)
    if reach <= d < reach + 6 and int(x // PIXEL) % 2 == 0 and int(y // PIXEL) % 2 == 0:
        return (150, 180, 255, 55)
    return None


# Vapor: dos volutas desfasadas que suben, se ensanchan y se deshacen. El bucle cierra solo.
STEAM_FRAMES = 10


def steam(x, y, frame):
    for offset, base_x, swing in ((0.0, 1136, 6.5), (0.5, 1145, -6.0)):
        life = (frame / STEAM_FRAMES + offset) % 1
        head = 443 - life * 40
        length = 30
        along = (y - head) / length
        if not (0 <= along <= 1 and y <= 453):
            continue
        # La curva viaja hacia arriba con la voluta.
        centre = base_x + swing * math.sin((y / 7.5) + life * math.tau + offset * 4) * (0.45 + 0.55 * (1 - along))
        half = 1.6 + 2.4 * math.sin(along * math.pi)
        distance = abs(x - centre)
        if distance > half + PIXEL:
            continue
        fade = min(1, life * 5) * (1 - life) ** 0.7 * min(1, 0.35 + math.sin(along * math.pi))
        alpha = int((170 if distance <= half else 70) * fade)
        if alpha > 12:
            return (238, 224, 218, alpha)
    return None


# Estrellas de la ventana: parpadeo suave (se atenúan y brillan) en tres grupos con ritmos distintos.
# El primer fotograma de cada grupo está vacío: con movimiento reducido se ve el dibujo original.
STAR_BOX = (258, 142, 184, 100)
STAR_PIXEL = 2
STAR_GROUPS = {
    # nombre: (estrellas (x, y), fotogramas, fotograma de inicio de cada estrella, duración del destello)
    'starsA': ([(372, 149), (410, 173), (266, 212)], 12, [2, 6, 9], 6),
    'starsB': ([(328, 151), (377, 155), (323, 223), (431, 156)], 9, [1, 2, 4, 5], 4),
    'starsC': ([(409, 152), (374, 189), (280, 224), (310, 232)], 15, [1, 4, 8, 9], 6),
}
# (tipo, opacidad) por paso del destello: atenúa, brilla y vuelve.
FLASH = {
    4: [('dim', 95), ('bright', 150), ('bright', 235), ('dim', 60)],
    6: [('dim', 70), ('dim', 115), ('bright', 150), ('bright', 235), ('bright', 150), ('dim', 70)],
}
STAR_LIGHT = (236, 241, 255)


def sky_colour(room, x, y):
    ring = [room.getpixel((x + dx, y + dy)) for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4), (-3, -3), (3, 3), (-3, 3), (3, -3))]
    return tuple(sum(c[i] for c in ring) // len(ring) for i in range(3))


def make_stars(room, name):
    stars, frames, starts, length = STAR_GROUPS[name]
    x0, y0 = STAR_BOX[:2]
    cells = [((x - x0) // STAR_PIXEL, (y - y0) // STAR_PIXEL, sky_colour(room, x, y), start) for (x, y), start in zip(stars, starts)]

    def paint(x, y, frame):
        cx, cy = int((x - x0) // STAR_PIXEL), int((y - y0) // STAR_PIXEL)
        for sx, sy, sky, start in cells:
            step = frame - start
            if not 0 <= step < length:
                continue
            kind, alpha = FLASH[length][step]
            if (cx, cy) == (sx, sy):
                return (sky + (alpha,)) if kind == 'dim' else (STAR_LIGHT + (alpha,))
            if kind == 'bright' and alpha >= 235 and abs(cx - sx) + abs(cy - sy) == 1:
                return STAR_LIGHT + (85,)   # los cuatro destellos en cruz, solo en el punto álgido
        return None

    strip(name, STAR_BOX, frames, paint, STAR_PIXEL)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    strip('lamp', (640, 300, 111, 132), 6, lamp)
    strip('moon', (252, 135, 96, 120), 6, moon)
    strip('steam', (1112, 386, 54, 69), STEAM_FRAMES, steam)
    room = Image.open(OUT.parent / 'portfolio-room.png').convert('RGB')
    for star_group in STAR_GROUPS:
        make_stars(room, star_group)
