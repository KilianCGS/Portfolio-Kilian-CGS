"""Coloca la imagen corporativa en el monitor izquierdo de la habitación, en perspectiva.

Uso: python scripts/monitor_portrait.py RUTA_DE_LA_FOTO.png
No modifica el original ni lo copia al proyecto. Escribe public/images/monitor-portrait.png (requiere Pillow).

- La foto se muestra completa y con su proporción (sin recortar ni estirar), sobre un fondo de pantalla en reposo.
- Se deforma en perspectiva para que sus cuatro esquinas coincidan con las del cristal del monitor.
- Se genera al cuádruple de la resolución de la ilustración (el rectángulo sale a 720x480 px) y se reduce con
  remuestreo de calidad, por lo que no hay ampliación borrosa ni pixel art.
- La silla pasa por delante del monitor: se enmascara su contorno para que no quede tapada.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SCALE = 4
# Esquinas del cristal en píxeles de la ilustración (1672x941): arriba-izq., arriba-der., abajo-der., abajo-izq.
QUAD = [(755.0, 295.0), (934.5, 312.0), (933.5, 414.0), (755.0, 396.0)]
# Zona del respaldo de la silla que invade la esquina inferior izquierda.
CHAIR = [(735, 378), (746, 385), (753, 392), (758, 406), (763, 421), (769, 441), (735, 441)]
ROOM = ROOT / 'public/images/portfolio-room.png'
CANVAS = (1600, 900)  # pantalla lógica 16:9, antes de la perspectiva


def homography(dst, src):
    """Coeficientes (a..h) que llevan un punto de salida (x, y) al de origen (u, v), para Image.PERSPECTIVE."""
    rows, rhs = [], []
    for (x, y), (u, v) in zip(dst, src):
        rows.append([x, y, 1, 0, 0, 0, -x * u, -y * u]); rhs.append(u)
        rows.append([0, 0, 0, x, y, 1, -x * v, -y * v]); rhs.append(v)
    n = 8
    for i in range(n):  # eliminación gaussiana con pivote parcial
        pivot = max(range(i, n), key=lambda r: abs(rows[r][i]))
        rows[i], rows[pivot], rhs[i], rhs[pivot] = rows[pivot], rows[i], rhs[pivot], rhs[i]
        for r in range(i + 1, n):
            f = rows[r][i] / rows[i][i]
            rows[r] = [a - f * b for a, b in zip(rows[r], rows[i])]
            rhs[r] -= f * rhs[i]
    out = [0.0] * n
    for i in reversed(range(n)):
        out[i] = (rhs[i] - sum(rows[i][j] * out[j] for j in range(i + 1, n))) / rows[i][i]
    return out


def screen_canvas(photo, backdrop):
    """Pantalla en reposo: la foto entera, centrada, sobre el fondo oscuro de la propia pantalla."""
    width, height = CANVAS
    canvas = backdrop.resize(CANVAS, Image.LANCZOS)
    height_used = round(height * 0.86)
    shown = photo.resize((round(height_used * photo.width / photo.height), height_used), Image.LANCZOS)
    x, y = (width - shown.width) // 2, (height - height_used) // 2
    shadow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rectangle((x + 8, y + 10, x + shown.width + 8, y + height_used + 10), fill=(0, 0, 0, 120))
    canvas = Image.alpha_composite(canvas.convert('RGBA'), shadow.filter(ImageFilter.GaussianBlur(14)))
    canvas.paste(shown, (x, y))
    ImageDraw.Draw(canvas).rectangle((x - 1, y - 1, x + shown.width, y + height_used), outline=(240, 226, 200, 150), width=2)
    # Reflejo suave de cristal en la esquina superior izquierda.
    sheen = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sheen).polygon([(0, 0), (width * 0.55, 0), (0, height * 0.7)], fill=(255, 255, 255, 14))
    return Image.alpha_composite(canvas, sheen)


def main(photo_path):
    photo = Image.open(photo_path).convert('RGB')
    xs, ys = [p[0] for p in QUAD], [p[1] for p in QUAD]
    box = (int(min(xs)), int(min(ys)), int(max(xs)) + 1, int(max(ys)) + 1)
    size = ((box[2] - box[0]) * SCALE, (box[3] - box[1]) * SCALE)

    room = Image.open(ROOM).convert('RGB')
    # Fondo: el resplandor original de la pantalla, atenuado, para que siga perteneciendo a la escena.
    backdrop = room.crop(box).filter(ImageFilter.GaussianBlur(3))
    backdrop = Image.eval(backdrop, lambda v: int(v * 0.38)).resize(CANVAS, Image.BICUBIC)

    flat = screen_canvas(photo, backdrop)
    dst = [((x - box[0]) * SCALE, (y - box[1]) * SCALE) for x, y in QUAD]
    src = [(0, 0), (CANVAS[0], 0), (CANVAS[0], CANVAS[1]), (0, CANVAS[1])]
    warped = flat.convert('RGB').transform(size, Image.PERSPECTIVE, homography(dst, src), Image.BICUBIC)

    # Máscara con bordes suaves (supersampling): cristal menos la silla.
    ss = 4
    mask = Image.new('L', (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(mask).polygon([(x * ss, y * ss) for x, y in dst], fill=255)
    chair = Image.new('L', mask.size, 0)
    ImageDraw.Draw(chair).polygon([((x - box[0]) * SCALE * ss, (y - box[1]) * SCALE * ss) for x, y in CHAIR], fill=255)
    mask = ImageChops.subtract(mask, chair).resize(size, Image.LANCZOS)

    out = warped.convert('RGBA')
    out.putalpha(mask)
    target = ROOT / 'public/images/monitor-portrait.png'
    out.save(target, optimize=True)
    print(target.name, out.size, 'cuadro en la ilustración:', box[:2], (box[2] - box[0], box[3] - box[1]))


if __name__ == '__main__':
    main(sys.argv[1])
