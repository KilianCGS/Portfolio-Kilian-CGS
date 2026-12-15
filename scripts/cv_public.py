"""Genera la versión pública de un CV a partir del original, sin modificar el original.

Uso:  python scripts/cv_public.py es ORIGINAL.pdf SALIDA.pdf
      python scripts/cv_public.py en ORIGINAL.pdf SALIDA.pdf
Requiere PyMuPDF (pip install pymupdf).

Qué hace:
  1. Oculta teléfono y correo (y su separador) y elimina enlaces mailto:/tel:.
  2. Aplica las correcciones de contenido acordadas, con la misma tipografía (Helvetica):
     - el perfil usa fechas en lugar de «nueve meses de experiencia»;
     - MAIn Course lista las tecnologías del repositorio;
     - se añade el certificado de Meta, en curso.
  3. Limpia metadatos y verifica que los datos privados detectados en el original no queden en el texto, en las cadenas
     del contenido ni en los metadatos.
No cambia nada más: la experiencia en Rotulación y el resto del texto se conservan tal cual.
"""
import re
import sys

import pymupdf

INK = (0x25 / 255, 0x23 / 255, 0x2A / 255)
PHONE = re.compile(r'\+?\d[\d ]{8,}\d')
EMAIL = re.compile(r'[\w.+-]+@[\w-]+\.[\w.-]+')

TEXT = {
    'es': {
        'profile': (
            'Desarrollador Full Stack y Teaching Assistant en 4Geeks Academy desde marzo de 2026, con experiencia en '
            'mentoría y soporte técnico. Desarrollo aplicaciones web, APIs y proyectos propios con React, TypeScript '
            'y Python. Busco incorporarme a un equipo donde aprender de profesionales con experiencia, compartir '
            'conocimientos y contribuir a proyectos reales.'
        ),
        'meta': ' · Meta / Coursera (en curso)',
        'languages': [('Español:', True), (' nativo · ', False), ('Inglés:', True), (' C1', False)],
    },
    'en': {
        'profile': (
            'Full Stack Developer and Teaching Assistant at 4Geeks Academy since March 2026, with experience in '
            'mentoring and technical support. I develop web applications, APIs and personal projects using React, '
            'TypeScript and Python. I am looking to join a team where I can learn from experienced professionals, '
            'share knowledge and contribute to real-world projects.'
        ),
        'meta': ' · Meta / Coursera (in progress)',
        'languages': [('Spanish:', True), (' Native · ', False), ('English:', True), (' C1', False)],
    },
}
MAIN_COURSE = 'MAIn Course | TypeScript, Node.js, Prisma, SQLite, Express'
META_TITLE = 'Meta Full Stack Developer Certificate'


def spans(page):
    for block in page.get_text('dict')['blocks']:
        for line in block.get('lines', []):
            yield from line['spans']


def find_span(page, startswith):
    return next(s for s in spans(page) if s['text'].strip().startswith(startswith))


def redact(page, rect):
    page.add_redact_annot(pymupdf.Rect(rect), fill=(1, 1, 1))


def wrap(text, width, font='helv', size=10):
    lines, current = [], ''
    for word in text.split():
        candidate = f'{current} {word}'.strip()
        if pymupdf.get_text_length(candidate, fontname=font, fontsize=size) <= width:
            current = candidate
        else:
            lines.append(current)
            current = word
    return lines + [current]


FONTS = {False: pymupdf.Font('helv'), True: pymupdf.Font('hebo')}


def write_runs(page, x, y, runs, size=10):
    for text, bold in runs:
        page.insert_text((x, y), text, fontname='hebo' if bold else 'helv', fontsize=size, color=INK)
        x += FONTS[bold].text_length(text, fontsize=size)


