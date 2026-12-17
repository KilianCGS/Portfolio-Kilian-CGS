export type Section = 'proyectos' | 'trayectoria' | 'sobre-mi' | 'cv' | 'contacto';
export type Lang = 'es' | 'en';

export interface Project {
  slug: string;
  name: string;
  /** Tipo de proyecto, p. ej. «Proyecto personal». */
  kind: string;
  featured?: boolean;
  summary: string;
  stack: string[];
  facts: string[];
  technical: string[];
  role: { text: string; items?: string[] };
  roleNote?: string;
  repo: string;
  /** Solo si existe una dirección real. */
  demo?: string;
  images?: { src: string; alt: string }[];
}

export interface TimelineEntry {
  title: string;
  place: string;
  period: string;
  points?: string[];
}

/** Todo el texto visible. Un idioma nuevo es otro objeto de este tipo. */
export interface Content {
  name: string;
  title: string;
  description: string;
  nav: Record<Section, string>;
  ui: {
    skip: string;
    close: string;
    room: string;
    mainNav: string;
    language: string;
    allProjects: string;
    openProject: string;
    summary: string;
    facts: string;
    technical: string;
    role: string;
    links: string;
    gallery: string;
    featured: string;
    repo: string;
    demo: string;
    notFound: string;
    menuOpen: string;
    menuClose: string;
    portraitAlt: string;
  };
  extras: {
    mug: string;
    mugReaction: string;
    figureHint: string;
    monitorLeftHint: string;
    monitorRight: string;
    monitorRightHint: string;
    lamp: string;
  };
  projects: Project[];
  timeline: {
    intro: string;
    experienceTitle: string;
    educationTitle: string;
    toolsTitle: string;
    experience: TimelineEntry[];
    education: TimelineEntry[];
    languagesTitle: string;
    languages: { name: string; level: string }[];
    tools: { group: string; items: string[] }[];
  };
  about: {
    paragraphs: string[];
    qualitiesTitle: string;
    qualities: { title: string; text: string }[];
    openToTitle: string;
    openTo: string[];
  };
  cv: {
    intro: string;
    privacy: string;
    spanish: string;
    english: string;
    view: string;
    download: string;
    unavailable: string;
    previewAlt: { es: string; en: string };
  };
  raven: {
    name: string;
    subtitle: string;
    /** Etiqueta del cuervo en la habitación. */
    label: string;
    hint: string;
    greeting: string;
    notice: string;
    suggestionsTitle: string;
    suggestions: string[];
    inputLabel: string;
    placeholder: string;
    send: string;
    thinking: string;
    you: string;
    sourcesTitle: string;
    provisional: string;
    historyLabel: string;
  };
  play: { title: string; subtitle: string; light: string; coffee: string; sound: string };
  music: {
    label: string;
    play: string;
    pause: string;
    volume: string;
    credit: string;
    switchLabel: string;
    on: string;
    off: string;
    waiting: string;
    error: string;
    errorMessage: string;
  };
  contact: {
    intro: string;
    github: { label: string; url: string };
    linkedin: { label: string; url: string };
    form: {
      title: string;
      name: string;
      email: string;
      message: string;
      send: string;
      sending: string;
      success: string;
      error: string;
      notConfigured: string;
      errors: { name: string; email: string; message: string };
    };
  };
}
