export type Section = 'proyectos' | 'trayectoria' | 'sobre-mi' | 'cv' | 'contacto';

export interface Project {
  slug: string;
  name: string;
  summary: string;
  stack: string[];
  facts: string[];
  technical: string[];
  role: { text: string; items?: string[]; pending: boolean };
  links: { label: string; url: string }[];
  linksNote?: string;
}

/** Todo el texto visible. Un idioma nuevo es otro objeto de este tipo. */
export interface Content {
  name: string;
  tagline: string;
  nav: Record<Section, string>;
  ui: {
    skip: string;
    close: string;
    pending: string;
    room: string;
    mainNav: string;
    allProjects: string;
    openProject: string;
    summary: string;
    facts: string;
    technical: string;
    role: string;
    links: string;
    notFound: string;
  };
  extras: { mug: string; mugReaction: string; figure: string; figureReaction: string; lamp: string };
  projects: Project[];
  timeline: { title: string; text: string }[];
  timelineNote: string;
  about: { draft: string; note: string };
  cv: { text: string };
  contact: { github: { label: string; url: string }; linkedinPending: string };
}
