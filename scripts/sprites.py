"""Genera las animaciones por fotogramas de la habitación (lámpara, vapor y luna).

Uso: python scripts/sprites.py  (requiere Pillow). Cada salida es una tira horizontal
de fotogramas transparentes dibujados en píxeles de PIXEL x PIXEL de la ilustración.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'public/images/sprites'
PIXEL = 3


def strip(name, box, frames, paint):
    """box = (x, y, ancho, alto) en la ilustración; paint(x, y, fotograma) devuelve RGBA o None."""
    x0, y0, width, height = box
    w, h = width // PIXEL, height // PIXEL
    sheet = Image.new('RGBA', (w * frames, h), (0, 0, 0, 0))
    for frame in range(frames):
        for j in range(h):
            for i in range(w):
                colour = paint(x0 + (i + 0.5) * PIXEL, y0 + (j + 0.5) * PIXEL, frame)
                if colour:
                    sheet.putpixel((frame * w + i, j), colour)
    sheet.resize((w * frames * PIXEL, h * PIXEL), Image.NEAREST).save(OUT / f'{name}.png', optimize=True)


def checker(x, y):
    return (int(x // PIXEL) + int(y // PIXEL)) % 2 == 0


# Lámpara: resplandor escalonado bajo la pantalla, sin pisar la silla.
chair = Image.new('1', (1672, 941), 0)
ImageDraw.Draw(chair).polygon([(652, 600), (660, 500), (680, 480), (730, 473), (762, 484), (778, 530), (800, 600)], fill=1)


def lamp(x, y, frame):
    if chair.getpixel((int(x), int(y))):
        return None
    swell = [0.94, 1.0, 1.05, 1.0, 0.97, 1.03][frame]
    # El foco de la bombilla
    if ((x - 692) / (21 * swell)) ** 2 + ((y - 411 + (x - 692) * 0.2) / (8 * swell)) ** 2 <= 1:
        return (255, 236, 180, [50, 80, 105, 70, 55, 90][frame])
    if y < 424 + (692 - x) * 0.2:
        return None
    d = ((x - 694) / (58 * swell)) ** 2 + ((y - 456) / (48 * swell)) ** 2
    if d <= 0.35:
        return (255, 170, 60, 34)
    if d <= 0.7 or (d <= 0.9 and checker(x, y)):
        return (255, 160, 50, 20)
    if d <= 1.15 and checker(x, y):
        return (255, 150, 40, 14)
    return None


# Luna: halo de anillos tramados que respira, recortado al cristal.
def moon(x, y, frame):
    if not (150 <= x <= 232 and 198 <= y <= 318):
        return None
    d = math.hypot(x - 196, y - 240)
    reach = [30, 33, 36, 39, 36, 33][frame]
    if 26 <= d < 30:
        return (214, 228, 255, 80)
    if 30 <= d < reach and checker(x, y):
        return (170, 196, 255, 70)
    if reach <= d < reach + 6 and int(x // PIXEL) % 2 == 0 and int(y // PIXEL) % 2 == 0:
        return (150, 180, 255, 55)
    return None


# Vapor: dos volutas desfasadas que suben, se ensanchan y se deshacen. El bucle cierra solo.
STEAM_FRAMES = 10


def steam(x, y, frame):
    for offset, base_x, swing in ((0.0, 1118, 6.5), (0.5, 1127, -6.0)):
        life = (frame / STEAM_FRAMES + offset) % 1
        head = 500 - life * 40
        length = 30
        along = (y - head) / length
        if not (0 <= along <= 1 and y <= 510):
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


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    strip('lamp', (624, 396, 141, 111), 6, lamp)
    strip('moon', (150, 198, 84, 120), 6, moon)
    strip('steam', (1095, 447, 54, 63), STEAM_FRAMES, steam)
