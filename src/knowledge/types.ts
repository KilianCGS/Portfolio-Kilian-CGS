/** Referencia enlazable de una respuesta: id estable + ruta del portfolio. Nunca la inventa un modelo. */
export interface Source {
  id: string;
  label: string;
  to: string;
}

export type ProjectMode = 'summary' | 'role' | 'how' | 'tech';
export type NoDataTopic = 'salary' | 'availability' | 'personal' | 'remote';

/** Qué ha entendido Corvus. No depende del idioma: el texto se compone al mostrarlo, con el idioma activo. */
export type Intent =
  | { id: 'greeting' }
  | { id: 'thanks' }
  | { id: 'corvus' }
  | { id: 'guarded' }
  | { id: 'who' }
  | { id: 'looking' }
  | { id: 'experience' }
  | { id: 'years' }
  | { id: 'education' }
  | { id: 'tech' }
  | { id: 'skill'; known: string[]; unknown: string[] }
  | { id: 'projects' }
  | { id: 'project'; slug: string; mode: ProjectMode }
  | { id: 'teamwork' }
  | { id: 'contact' }
  | { id: 'cv' }
  | { id: 'languages' }
  | { id: 'qualities' }
  | { id: 'location' }
  | { id: 'ai' }
  | { id: 'nodata'; topic: NoDataTopic }
  | { id: 'unmatched' };

export type IntentId = Intent['id'];

export interface Answer {
  paragraphs: string[];
  bullets?: string[];
  /** Notas que van después de la lista. */
  footnotes?: string[];
  sources: Source[];
}
