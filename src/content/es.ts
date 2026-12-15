import type { Content } from './types';

export const es: Content = {
  name: 'Kilian García Santana',
  tagline: 'Desarrollo web e interfaces interactivas',
  nav: {
    proyectos: 'Proyectos',
    trayectoria: 'Trayectoria',
    'sobre-mi': 'Sobre mí',
    cv: 'CV',
    contacto: 'Contacto',
  },
  ui: {
    skip: 'Saltar a la navegación',
    close: 'Cerrar',
    pending: 'Por revisar',
    room: 'Habitación interactiva',
    mainNav: 'Secciones',
    allProjects: '← Todos los proyectos',
    openProject: 'Ver ficha',
    summary: 'En resumen',
    facts: 'Hechos del proyecto',
    technical: 'Detalle técnico',
    role: 'Mi papel',
    links: 'Enlaces',
    notFound: 'No encuentro ese proyecto.',
  },
  extras: {
    mug: 'Taza',
    mugReaction: 'El café sigue caliente.',
    figure: 'Unusual Plague',
    figureHint: 'Figurita del médico de la peste, abre el proyecto',
    lamp: 'Luz',
  },
  projects: [
    {
      slug: 'unusual-plague',
      name: 'Unusual Plague',
      summary:
        'Proyecto personal de exploración y elaboración de remedios en pixel art: un médico de la peste, un pueblo medieval y cuatro días.',
      stack: ['Next.js', 'React', 'TypeScript'],
      facts: [
        'Juego en español e inglés, todavía en desarrollo.',
        'Se habla con los vecinos, se investiga a los pacientes, se reúnen ingredientes y se preparan remedios.',
        'Demo gratuita; funciona mejor en ordenador y con teclado.',
      ],
      technical: [
        'Sin motor de juegos entre las dependencias del proyecto.',
        'Tests de recorridos, economía, colisiones, textos y guardado.',
        'Herramientas propias de desarrollo para colocar escenas y editar zonas de colisión.',
        'La partida se guarda al empezar cada día a partir del segundo.',
      ],
      role: {
        text: 'Según el README, el diseño, la narrativa, la dirección de arte y la colocación de escenas son míos, con un flujo de desarrollo asistido por IA. El arte se creó con herramientas de IA y lo retoqué.',
        pending: false,
      },
      links: [
        { label: 'Jugar la demo', url: 'https://unusual-plague.vercel.app/' },
        { label: 'Ver el código', url: 'https://github.com/KilianCGS/unusual-plague' },
      ],
    },
    {
      slug: 'main-course',
      name: 'MAIN Course',
      summary:
        'Procesador de recetas: importa datos de TheMealDB, los normaliza, los guarda en SQLite y permite filtrar por ingredientes.',
      stack: ['TypeScript', 'Prisma', 'SQLite', 'Express'],
      facts: [
        'Lee una lista de nombres de receta y consulta la API de TheMealDB.',
        'Deja los datos preparados para posibles funciones de recomendación, que no forman parte del proyecto.',
      ],
      technical: [
        'Elimina nombres duplicados antes de consultar.',
        'Guarda con upsert, así reimportar no duplica recetas.',
        'Un campo de texto de búsqueda reúne la información para filtrar por ingredientes.',
      ],
      role: { text: 'Pendiente de confirmación.', pending: true },
      links: [],
      linksNote: 'Enlace al código pendiente de revisar antes de publicarlo.',
    },
    {
      slug: 'magic-coding-adventure',
      name: 'Magic Coding Adventure',
      summary: 'Videojuego educativo sobre desarrollo web, realizado en un equipo de cuatro.',
      stack: ['React', 'Vite', 'React Router', 'Flask', 'JWT'],
      facts: [
        'Proyecto en equipo de cuatro personas.',
        'Los conceptos de desarrollo web se aprenden mediante zonas y minijuegos.',
      ],
      technical: [
        'Frontend en React con Vite y React Router.',
        'Backend en Flask con autenticación JWT.',
        'Generación de contenido con un modelo Mistral vía Hugging Face, con una alternativa fija si falla.',
      ],
      role: {
        text: 'En el proyecto de equipo, contribuí a:',
        items: [
          'El minijuego de unir cartas y el reloj de arena de la Biblioteca.',
          'El inicio de sesión conectado al backend y la pantalla de selección de stack.',
          'El minijuego de runas, con contenido generado mediante Mistral, y la pantalla compartida de Game Over.',
          'El crucigrama y la zona de Alquimia, con mejoras y sonidos posteriores.',
          'Un editor de HTML y CSS con validación.',
        ],
        pending: false,
      },
      links: [],
      linksNote: 'Es código de equipo: el enlace queda pendiente de revisar.',
    },
  ],
  timeline: [
    {
      title: 'Teaching Assistant · 4Geeks Academy',
      text: 'Apoyo a estudiantes con conceptos de programación y desarrollo asistido por IA.',
    },
    {
      title: 'Formación full stack · 4Geeks Academy',
      text: 'Proyecto final en equipo: Magic Coding Adventure.',
    },
    { title: 'Proyecto personal · Unusual Plague', text: 'Juego narrativo en pixel art, en desarrollo.' },
    { title: 'Gran Canaria, España', text: 'Abierto a oportunidades en remoto.' },
  ],
  timelineNote: 'Borrador a partir de mi README público. Faltan fechas y revisión.',
  about: {
    draft: 'Me gusta aprender construyendo, probar las ideas en el juego y cuidar los detalles de la experiencia.',
    note: 'Borrador pendiente de mi aprobación.',
  },
  cv: { text: 'Falta añadir el PDF público del CV (sin teléfono ni dirección personal).' },
  contact: {
    github: { label: 'GitHub · KilianCGS', url: 'https://github.com/KilianCGS' },
    linkedinPending: 'LinkedIn: enlace pendiente de confirmar.',
  },
};
