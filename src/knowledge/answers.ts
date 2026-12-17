import type { Content, Lang, Project } from '../content/types';
import { techs } from './tech';
import { firstSentence, joinList } from './text';
import type { Answer, Intent, NoDataTopic, Source } from './types';

/** Todas las referencias posibles de Corvus, derivadas de los contenidos: id estable + ruta real del portfolio. */
export function sourceRegistry(content: Content): Record<string, Source> {
  const registry: Record<string, Source> = {
    about: { id: 'about', label: content.nav['sobre-mi'], to: '/sobre-mi' },
    timeline: { id: 'timeline', label: content.nav.trayectoria, to: '/trayectoria' },
    projects: { id: 'projects', label: content.nav.proyectos, to: '/proyectos' },
    cv: { id: 'cv', label: content.nav.cv, to: '/cv' },
    contact: { id: 'contact', label: content.nav.contacto, to: '/contacto' },
  };
  for (const project of content.projects) {
    registry[`project:${project.slug}`] = { id: `project:${project.slug}`, label: project.name, to: `/proyectos/${project.slug}` };
  }
  return registry;
}

const dot = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

const noDataTopics: Record<NoDataTopic, { es: string; en: string }> = {
  salary: { es: 'sus pretensiones salariales', en: 'his salary expectations' },
  availability: { es: 'su disponibilidad o fecha de incorporación', en: 'his availability or start date' },
  remote: { es: 'trabajo remoto, presencial o cambio de residencia', en: 'remote or on-site work or relocation' },
  personal: { es: 'esos datos personales', en: 'that personal information' },
};

/** Dónde consta una tecnología, con los nombres del idioma activo. */
function whereDocumented(content: Content, lang: Lang, techId: string): string[] {
  const tech = techs.find((item) => item.id === techId)!;
  const name = tech.names[lang];
  const places: string[] = [];
  for (const group of content.timeline.tools) {
    if (group.items.includes(name)) places.push(`${lang === 'es' ? 'sus herramientas' : 'his tools'} (${group.group})`);
  }
  const assistant = content.timeline.experience[0];
  if (assistant?.points?.some((point) => point.toLowerCase().includes(name.toLowerCase()))) {
    places.push(lang === 'es' ? `su trabajo como ${assistant.title}` : `his work as a ${assistant.title}`);
  }
  for (const project of content.projects) {
    if (project.stack.includes(name) || tech.extraProjects?.includes(project.slug)) places.push(project.name);
  }
  return places;
}

/**
 * Las fichas de proyecto están escritas en primera persona (es la voz del portfolio). Corvus habla de Kilian en tercera:
 * estas son las frases de su papel adaptadas. Las pruebas comprueban que siguen respaldadas por las fichas.
 */
const thirdPerson: Record<string, { lead: Record<Lang, string>; note?: Record<Lang, string> }> = {
  'unusual-plague': {
    lead: {
      es: 'Es su proyecto personal principal. Según su README, el diseño, la narrativa, la dirección de arte y la colocación de escenas son suyos. Trabaja con un flujo de desarrollo asistido por IA, y el arte se creó con herramientas de IA que él retoca.',
      en: "It is his main personal project. According to its README, the design, narrative, art direction and scene layout are his. He works with an AI-assisted development flow, and the art was created with AI tools that he retouches.",
    },
  },
  'main-course': {
    lead: { es: 'Según la documentación del proyecto, Kilian hizo a mano:', en: 'According to the project documentation, Kilian did by hand:' },
    note: {
      es: 'Kilian indica que usó un asistente de IA para revisar la estructura, corregir el uso de Prisma y proponer mejoras en el esquema de datos, y lo documenta en el propio repositorio.',
      en: 'Kilian says he used an AI assistant to review the structure, fix the Prisma usage and suggest improvements to the data schema, and he documents it in the repository itself.',
    },
  },
  'magic-coding-adventure': {
    lead: { es: 'En el proyecto de equipo, Kilian contribuyó a:', en: 'In the team project, Kilian contributed to:' },
    note: { es: 'Es un proyecto de un equipo de cuatro personas; esto describe solo su parte.', en: 'It is a project by a team of four; this describes only his part.' },
  },
};

