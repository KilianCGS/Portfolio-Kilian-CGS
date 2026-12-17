"""Genera la tira de fotogramas de Corvus, el cuervo del portfolio, a partir de su ilustración posada.

Uso: python scripts/corvus.py RUTA_DE_LA_ILUSTRACION.png
No modifica el original ni lo copia al proyecto. Escribe public/images/sprites/corvus.png (requiere Pillow).

Corvus no se mueve de su sitio: solo hay pequeñas inclinaciones de cabeza y parpadeos. A partir de la pose posada
se derivan 4 inclinaciones de la cabeza (giro alrededor del cuello) x 3 estados del ojo (abierto, medio, cerrado).
Fotograma = inclinación * 3 + ojo. El plumaje "respira" con una animación CSS, sin fotogramas.
Corvus mira hacia la derecha (hacia el escritorio): todos los fotogramas se espejan igual.
Mantiene el diseño: ojos ámbar, collar con ancla. Todos los fotogramas comparten tamaño y punto de apoyo de las patas.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/images/sprites/corvus.png'

WIDTH = 240            # ancho de cada fotograma (3x su tamaño en pantalla, para pantallas de alta densidad)
PAD = 40               # margen en la ilustración original para que la cabeza pueda girar sin recortarse
TILTS = [-4, 0, 4, 8]  # grados, positivo = el pico baja (cabeza curiosa)
EYE = (410, 184)       # centro del ojo en la ilustración original
EYE_R = 25
PIVOT = (400, 395)     # cuello: eje del giro de la cabeza
# Zona que gira: cabeza y garganta, por encima del collar.
HEAD = [(60, 0), (700, 0), (700, 300), (610, 392), (500, 398), (400, 408), (300, 404), (200, 396), (150, 335), (60, 300)]
KEEP_Y = 330           # por debajo de esta altura el cuello original no se borra (rellena el hueco al girar)


def ring_color(img: Image.Image, center, radius) -> tuple:
    """Color de plumaje alrededor del ojo, para pintar el párpado."""
    px, samples = img.load(), []
    for angle in range(0, 360, 15):
        import math
        x = int(center[0] + (radius + 9) * math.cos(math.radians(angle)))
        y = int(center[1] + (radius + 9) * math.sin(math.radians(angle)))
        r, g, b, a = px[x, y]
        if a > 200 and not (r > 140 and g > 80 and b < 100):
            samples.append((r, g, b))
    samples.sort(key=sum)
    r, g, b = samples[len(samples) // 2]
    return r, g, b


def with_eye(base: Image.Image, state: int) -> Image.Image:
    """state 0 abierto, 1 medio cerrado, 2 cerrado."""
    if state == 0:
        return base
    img = base.copy()
    lid = ring_color(base, EYE, EYE_R) + (255,)
    draw = ImageDraw.Draw(img)
    x, y = EYE
    r = EYE_R + 3
    if state == 1:
        draw.pieslice((x - r, y - r, x + r, y + r), 180, 360, fill=lid)  # párpado desde arriba hasta el centro
        draw.line((x - r + 4, y, x + r - 4, y), fill=(24, 18, 38, 255), width=5)
    else:
        draw.ellipse((x - r, y - r, x + r, y + r), fill=lid)
        draw.arc((x - r + 2, y - 10, x + r - 2, y + 12), 12, 168, fill=(24, 18, 38, 255), width=6)  # línea del ojo cerrado
    # Restituye el contorno oscuro del plumaje que el relleno pudo pisar.
    return Image.composite(img, base, Image.new('L', base.size, 255)) if False else img


def tilted(base: Image.Image, state: int, degrees: float) -> Image.Image:
    eyed = with_eye(base, state)
    if degrees == 0:
        return eyed
    mask = Image.new('L', base.size, 0)
    ImageDraw.Draw(mask).polygon(HEAD, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(3))
    head = Image.new('RGBA', base.size, (0, 0, 0, 0))
    head.paste(eyed, (0, 0), mask)
    head = head.rotate(degrees, resample=Image.BICUBIC, center=PIVOT)

    # Cuerpo sin la parte alta de la cabeza (evita un pico "fantasma" al girar); el cuello se conserva.
    body = eyed.copy()
    erase = Image.new('L', base.size, 0)
    ImageDraw.Draw(erase).polygon([p for p in HEAD], fill=255)
    ImageDraw.Draw(erase).rectangle((0, KEEP_Y, base.width, base.height), fill=0)
    body.putalpha(Image.eval(body.getchannel('A'), lambda v: v).point(lambda v: v))
    alpha = body.getchannel('A')
    alpha.paste(0, (0, 0), erase)
    body.putalpha(alpha)
    return Image.alpha_composite(body, head)


def main(source: str) -> None:
    original = Image.open(source).convert('RGBA')
    left, top, right, bottom = original.getbbox()
    canvas = Image.new('RGBA', (original.width + 2 * PAD, original.height + PAD), (0, 0, 0, 0))
    canvas.paste(original, (PAD, PAD))
    global EYE, PIVOT, HEAD
    EYE = (EYE[0] + PAD, EYE[1] + PAD)
    PIVOT = (PIVOT[0] + PAD, PIVOT[1] + PAD)
    HEAD = [(x + PAD, y + PAD) for x, y in HEAD]
    box = (left, 0, right + 2 * PAD, bottom + PAD)  # recorte común a todos los fotogramas
    box = (max(0, left), 0, min(canvas.width, right + 2 * PAD), min(canvas.height, bottom + PAD))
    frame_w = box[2] - box[0]
    frame_h = box[3] - box[1]
    height = round(WIDTH * frame_h / frame_w)

    frames = []
    for degrees in TILTS:
        for state in range(3):
            frame = tilted(canvas, state, degrees).crop(box).resize((WIDTH, height), Image.LANCZOS)
            frames.append(frame.transpose(Image.FLIP_LEFT_RIGHT))  # mira hacia el escritorio
    sheet = Image.new('RGBA', (WIDTH * len(frames), height), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        sheet.paste(frame, (index * WIDTH, 0))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT, optimize=True)
    print(OUT.name, sheet.size, f'{len(frames)} fotogramas de {WIDTH}x{height}', OUT.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1])
