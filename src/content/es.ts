import type { Content } from './types';

export const es: Content = {
  name: 'Kilian García Santana',
  title: 'Frontend Developer · Interactive Experiences',
  description:
    'Portfolio de Kilian García Santana, Frontend Developer. Proyectos, trayectoria y contacto en una habitación pixel art interactiva.',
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
    room: 'Habitación interactiva',
    mainNav: 'Secciones',
    language: 'Idioma',
    allProjects: '← Todos los proyectos',
    openProject: 'Ver ficha',
    summary: 'En resumen',
    facts: 'Hechos del proyecto',
    technical: 'Detalle técnico',
    role: 'Mi papel',
    links: 'Enlaces',
    gallery: 'Capturas',
    featured: 'Destacado',
    repo: 'Ver repositorio',
    demo: 'Probar la demo',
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
      kind: 'Proyecto personal',
      featured: true,
      summary:
        'Juego de exploración y elaboración de remedios en pixel art. Eres un médico de la peste en un pueblo medieval donde empiezan a aparecer dolencias extrañas, y tienes cuatro días para investigar, reunir ingredientes y tratar a los vecinos.',
      stack: ['Next.js', 'React', 'TypeScript'],
      facts: [
        'Juego en español e inglés, todavía en desarrollo.',
        'Durante cuatro días recorres el pueblo, hablas con los vecinos, investigas a los pacientes con ayuda de un libro de dolencias, reúnes ingredientes, los combinas en tu botica y tratas a quien lo necesita. El último día cambia el tono.',
        'La partida se guarda al empezar cada día a partir del segundo, con opción de continuar o copiar y pegar la partida.',
        'Demo gratuita y sin ánimo comercial; funciona mejor en ordenador y con teclado.',
      ],
      technical: [
        'Un juego completo con Next.js, React y TypeScript, sin motor de juegos entre las dependencias.',
        'El código se organiza por sistemas: composiciones de escenas por día, diálogos, crafteo y recetas, libro, tienda y monedas, guardado y audio.',
        'Herramientas propias de desarrollo para colocar personajes y decoración y para dibujar colisiones; solo funcionan en local y no existen en la web publicada.',
        'Tests sobre los datos del juego: recorridos, economía sin callejones sin salida, colisiones, textos, guardado y paridad entre español e inglés.',
      ],
      role: {
        text: 'Es mi proyecto personal principal. Según su README, el diseño, la narrativa, la dirección de arte y la colocación de escenas son míos. Trabajo con un flujo de desarrollo asistido por IA, y el arte se creó con herramientas de IA y lo retoco yo.',
      },
      repo: 'https://github.com/KilianCGS/unusual-plague',
      images: [
        { src: "/images/projects/unusual-plague-1.jpg", alt: "Pantalla de título de Unusual Plague: una calle del pueblo medieval de noche, con el médico de la peste de espaldas." },
        { src: "/images/projects/unusual-plague-2.jpg", alt: "Escena del juego: la habitación del médico, con cama, armario, escritorio con libros y una vela, y un cuadro de diálogo que explica la misión." },
      ],
      demo: 'https://unusual-plague.vercel.app/',
    },
    {
      slug: 'main-course',
      name: 'MAIn Course',
      kind: 'Proyecto individual',
      summary:
        'Procesador de recetas que importa datos de TheMealDB, los normaliza y los guarda en SQLite. Permite filtrar recetas por ingredientes.',
      stack: ['TypeScript', 'Node.js', 'Prisma', 'SQLite', 'Express', 'Axios'],
      facts: [
        'Lee una lista de nombres de receta, consulta la API de TheMealDB y guarda los resultados en una base de datos SQLite.',
        'Incluye una pequeña interfaz web y un servicio que filtra recetas por ingredientes.',
        'Deja los datos preparados para posibles funciones de recomendación futuras; el proyecto no incluye un recomendador.',
        'Lo planteé con un límite de tres horas, así que prioricé herramientas sencillas y útiles.',
      ],
      technical: [
        'Elimina nombres duplicados antes de consultar la API.',
        'Guarda con upsert, así que volver a importar no duplica recetas.',
        'Un adaptador de la API limpia y normaliza los datos antes de guardarlos, con tipos de TypeScript.',
        'El modelo de datos incluye un campo de texto de búsqueda y campos JSON para los ingredientes, pensados para ampliar sin reconstruir la base de datos.',
        'Prisma con SQLite permite ejecutarlo en local sin configuración pesada.',
      ],
      role: {
        text: 'Según mi documentación del proyecto, hice a mano:',
        items: [
          'El flujo principal de importación.',
          'El cliente de la API y las transformaciones de datos.',
          'La configuración de Prisma y la sincronización de la base de datos.',
          'La documentación y los ajustes de dependencias.',
        ],
      },
      roleNote:
        'Usé un asistente de IA para revisar la estructura, corregir el uso de Prisma y proponer mejoras en el esquema de datos, como el campo de búsqueda. Lo documenté en el propio repositorio.',
      repo: 'https://github.com/KilianCGS/MAIn-Course-recipe-processor',
      images: [
        { src: "/images/projects/main-course-1.jpg", alt: "Interfaz de MAIn Course con los ingredientes ajo y tomate añadidos y una lista de recetas filtradas debajo." },
      ],
    },
    {
      slug: 'magic-coding-adventure',
      name: 'Magic Coding Adventure',
      kind: 'Proyecto de equipo · 4Geeks Academy',
      summary:
        'Videojuego educativo que enseña conceptos de desarrollo web mediante una aventura de fantasía, con zonas temáticas, diálogos con un mentor y minijuegos. Proyecto final del curso full stack, hecho por un equipo de cuatro personas.',
      stack: ['React', 'Vite', 'React Router', 'Flask', 'JWT'],
      facts: [
        'Proyecto de un equipo de cuatro personas.',
        'El jugador avanza por zonas como la Biblioteca, la zona de Alquimia y la Sala de estudio, donde aprende y practica con minijuegos.',
        'Incluye registro e inicio de sesión, mapa interactivo y minijuegos.',
      ],
      technical: [
        'Frontend en React con Vite y React Router, organizado por escenas.',
        'Backend en Flask con API REST y autenticación JWT, con contraseñas guardadas con hash.',
        'Los pares de conceptos de un minijuego se generan con un modelo Mistral a través de Hugging Face, con una alternativa fija si falla.',
      ],
      role: {
        text: 'En el proyecto de equipo, contribuí a:',
        items: [
          'El minijuego de unir cartas con etiquetas y definiciones, y el reloj de arena con cuenta atrás de la Biblioteca.',
          'El inicio de sesión conectado al backend con JWT, las rutas protegidas y la pantalla de selección de stack.',
          'El minijuego de runas con contenido generado mediante Mistral y la pantalla de Game Over compartida.',
          'El crucigrama de la zona de Alquimia, con sus ayudas y sonidos.',
          'Un editor de HTML y CSS con validación.',
        ],
      },
      roleNote: 'El proyecto es de un equipo de cuatro personas; aquí describo solo mi parte.',
      repo: 'https://github.com/KilianCGS/fspt-122-Magic-Coding-Adventure-proyecto-final-',
      images: [
        { src: "/images/projects/magic-coding-adventure-1.jpg", alt: "Pantalla de título de Magic Coding Adventure: un castillo al atardecer en pixel art con los botones Crear usuario e Iniciar sesión." },
      ],
    },
  ],
  timeline: {
    intro: 'Mi experiencia y formación, de lo más reciente a lo anterior.',
    experienceTitle: 'Experiencia',
    educationTitle: 'Formación',
    toolsTitle: 'Herramientas',
    experience: [
      {
        title: 'Teaching Assistant',
        place: '4Geeks Academy España',
        period: 'Desde abril de 2026 · actualidad',
        points: [
          'Mentoría técnica, revisión de código y resolución de errores en proyectos de estudiantes.',
          'Apoyo en React, JavaScript, TypeScript, Python, APIs REST y bases de datos.',
          'Acompañamiento en desarrollo asistido por IA, prompting, agentes e integraciones MCP.',
          'Explicación de conceptos técnicos y buenas prácticas para fomentar la autonomía.',
        ],
      },
    ],
    education: [
      { title: 'Full Stack Developer', place: '4Geeks Academy España', period: '2025 – 2026' },
      { title: 'Meta Full Stack Developer Certificate', place: 'Meta / Coursera', period: 'En curso' },
    ],
    languagesTitle: 'Idiomas',
    languages: [
      { name: 'Español', level: 'Nativo' },
      { name: 'Inglés', level: 'C1' },
    ],
    tools: [
      { group: 'Front-end', items: ['HTML', 'CSS', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS'] },
      { group: 'Back-end y datos', items: ['Python', 'Flask', 'Node.js', 'Express', 'APIs REST', 'SQL', 'SQLAlchemy', 'SQLite', 'Prisma'] },
      { group: 'Herramientas e IA', items: ['Git', 'GitHub', 'Agentes de IA', 'MCP', 'Desarrollo asistido por IA'] },
    ],
  },
  about: {
    paragraphs: [
      'Soy Kilian, desarrollador frontend en Gran Canaria. Lo que más me gusta es el punto donde la programación se encuentra con la creatividad: interfaces que se pueden explorar, jugar y recordar.',
      'Cuando algo no funciona, mantengo la calma, pienso con claridad y sigo hasta encontrar la causa. Aprendo construyendo, y esa costumbre me ha llevado a proyectos propios como Unusual Plague.',
      'Como Teaching Assistant en 4Geeks Academy hago mentoría técnica, reviso código y acompaño a estudiantes en proyectos reales, también con desarrollo asistido por IA. Explicar me obliga a entender mejor lo que hago.',
      'Busco incorporarme a un equipo donde aprender de profesionales con experiencia, compartir lo que sé y contribuir a proyectos reales.',
    ],
    qualitiesTitle: 'Cómo trabajo',
    qualities: [
      { title: 'Persistencia', text: 'No me quedo en el primer error: sigo hasta entender el problema y encontrar una solución.' },
      { title: 'Creatividad', text: 'Me gusta darle a cada proyecto una idea, una atmósfera y detalles que lo hagan reconocible.' },
      { title: 'Aprendizaje rápido', text: 'Aprendo construyendo y me adapto pronto a herramientas y contextos nuevos.' },
    ],
    openToTitle: 'Abierto a oportunidades de',
    openTo: ['Frontend', 'Full stack', 'Desarrollo de videojuegos'],
  },
  cv: {
    intro: 'Mi CV completo, en español y en inglés.',
    privacy: 'Es la versión pública: no incluye teléfono, correo ni dirección.',
    spanish: 'Español',
    english: 'English',
    view: 'Ver',
    download: 'Descargar',
    unavailable: 'Aún no disponible',
    previewAlt: {
      es: 'Vista previa del CV en español, con perfil, experiencia, proyectos y competencias.',
      en: 'Vista previa del CV en inglés, con perfil, experiencia, proyectos y competencias.',
    },
  },
  music: {
    label: 'Música ambiental',
    play: 'Reproducir música',
    pause: 'Pausar música',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
    credit: 'Música: «Chill lofi inspired», de omfgdude (CC0)',
  },
  contact: {
    intro: 'Escríbeme por donde te resulte más cómodo.',
    github: { label: 'GitHub · KilianCGS', url: 'https://github.com/KilianCGS' },
    linkedin: { label: 'LinkedIn · kiliancgs', url: 'https://www.linkedin.com/in/kiliancgs/' },
    form: {
      title: 'O envíame un mensaje',
      name: 'Nombre',
      email: 'Tu correo, para responderte',
      message: 'Mensaje',
      send: 'Enviar mensaje',
      sending: 'Enviando…',
      success: '¡Gracias! Tu mensaje se ha enviado y te responderé lo antes posible.',
      error: 'No se ha podido enviar el mensaje. Inténtalo de nuevo en un rato o escríbeme por LinkedIn.',
      notConfigured: 'El formulario todavía no está activo. Mientras tanto, escríbeme por LinkedIn.',
      errors: {
        name: 'Escribe tu nombre.',
        email: 'Escribe un correo válido para poder responderte.',
        message: 'Escribe un mensaje de al menos 10 caracteres.',
      },
    },
  },
};
