import type { Content } from './types';

export const en: Content = {
  name: 'Kilian García Santana',
  title: 'Frontend Developer · Interactive Experiences',
  description:
    "Portfolio of Kilian García Santana, Frontend Developer. Projects, background and contact in an interactive pixel art room.",
  nav: {
    proyectos: 'Projects',
    trayectoria: 'Background',
    'sobre-mi': 'About me',
    cv: 'CV',
    contacto: 'Contact',
  },
  ui: {
    skip: 'Skip to navigation',
    close: 'Close',
    room: 'Interactive room',
    mainNav: 'Sections',
    language: 'Language',
    allProjects: '← All projects',
    openProject: 'View details',
    summary: 'In short',
    facts: 'Project facts',
    technical: 'Technical details',
    role: 'My role',
    links: 'Links',
    gallery: 'Screenshots',
    featured: 'Featured',
    repo: 'View repository',
    demo: 'Try the demo',
    notFound: "I can't find that project.",
  },
  extras: {
    mug: 'Mug',
    mugReaction: 'The coffee is still hot.',
    figure: 'Unusual Plague',
    figureHint: 'Plague doctor figurine, opens the project',
    lamp: 'Light',
  },
  projects: [
    {
      slug: 'unusual-plague',
      name: 'Unusual Plague',
      kind: 'Personal project',
      featured: true,
      summary:
        'A pixel art exploration and remedy-crafting game. You are a plague doctor in a medieval town where strange ailments begin to appear, and you have four days to investigate, gather ingredients and treat the villagers.',
      stack: ['Next.js', 'React', 'TypeScript'],
      facts: [
        'Game in Spanish and English, still in development.',
        'Over four days you walk the town, talk to the villagers, investigate patients with the help of an ailment book, gather ingredients, combine them in your apothecary and treat those in need. The last day changes the tone.',
        'The game saves at the start of each day from the second one, with options to continue or copy and paste the save.',
        'Free, non-commercial demo; it plays best on desktop with a keyboard.',
      ],
      technical: [
        'A complete game built with Next.js, React and TypeScript, with no game engine among its dependencies.',
        'The code is organised by systems: scene compositions per day, dialogue, crafting and recipes, book, shop and money, saving and audio.',
        'Custom development tools to place characters and decoration and to draw collisions; they only work locally and do not exist on the published site.',
        'Tests over the game data: routes, an economy without dead ends, collisions, texts, saving and Spanish/English parity.',
      ],
      role: {
        text: "This is my main personal project. According to its README, the design, narrative, art direction and scene placement are mine. I work with an AI-assisted development workflow, and the art was created with AI tools and retouched by me.",
      },
      repo: 'https://github.com/KilianCGS/unusual-plague',
      images: [
        { src: "/images/projects/unusual-plague-1.jpg", alt: "Unusual Plague title screen: a medieval town street at night, with the plague doctor seen from behind." },
        { src: "/images/projects/unusual-plague-2.jpg", alt: "In-game scene: the doctor's room, with a bed, wardrobe, a desk with books and a candle, and a dialogue box explaining the mission." },
      ],
      demo: 'https://unusual-plague.vercel.app/',
    },
    {
      slug: 'main-course',
      name: 'MAIn Course',
      kind: 'Individual project',
      summary:
        'A recipe processor that imports data from TheMealDB, normalises it and stores it in SQLite. It lets you filter recipes by ingredient.',
      stack: ['TypeScript', 'Node.js', 'Prisma', 'SQLite', 'Express', 'Axios'],
      facts: [
        'Reads a list of recipe names, queries the TheMealDB API and saves the results in a SQLite database.',
        'Includes a small web interface and a service that filters recipes by ingredient.',
        'It leaves the data ready for possible future recommendation features; the project does not include a recommender.',
        'I set myself a three-hour limit, so I prioritised simple, useful tools.',
      ],
      technical: [
        'Removes duplicate names before querying the API.',
        'Saves with upsert, so importing again does not duplicate recipes.',
        'An API adapter cleans and normalises the data before saving, using TypeScript types.',
        'The data model includes a search text field and JSON fields for ingredients, designed to grow without rebuilding the database.',
        'Prisma with SQLite lets it run locally without heavy setup.',
      ],
      role: {
        text: 'According to my project documentation, I wrote by hand:',
        items: [
          'The main import flow.',
          'The API client and the data transformations.',
          'The Prisma configuration and database sync.',
          'The documentation and dependency adjustments.',
        ],
      },
      roleNote:
        'I used an AI assistant to review the structure, fix the Prisma setup and suggest improvements to the data schema, such as the search field. It is documented in the repository itself.',
      repo: 'https://github.com/KilianCGS/MAIn-Course-recipe-processor',
      images: [
        { src: "/images/projects/main-course-1.jpg", alt: "MAIn Course interface with the ingredients garlic and tomato added and a list of filtered recipes below." },
      ],
    },
    {
      slug: 'magic-coding-adventure',
      name: 'Magic Coding Adventure',
      kind: 'Team project · 4Geeks Academy',
      summary:
        'An educational video game that teaches web development concepts through a fantasy adventure, with themed zones, dialogue with a mentor and mini-games. Final project of the full stack course, built by a team of four.',
      stack: ['React', 'Vite', 'React Router', 'Flask', 'JWT'],
      facts: [
        'A project by a team of four people.',
        'The player moves through zones such as the Library, the Alchemy zone and the Study Room, learning and practising with mini-games.',
        'Includes registration and login, an interactive map and mini-games.',
      ],
      technical: [
        'React frontend with Vite and React Router, organised by scenes.',
        'Flask backend with a REST API and JWT authentication, with hashed passwords.',
        "The word pairs for one mini-game are generated with a Mistral model through Hugging Face, with a fixed fallback if it fails.",
      ],
      role: {
        text: 'In the team project, I contributed to:',
        items: [
          'The card-matching mini-game with tags and definitions, and the hourglass countdown in the Library.',
          'Login connected to the backend with JWT, protected routes and the stack selection screen.',
          'The rune mini-game with content generated through Mistral, and the shared Game Over screen.',
          'The crossword in the Alchemy zone, with its hints and sounds.',
          'An HTML and CSS editor with validation.',
        ],
      },
      roleNote: 'This is a project by a team of four; here I describe only my part.',
      repo: 'https://github.com/KilianCGS/fspt-122-Magic-Coding-Adventure-proyecto-final-',
      images: [
        { src: "/images/projects/magic-coding-adventure-1.jpg", alt: "Magic Coding Adventure title screen: a pixel art castle at sunset with the Create user and Log in buttons." },
      ],
    },
  ],
  timeline: {
    intro: 'My experience and education, most recent first.',
    experienceTitle: 'Experience',
    educationTitle: 'Education',
    toolsTitle: 'Tools',
    experience: [
      {
        title: 'Teaching Assistant',
        place: '4Geeks Academy Spain',
        period: 'Since April 2026 · current',
        points: [
          'Technical mentoring, code reviews and debugging student projects.',
          'Support with React, JavaScript, TypeScript, Python, REST APIs and databases.',
          'Guidance on AI-assisted development, prompting, agents and MCP integrations.',
          'Explaining technical concepts and best practices to encourage independent learning.',
        ],
      },
    ],
    education: [
      { title: 'Full Stack Developer', place: '4Geeks Academy Spain', period: '2025 – 2026' },
      { title: 'Meta Full Stack Developer Certificate', place: 'Meta / Coursera', period: 'In progress' },
    ],
    languagesTitle: 'Languages',
    languages: [
      { name: 'Spanish', level: 'Native' },
      { name: 'English', level: 'C1' },
    ],
    tools: [
      { group: 'Front-end', items: ['HTML', 'CSS', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS'] },
      { group: 'Back-end and data', items: ['Python', 'Flask', 'Node.js', 'Express', 'REST APIs', 'SQL', 'SQLAlchemy', 'SQLite', 'Prisma'] },
      { group: 'Tools and AI', items: ['Git', 'GitHub', 'AI agents', 'MCP', 'AI-assisted development'] },
    ],
  },
  about: {
    paragraphs: [
      "I'm Kilian, a frontend developer in Gran Canaria. What I enjoy most is where programming meets creativity: interfaces you can explore, play with and remember.",
      "When something doesn't work, I stay calm, think clearly and keep going until I find the cause. I learn by building, and that habit has led me to projects of my own like Unusual Plague.",
      'As a Teaching Assistant at 4Geeks Academy I do technical mentoring, review code and support students on real projects, including AI-assisted development. Explaining forces me to understand what I do better.',
      'I am looking to join a team where I can learn from experienced professionals, share what I know and contribute to real-world projects.',
    ],
    qualitiesTitle: 'How I work',
    qualities: [
      { title: 'Persistence', text: "I don't stop at the first error: I keep going until I understand the problem and find a solution." },
      { title: 'Creativity', text: 'I like giving every project an idea, an atmosphere and details that make it recognisable.' },
      { title: 'Fast learning', text: 'I learn by building and adapt quickly to new tools and contexts.' },
    ],
    openToTitle: 'Open to opportunities in',
    openTo: ['Frontend', 'Full stack', 'Game development'],
  },
  cv: {
    intro: 'My full CV, in Spanish and English.',
    privacy: 'This is the public version: it does not include a phone number, email or home address.',
    spanish: 'Español',
    english: 'English',
    view: 'View',
    download: 'Download',
    unavailable: 'Not available yet',
    previewAlt: {
      es: 'Preview of the CV in Spanish, with profile, experience, projects and skills.',
      en: 'Preview of the CV in English, with profile, experience, projects and skills.',
    },
  },
  music: {
    label: 'Ambient music',
    play: 'Play music',
    pause: 'Pause music',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    credit: 'Music: "Chill lofi inspired" by omfgdude (CC0)',
  },
  contact: {
    intro: 'Reach me whichever way is easiest for you.',
    github: { label: 'GitHub · KilianCGS', url: 'https://github.com/KilianCGS' },
    linkedin: { label: 'LinkedIn · kiliancgs', url: 'https://www.linkedin.com/in/kiliancgs/' },
    form: {
      title: 'Or send me a message',
      name: 'Name',
      email: 'Your email, so I can reply',
      message: 'Message',
      send: 'Send message',
      sending: 'Sending…',
      success: "Thank you! Your message has been sent and I'll reply as soon as I can.",
      error: "The message couldn't be sent. Please try again in a while or reach me on LinkedIn.",
      notConfigured: "The form isn't active yet. In the meantime, reach me on LinkedIn.",
      errors: {
        name: 'Please enter your name.',
        email: 'Please enter a valid email so I can reply.',
        message: 'Please write a message of at least 10 characters.',
      },
    },
  },
};