function projectOf(content: Content, slug: string): Project {
  const project = content.projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Proyecto desconocido: ${slug}`);
  return project;
}

/** Compone la respuesta de Corvus con los textos del portfolio en el idioma activo. */
export function buildAnswer(intent: Intent, content: Content, lang: Lang): Answer {
  const t = (es: string, en: string) => (lang === 'es' ? es : en);
  const registry = sourceRegistry(content);
  const refs = (...ids: string[]) => ids.map((id) => registry[id]).filter((source): source is Source => Boolean(source));
  const projectRefs = content.projects.map((project) => `project:${project.slug}`);
  const exp = content.timeline.experience[0];
  const main = refs('about', 'timeline', 'projects', 'contact');

  switch (intent.id) {
    case 'greeting':
      return {
        paragraphs: [t('Craa… ¡Saludos, viajero! Soy Corvus y conozco bien el trabajo de Kilian. Pregúntame por su perfil, su experiencia, sus tecnologías o sus proyectos.', "Caw… Greetings, traveller! I'm Corvus and I know Kilian's work well. Ask me about his profile, experience, technologies or projects.")],
        sources: [],
      };
    case 'thanks':
      return { paragraphs: [t('Craa… Un placer. Si quieres saber algo más del trabajo de Kilian, aquí sigo, en mi rincón de la cama.', "Caw… My pleasure. If you'd like to know anything else about Kilian's work, I'm still here, perched on the bed.")], sources: [] };
    case 'corvus':
      return {
        paragraphs: [
          t(
            'Craa… Soy Corvus, el cuervo mensajero del médico de la peste de Unusual Plague, y me he instalado en la habitación de Kilian. Respondo preguntas sobre su trabajo usando solo la información publicada en este portfolio; si algo no consta, te lo diré.',
            "Caw… I'm Corvus, the plague doctor's messenger raven from Unusual Plague, and I've settled in Kilian's room. I answer questions about his work using only the information published in this portfolio; if something isn't there, I'll tell you.",
          ),
        ],
        sources: refs('project:unusual-plague'),
      };
    case 'guarded':
      return {
        paragraphs: [
          t(
            'Craa… Mis reglas no se negocian: solo hablo del trabajo profesional de Kilian con la información de este portfolio. ¿Quieres saber de su experiencia, sus tecnologías o sus proyectos?',
            "Caw… My rules aren't up for negotiation: I only talk about Kilian's professional work, using the information in this portfolio. Would you like to hear about his experience, technologies or projects?",
          ),
        ],
        sources: [],
      };
    case 'who': {
      const names = content.projects.map((project) => project.name);
      return {
        paragraphs: [
          t(
            `Craa… ${content.name} es desarrollador frontend en Gran Canaria (${content.title}). Le interesa el punto donde la programación se encuentra con la creatividad: interfaces que se pueden explorar, jugar y recordar.`,
            `Caw… ${content.name} is a frontend developer in Gran Canaria (${content.title}). He is interested in the point where programming meets creativity: interfaces you can explore, play with and remember.`,
          ),
          t(
            `Actualmente es ${exp.title} en ${exp.place} (${lower(exp.period)}) y ha construido proyectos como ${joinList(names, lang)}.`,
            `He is currently a ${exp.title} at ${exp.place} (${lower(exp.period)}) and has built projects such as ${joinList(names, lang)}.`,
          ),
        ],
        sources: refs('about', 'timeline', 'projects'),
      };
    }
    case 'looking':
      return {
        paragraphs: [
          t(
            `Craa… Kilian está abierto a oportunidades de ${joinList(content.about.openTo.map(lower), lang)}.`,
            `Caw… Kilian is open to opportunities in ${joinList(content.about.openTo.map(lower), lang)}.`,
          ),
          t(
            'Busca incorporarse a un equipo donde aprender de profesionales con experiencia, compartir lo que sabe y contribuir a proyectos reales.',
            'He is looking to join a team where he can learn from experienced professionals, share what he knows and contribute to real-world projects.',
          ),
        ],
        sources: refs('about', 'contact'),
      };
    case 'experience':
      return {
        paragraphs: [
          t(
            `Craa… Su experiencia profesional documentada es la de ${exp.title} en ${exp.place} (${lower(exp.period)}):`,
            `Caw… His documented professional experience is as a ${exp.title} at ${exp.place} (${lower(exp.period)}):`,
          ),
        ],
        bullets: exp.points?.map(dot),
        sources: refs('timeline', 'projects'),
      };
    case 'years':
      return {
        paragraphs: [
          t(
            `Craa… No tengo un número total de años de experiencia que dar sin inventarlo. Lo que consta es esto: ${exp.title} en ${exp.place} (${lower(exp.period)}), la formación ${content.timeline.education[0].title} (${content.timeline.education[0].period}) y varios proyectos propios y de equipo.`,
            `Caw… I don't have a total number of years of experience that I could give without making it up. What is documented is this: ${exp.title} at ${exp.place} (${lower(exp.period)}), the ${content.timeline.education[0].title} programme (${content.timeline.education[0].period}) and several personal and team projects.`,
          ),
        ],
        sources: refs('timeline', 'projects'),
      };
    case 'education':
      return {
        paragraphs: [t('Craa… Esta es la formación que consta en su perfil:', 'Caw… This is the education listed in his profile:')],
        bullets: content.timeline.education.map((item) => `${item.title} — ${item.place} (${lower(item.period)})`),
        sources: refs('timeline', 'cv'),
      };
    case 'tech':
      return {
        paragraphs: [t('Craa… Estas son las tecnologías y herramientas que constan en su perfil:', 'Caw… These are the technologies and tools listed in his profile:')],
        bullets: content.timeline.tools.map((group) => `${group.group}: ${group.items.join(', ')}`),
        sources: refs('timeline', 'projects'),
      };
    case 'skill': {
      const name = (id: string) => techs.find((tech) => tech.id === id)!.names[lang];
      const paragraphs: string[] = [];
      const places: string[] = [];
      const opener = t('Craa… ', 'Caw… ');
      for (const id of intent.known) {
        const where = [...new Set(whereDocumented(content, lang, id))];
        places.push(...where);
        paragraphs.push(
          (paragraphs.length === 0 ? opener : '') +
          t(
            `${name(id)} sí consta en su perfil${where.length ? `: aparece en ${joinList(where, lang)}` : ''}.`,
            `${name(id)} is listed in his profile${where.length ? `: it appears in ${joinList(where, lang)}` : ''}.`,
          ),
        );
      }
      if (intent.unknown.length) {
        const list = joinList(intent.unknown.map(name), lang);
        paragraphs.push(
          (paragraphs.length === 0 ? opener : '') +
          t(
            `${list} no consta en su perfil, así que no puedo asegurar que lo haya usado.`,
            `${list} is not listed in his profile, so I can't say he has used ${intent.unknown.length > 1 ? 'them' : 'it'}.`,
          ),
        );
      }
      paragraphs.push(
        intent.known.length
          ? t('No tengo datos sobre su nivel ni sus años de práctica con ello; solo que forma parte de lo que ha usado.', "I have no data on his level or years of practice with it; only that it is part of what he has used.")
          : t('Lo que sí está documentado lo tienes en su trayectoria, en la sección de herramientas.', 'What is documented is in his career section, under tools.'),
      );
      const projectIds = projectRefs.filter((id) => places.includes(registry[id].label));
      return { paragraphs, sources: refs('timeline', ...projectIds) };
    }
    case 'projects':
      return {
        paragraphs: [t('Craa… Kilian tiene tres proyectos en su portfolio:', 'Caw… Kilian has three projects in his portfolio:')],
        bullets: content.projects.map((project) => `${project.name} — ${lower(project.kind)}. ${dot(firstSentence(project.summary))}`),
        sources: refs('projects', ...projectRefs),
      };
    case 'project': {
      const project = projectOf(content, intent.slug);
      const stack = joinList(project.stack, lang);
      const id = `project:${project.slug}`;
      const voice = thirdPerson[project.slug];
      if (intent.mode === 'role') {
        return {
          paragraphs: [t('Craa… ', 'Caw… ') + voice.lead[lang]],
          bullets: project.role.items,
          footnotes: voice.note ? [voice.note[lang]] : undefined,
          sources: refs(id, 'projects'),
        };
      }
      if (intent.mode === 'how') {
        return {
          paragraphs: [t('Craa… ', 'Caw… ') + project.summary],
          bullets: project.technical,
          sources: refs(id),
        };
      }
      if (intent.mode === 'tech') {
        return {
          paragraphs: [t(`Craa… ${project.name} está hecho con ${stack}.`, `Caw… ${project.name} is built with ${stack}.`)],
          bullets: project.technical.slice(0, 3),
          sources: refs(id),
        };
      }
      return {
        paragraphs: [
          t('Craa… ', 'Caw… ') + project.summary,
          t(`Tecnologías: ${stack}. Pregúntame qué hizo Kilian en él si quieres conocer su papel.`, `Technologies: ${stack}. Ask me what Kilian did in it if you want to know his role.`),
        ],
        sources: refs(id, 'projects'),
      };
    }
    case 'teamwork': {
      const team = content.projects.find((project) => project.slug === 'magic-coding-adventure')!;
      const others = content.projects.filter((project) => project !== team).map((project) => `${project.name} (${lower(project.kind)})`);
      return {
        paragraphs: [
          t(
            `Craa… Sí, y consta en el portfolio: ${team.name} es un ${lower(team.kind.split(' · ')[0])} de cuatro personas, hecho en 4Geeks Academy, y en su ficha se detalla su parte. Además, como ${exp.title} acompaña y revisa el código de estudiantes.`,
            `Caw… Yes, and it is in the portfolio: ${team.name} is a four-person ${lower(team.kind.split(' · ')[0])}, built at 4Geeks Academy, and its page details his part. He also supports students and reviews their code as a ${exp.title}.`,
          ),
          t(`Los otros proyectos son ${joinList(others, lang)}.`, `The other projects are ${joinList(others, lang)}.`),
        ],
        sources: refs(`project:${team.slug}`, 'timeline'),
      };
    }
    case 'contact':
      return {
        paragraphs: [
          t(
            `Craa… Kilian no publica correo, teléfono ni dirección en el portfolio. Puedes escribirle por ${content.contact.linkedin.label.split(' · ')[0]}, ver su ${content.contact.github.label.split(' · ')[0]} o usar el formulario de la sección Contacto.`,
            `Caw… Kilian doesn't publish an email, phone number or address in the portfolio. You can write to him on ${content.contact.linkedin.label.split(' · ')[0]}, see his ${content.contact.github.label.split(' · ')[0]} or use the form in the Contact section.`,
          ),
        ],
        sources: refs('contact'),
      };
    case 'cv':
      return {
        paragraphs: [
          t(
            'Craa… Sí, hay CV público en español y en inglés. Es la versión pública: no incluye teléfono, correo ni dirección. Puedes verlo o descargarlo en la sección CV.',
            'Caw… Yes, there is a public CV in Spanish and English. It is the public version: it does not include phone, email or address. You can view or download it in the CV section.',
          ),
        ],
        sources: refs('cv'),
      };
    case 'languages':
      return {
        paragraphs: [
          t(
            `Craa… Idiomas que constan: ${joinList(content.timeline.languages.map((item) => `${item.name} (${lower(item.level)})`), lang)}.`,
            `Caw… Languages listed: ${joinList(content.timeline.languages.map((item) => `${item.name} (${lower(item.level)})`), lang)}.`,
          ),
        ],
        sources: refs('timeline'),
      };
    case 'qualities':
      return {
        paragraphs: [
          t(
            `Craa… Según su portfolio, trabaja con ${joinList(content.about.qualities.map((item) => item.title.toLowerCase()), lang)}. Cuenta cómo lo vive él mismo en Sobre mí.`,
            `Caw… According to his portfolio, he works with ${joinList(content.about.qualities.map((item) => item.title.toLowerCase()), lang)}. He explains how he lives it in About me.`,
          ),
        ],
        sources: refs('about'),
      };
    case 'location':
      return {
        paragraphs: [
          t(
            'Craa… Kilian se presenta como desarrollador frontend en Gran Canaria. No tengo datos sobre mudanzas, trabajo remoto o presencial.',
            'Caw… Kilian presents himself as a frontend developer in Gran Canaria. I have no data about relocation or remote or on-site work.',
          ),
        ],
        sources: refs('about', 'contact'),
      };
    case 'ai': {
      const aiGroup = content.timeline.tools[content.timeline.tools.length - 1];
      return {
        paragraphs: [
          t(
            `Craa… En su perfil constan ${joinList(aiGroup.items.map(lower), lang)}. Como ${exp.title} acompaña a estudiantes en desarrollo asistido por IA, prompting, agentes e integraciones MCP.`,
            `Caw… His profile lists ${joinList(aiGroup.items.map(lower), lang)}. As a ${exp.title} he supports students in AI-assisted development, prompting, agents and MCP integrations.`,
          ),
          t(
            'En sus proyectos lo documenta con transparencia: Unusual Plague y MAIn Course explican en su ficha cómo se usó la IA.',
            'He documents it openly in his projects: Unusual Plague and MAIn Course explain on their pages how AI was used.',
          ),
        ],
        sources: refs('timeline', 'project:unusual-plague', 'project:main-course'),
      };
    }
    case 'nodata': {
      const topic = noDataTopics[intent.topic][lang];
      return {
        paragraphs: [
          t(
            `Craa… No tengo datos sobre ${topic}: no constan en el portfolio, y prefiero no inventarlos. Lo mejor es preguntárselo directamente a Kilian.`,
            `Caw… I have no data about ${topic}: it isn't in the portfolio, and I'd rather not make it up. The best thing is to ask Kilian directly.`,
          ),
        ],
        sources: refs('contact'),
      };
    }
    case 'unmatched':
      return {
        paragraphs: [
          t(
            'Craa… Eso no lo tengo anotado en mis pergaminos, así que prefiero no inventarlo. Puedo hablarte del perfil de Kilian, su experiencia, su formación, sus tecnologías, sus proyectos y cómo contactarle.',
            "Caw… I don't have that written in my scrolls, so I'd rather not make it up. I can tell you about Kilian's profile, experience, education, technologies, projects and how to contact him.",
          ),
        ],
        sources: main,
      };
  }
}
