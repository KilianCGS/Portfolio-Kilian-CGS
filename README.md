# Portfolio · Kilian García Santana

Portfolio interactivo en forma de habitación pixel art nocturna. Hecho con Vite, React y TypeScript; sin motor de juegos
ni backend. Los objetos de la escena son botones HTML accesibles sobre la ilustración.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # comprueba tipos y genera dist/
npm run preview  # sirve dist/ en local
```

## Dónde está cada cosa

- `src/content/es.ts` y `src/content/en.ts`: todo el texto visible (perfil, trayectoria, proyectos, formulario). Añadir un
  idioma es crear otro objeto del tipo `Content` y registrarlo en `src/i18n.tsx`.
- `src/scene.ts` y `src/shapes.ts`: zonas interactivas, recortes para móvil y animaciones, en píxeles de la ilustración.
- `public/images/portfolio-room.png`: ilustración de la habitación.
- `scripts/glow.py` y `scripts/sprites.py`: generan las siluetas luminosas y los fotogramas (requieren Pillow).
  Si cambia la ilustración, hay que volver a trazar las zonas y regenerar.
- `src/assets/cv/`: PDF públicos del CV (ver `README.md` de esa carpeta).
- `public/audio/`: música ambiental y su nota de procedencia (`CREDITS.md`).

## Variables de entorno

| Variable | Uso |
|---|---|
| `VITE_WEB3FORMS_KEY` | Clave de acceso de [Web3Forms](https://web3forms.com) para el formulario de contacto. |

Copia `.env.example` a `.env.local` para probar en local. Esa clave está pensada para usarse en el navegador (queda visible
en el JavaScript publicado); el correo de destino se configura en el panel de Web3Forms y no aparece en el código.
Sin clave, el formulario muestra un aviso y remite a LinkedIn.

## Despliegue en Vercel (plan Hobby)

1. Importa el repositorio en Vercel. Detecta Vite con `vercel.json`; no hace falta cambiar nada.
2. Define `VITE_WEB3FORMS_KEY` en *Settings → Environment Variables* antes del primer despliegue.
3. `vercel.json` reenvía las rutas (`/proyectos/unusual-plague`, etc.) a `index.html` y define cabeceras de caché.

## Créditos

- Música: «Chill lofi inspired», de omfgdude, licencia CC0. Ver `public/audio/CREDITS.md`.
- Capturas de proyectos: de las propias aplicaciones, en `public/images/projects/`.
