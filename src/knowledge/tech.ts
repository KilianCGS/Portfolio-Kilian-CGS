import { en } from '../content/en';
import { es } from '../content/es';
import { escapeRegExp } from './text';

/** Tecnología con sus nombres en cada idioma y sus formas habituales de escribirla (ya normalizadas). */
export interface Tech {
  id: string;
  names: { es: string; en: string };
  aliases: string[];
  /** Falso para tecnologías que NO constan en el perfil: solo sirven para reconocer la pregunta y decir que no constan. */
  documented: boolean;
  /** Dónde consta (solo las documentadas que no salen de las herramientas o del stack de un proyecto). */
  extraProjects?: string[];
}

const aliasesOf: Record<string, string[]> = {
  javascript: ['js'],
  typescript: ['ts'],
  'node.js': ['node', 'nodejs', 'node js'],
  'next.js': ['nextjs', 'next js'],
  react: ['reactjs', 'react js'],
  'tailwind css': ['tailwind', 'tailwindcss'],
  html: ['html5'],
  css: ['css3'],
  'apis rest': ['api rest', 'apis rest', 'rest api', 'rest apis', 'restful'],
  'rest apis': ['api rest', 'apis rest', 'rest api', 'rest apis', 'restful'],
  'agentes de ia': ['agentes ia', 'agentes de ia', 'ai agents', 'agentes de inteligencia artificial'],
  'ai agents': ['agentes de ia', 'ai agents'],
  'desarrollo asistido por ia': ['desarrollo asistido por ia', 'desarrollo asistido por inteligencia artificial', 'ai assisted development', 'ai-assisted development'],
  'ai-assisted development': ['desarrollo asistido por ia', 'ai assisted development', 'ai-assisted development'],
  'react router': ['reactrouter'],
  mcp: ['model context protocol'],
  github: ['git hub'],
  jwt: ['json web token', 'json web tokens'],
};

const norm = (value: string) => value.toLowerCase();

function documentedTechs(): Tech[] {
  const result = new Map<string, Tech>();
  const add = (nameEs: string, nameEn: string) => {
    const id = norm(nameEn);
    if (result.has(id)) return;
    const aliases = new Set<string>([norm(nameEs), norm(nameEn), ...(aliasesOf[norm(nameEs)] ?? []), ...(aliasesOf[norm(nameEn)] ?? [])]);
    result.set(id, { id, names: { es: nameEs, en: nameEn }, aliases: [...aliases], documented: true });
  };
  // Herramientas: las listas de los dos idiomas van en el mismo orden.
  es.timeline.tools.forEach((group, groupIndex) => {
    group.items.forEach((item, itemIndex) => add(item, en.timeline.tools[groupIndex].items[itemIndex]));
  });
  // Tecnologías de los proyectos (se escriben igual en ambos idiomas).
  es.projects.forEach((project) => project.stack.forEach((item) => add(item, item)));
  // Constan en la ficha de Magic Coding Adventure (parte técnica).
  for (const name of ['Mistral', 'Hugging Face']) {
    add(name, name);
    result.get(norm(name))!.extraProjects = ['magic-coding-adventure'];
  }
  add('TheMealDB', 'TheMealDB');
  result.get('themealdb')!.extraProjects = ['main-course'];
  return [...result.values()];
}

/** Tecnologías que no constan en el perfil de Kilian; sirven solo para no afirmarlas por error. */
const undocumented = [
  'Java', 'C#', 'C++', 'PHP', 'Ruby', 'Ruby on Rails', 'Golang', 'Rust', 'Swift', 'Kotlin', 'Scala', 'Angular', 'Vue', 'Svelte', 'jQuery',
  'React Native', 'Flutter', 'Bootstrap', 'Sass', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'Terraform', 'Jenkins', 'MongoDB',
  'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'Firebase', 'Django', 'FastAPI', 'Spring Boot', 'Laravel', '.NET', 'Unity', 'Unreal Engine', 'Godot',
  'Phaser', 'Three.js', 'Figma', 'Photoshop', 'Webpack', 'Jest', 'Cypress', 'Selenium', 'Linux', 'C', 'R', 'Perl', 'Dart', 'Elixir', 'NestJS',
  'Redux', 'Nuxt', 'Gatsby', 'Oracle', 'Kafka', 'RabbitMQ', 'TensorFlow', 'PyTorch', 'Pandas', 'OpenAI', 'LangChain',
].map<Tech>((name) => ({
  id: norm(name),
  names: { es: name, en: name },
  aliases: [norm(name), ...(name === 'Golang' ? ['go lang'] : []), ...(name === 'Ruby on Rails' ? ['rails'] : []), ...(name === 'Vue' ? ['vuejs', 'vue.js'] : []), ...(name === 'Unreal Engine' ? ['unreal'] : []), ...(name === 'AWS' ? ['amazon web services'] : []), ...(name === 'Google Cloud' ? ['gcp'] : []), ...(name === 'PostgreSQL' ? ['postgres'] : []), ...(name === 'Linux' ? [] : [])],
  documented: false,
}));

// Letras sueltas como «c» o «r» solo se reconocen con la palabra «lenguaje»: así no se confunden con texto normal.
const singleLetters = new Set(['c', 'r']);

export const techs: Tech[] = [...documentedTechs(), ...undocumented.filter((tech) => !singleLetters.has(tech.id))];

interface Pattern {
  tech: Tech;
  regex: RegExp;
  length: number;
}

const patterns: Pattern[] = techs
  .flatMap((tech) => tech.aliases.map((alias) => ({ tech, alias })))
  .map(({ tech, alias }) => ({ tech, length: alias.length, regex: new RegExp(`(?<![a-z0-9+#.])${escapeRegExp(alias)}(?![a-z0-9+#])`, 'g') }))
  // Los nombres largos primero («react native» antes que «react»).
  .sort((a, b) => b.length - a.length);

/** Tecnologías mencionadas en un texto ya normalizado, y el texto sobrante sin ellas. */
export function findTechs(normalized: string): Tech[] {
  let rest = ` ${normalized} `;
  const found = new Map<string, Tech>();
  for (const { tech, regex } of patterns) {
    regex.lastIndex = 0;
    if (regex.test(rest)) {
      found.set(tech.id, tech);
      regex.lastIndex = 0;
      rest = rest.replace(regex, ' ');
    }
  }
  return [...found.values()];
}
