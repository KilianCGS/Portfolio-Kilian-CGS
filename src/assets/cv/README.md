# CV públicos

Coloca aquí las dos versiones **públicas** del CV, sin teléfono ni dirección postal:

- `Kilian-Garcia-Santana-CV-ES.pdf`
- `Kilian-Garcia-Santana-CV-EN.pdf`

La sección CV de la web detecta automáticamente los archivos presentes. Si falta uno, muestra
«aún no disponible» para ese idioma. Los CV originales, con datos privados, no deben guardarse en el repositorio.

## Cómo se generan

`scripts/cv_public.py` parte del CV original (que no se guarda en el repositorio), oculta teléfono y correo, aplica las
correcciones de contenido acordadas y limpia los metadatos, adjuntos y anotaciones. Requiere PyMuPDF:

```bash
python scripts/cv_public.py es ORIGINAL_ES.pdf src/assets/cv/Kilian-Garcia-Santana-CV-ES.pdf
python scripts/cv_public.py en ORIGINAL_EN.pdf src/assets/cv/Kilian-Garcia-Santana-CV-EN.pdf
```

Al terminar imprime una verificación de que no quedan datos privados en el texto, en las cadenas del contenido ni en los
metadatos. Las imágenes de `public/images/cv/` son vistas previas de esos PDF y deben regenerarse con ellos.