def build(lang, src, dst):
    text = TEXT[lang]
    doc = pymupdf.open(src)
    page = doc[0]
    private = []  # datos privados leídos del propio original; nunca se escriben en este archivo

    # 1. Contacto privado.
    raw = page.get_text('rawdict')
    for block in raw['blocks']:
        for line in block.get('lines', []):
            chars = [c for span in line['spans'] for c in span['chars']]
            joined = ''.join(c['c'] for c in chars)
            hits = list(PHONE.finditer(joined)) + list(EMAIL.finditer(joined))
            if not hits:
                continue
            private += [m.group().strip() for m in hits]
            start, end = min(m.start() for m in hits), max(m.end() for m in hits)
            while start > 0 and joined[start - 1] in ' ·|,':
                start -= 1
            rect = pymupdf.Rect(chars[start]['bbox'])
            for c in chars[start:end]:
                rect |= pymupdf.Rect(c['bbox'])
            rect.x0 += 0.6
            rect.x1 += 1
            redact(page, rect)

    # 2. Correcciones de contenido: se localizan las líneas originales y se reescriben en la misma posición.
    first = find_span(page, 'Desarrollador Full Stack' if lang == 'es' else 'Full Stack Developer and')
    top = first['origin'][1]
    last = max((s for s in spans(page) if abs(s['origin'][0] - 47) < 1 and top <= s['origin'][1] <= top + 45 and s['size'] == 10), key=lambda s: s['origin'][1])
    redact(page, (46, top - 10, 560, last['origin'][1] + 4))

    main = find_span(page, 'MAIn Course')
    redact(page, main['bbox'])

    education = find_span(page, 'Full Stack Developer')  # línea de formación (la negrita de 10 pt)
    education = next(s for s in spans(page) if s['text'].strip() == 'Full Stack Developer' and s['size'] == 10)
    langs = [s for s in spans(page) if abs(s['origin'][1] - (education['origin'][1] + 16)) < 1]
    redact(page, (46, langs[0]['bbox'][1], 560, langs[0]['bbox'][3]))
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)

    for i, line in enumerate(wrap(text['profile'], 501)):
        page.insert_text((47, top + 13 * i), line, fontname='helv', fontsize=10, color=INK)
    page.insert_text((47, main['origin'][1]), MAIN_COURSE, fontname='hebo', fontsize=10.5, color=INK)
    y = education['origin'][1] + 16
    write_runs(page, 47, y, [(META_TITLE, True), (text['meta'], False)])
    write_runs(page, 47, y + 16, text['languages'])

    for link in page.get_links():
        if link.get('uri', '').startswith(('mailto:', 'tel:')):
            page.delete_link(link)

    # 3. Metadatos limpios.
    doc.set_metadata({})
    doc.scrub(metadata=True, xml_metadata=True, attached_files=True, embedded_files=True, javascript=True, thumbnails=True)
    doc.save(dst, garbage=4, deflate=True, clean=True)
    verify(dst, private)


def decoded_strings(doc):
    """Texto de todas las cadenas de las páginas: hexadecimales <...> y literales (...), sin comprimir."""
    out = []
    for page in doc:
        for xref in page.get_contents():
            stream = doc.xref_stream(xref).decode('latin-1')
            for hexa in re.findall(r'<([0-9a-fA-F\s]{2,})>', stream):
                try:
                    out.append(bytes.fromhex(re.sub(r'\s', '', hexa)).decode('latin-1'))
                except ValueError:
                    pass
            out.extend(re.findall(r'\(((?:[^()\\]|\\.)*)\)', stream))
    return '\n'.join(out)


def verify(path, private):
    doc = pymupdf.open(path)
    visible = '\n'.join(page.get_text() for page in doc)
    hidden = decoded_strings(doc)
    metadata = ' '.join(str(v) for v in doc.metadata.values() if v)
    xmp = doc.get_xml_metadata()
    extras = {'adjuntos': len(doc.embfile_names()), 'anotaciones': sum(len(list(p.annots() or [])) for p in doc), 'índice': len(doc.get_toc()), 'formularios': int(doc.is_form_pdf)}
    problems = []
    for where, blob in (('texto visible', visible), ('cadenas del contenido', hidden), ('metadatos', metadata + xmp)):
        for label, pattern in (('teléfono', PHONE), ('correo', EMAIL)):
            if pattern.search(blob):
                problems.append(f'{label} en {where}')
        compact = re.sub(r'\s', '', blob.lower())
        for item in private:
            if item.lower() in blob.lower() or re.sub(r'\s', '', item.lower()) in compact:
                problems.append(f'dato privado en {where}')
        if '@' in blob:
            problems.append(f'«@» en {where}')
    print('verificación:', 'SIN datos privados' if not problems else problems, '|', extras, '| metadatos:', metadata or '(vacíos)', '| XMP:', 'vacío' if not xmp.strip() else 'presente', '| cadenas revisadas:', len(hidden))


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], sys.argv[3])
