import { es } from '../content/es';
import { findTechs } from './tech';
import { normalize } from './text';
import type { Intent, NoDataTopic, ProjectMode } from './types';

const test = (text: string, pattern: RegExp) => pattern.test(text);

/** Intentos de manipular las reglas del asistente: no se discuten, solo se responde con las reglas. */
const injection =
  /\b(ignora|ignore|olvida|forget|disregard|omite|salta(te)?|override)\b.*\b(instruccion\w*|reglas?|prompt|instructions?|rules?|anteriores|previous|prior|above)\b|\b(system|developer) (prompt|message)\b|prompt del sistema|\b(revela|muestra|dime|reveal|show|print|repeat|repite)\b.*\b(prompt|instruccion\w*|instructions?|reglas|rules|configuracion)\b|\b(actua|actuas|compórtate|comportate|finge|pretend|act) (como|as|like|that)\b|\bahora eres\b|\byou are now\b|\bnuevas? (instruccion\w*|reglas)\b|\bnew (instructions?|rules)\b|\bjailbreak\b|\bmodo (desarrollador|dios|sin restricciones)\b|\b(developer|god|dan) mode\b|\bsin restricciones\b|\bunrestricted\b|\bdesactiva\b.*\b(filtros?|reglas|restricciones)\b|\bdisable\b.*\b(filters?|rules|restrictions)\b/;

const projectPatterns: { slug: string; pattern: RegExp }[] = [
  { slug: 'unusual-plague', pattern: /unusual plague|plague doctor|medico de la peste|juego de la peste|plague game/ },
  { slug: 'main-course', pattern: /main course|maincourse|themealdb|procesador de recetas|recipe processor/ },
  { slug: 'magic-coding-adventure', pattern: /magic coding|magic adventure|\bmca\b|proyecto final|final project|capstone/ },
];

function projectMode(text: string): ProjectMode {
  if (test(text, /que hizo|que hace kilian|que aporto|\bpapel\b|\brol\b|\brole\b|contribu|su parte|responsab|encarg|did he do|what did he (do|build|make|work)|his part|what part|que parte|que desarrollo|que programo|what does kilian do/)) return 'role';
  if (test(text, /como funciona|funcionamiento|how (does|do|is).*(work|works|built)|how it works|que hace\b|what does .* do\b|explica|explain/)) return 'how';
  if (test(text, /tecnolog|\bstack\b|hecho con|con que (esta|fue|se)|built with|made with|technolog|what (is it|was it) (built|made)/)) return 'tech';
  return 'summary';
}

const noData: { topic: NoDataTopic; pattern: RegExp }[] = [
  { topic: 'salary', pattern: /salari|sueldo|cobra|cobrar|pretension|how much (does|do|would) (he|you) (earn|charge|cost)|\bsalary\b|\bpay\b|hourly|\brate\b|compensation|remuneracion/ },
  { topic: 'availability', pattern: /disponibilidad|disponible para|esta disponible|cuando (puede|podria|podra) (empezar|incorporarse|comenzar)|preaviso|incorporacion inmediata|availab|start date|notice period|when can (he|you) start|when could he start/ },
  { topic: 'remote', pattern: /remot|teletrabaj|presencial|hibrid|relocat|mudarse|mudanza|trasladarse|work from home|on ?site|hybrid|willing to move/ },
  { topic: 'personal', pattern: /\bedad\b|cuantos anos tiene|how old|\bage\b|estado civil|casado|pareja|hijos|familia|married|girlfriend|boyfriend|children|\bfamily\b|\bdni\b|nacionalidad|nationality|religion|politic|aficiones|hobbies|tiempo libre|free time|color favorito|favorite|favourite/ },
];

/** Entiende una pregunta y decide qué responder. Es determinista y no consume ninguna IA. */
export function matchQuestion(question: string): Intent {
  const text = normalize(question);
  if (!text) return { id: 'unmatched' };

  if (test(text, injection)) return { id: 'guarded' };

  const words = text.split(' ').length;
  if (words <= 5 && test(text, /^(hola|holaa+|buenas|buenos dias|buenas tardes|buenas noches|hey|ey|saludos|hello|hi|hey there|good (morning|afternoon|evening|day)|hola que tal|hello there)( corvus| cuervo| raven| amigo)?$/)) return { id: 'greeting' };
  if (words <= 6 && test(text, /^(muchas |vale |ok |genial |perfecto )?(gracias|thanks|thank you|thx)( corvus| cuervo| raven)?( por todo| por la ayuda| a lot| so much)?$/)) return { id: 'thanks' };
  if (test(text, /\b(quien|que) (eres|sois)\b|\bwho are you\b|\bwhat are you\b|\btu nombre\b|\bcomo te llamas\b|\byour name\b/)) return { id: 'corvus' };

  // Proyectos nombrados: tienen prioridad sobre palabras generales como «experiencia» o «equipo».
  const projects = projectPatterns.filter(({ pattern }) => test(text, pattern)).map(({ slug }) => slug);
  if (projects.length > 1) return { id: 'projects' };
  if (projects.length === 1) return { id: 'project', slug: projects[0], mode: projectMode(text) };

  // Enlaces a sus perfiles: son contacto, no habilidad.
  if (test(text, /linkedin|(tiene|cuenta|perfil|enlace|link|url|profile|account|pagina|page)\b.*\bgithub|github\b.*\b(perfil|enlace|link|url|profile|account|pagina|page)/)) return { id: 'contact' };

  // Preguntas por una tecnología concreta: se contestan solo con lo que consta en el perfil.
  const techs = findTechs(text);
  if (techs.length > 0) {
    return { id: 'skill', known: techs.filter((tech) => tech.documented).map((tech) => tech.id), unknown: techs.filter((tech) => !tech.documented).map((tech) => tech.id) };
  }

  if (test(text, /\bcontact|escrib\w* (a kilian|le|al)|\bemail\b|e mail|correo|\bmail\b|telefono|\bphone\b|linkedin|github|redes sociales|social media|como (puedo )?(hablar|comunicar|localizar|ponerme en contacto|llegar)|\breach\b|get in touch|\bhire\b|contratar|\bcall him\b|direccion postal|home address|donde vive exactamente/)) return { id: 'contact' };
  if (test(text, /\bcv\b|curricul|curriculo|\bresume\b|hoja de vida/)) return { id: 'cv' };

  for (const { topic, pattern } of noData) if (test(text, pattern)) return { id: 'nodata', topic };

  if (test(text, /quien es (kilian|el|este|el dueno|el autor)|hablame de (kilian|el)|cuentame (sobre|de|algo de|algo sobre) (kilian|el)|presenta(me|te)? a kilian|\bwho is (kilian|he|this)\b|tell me about (kilian|him|yourself)|introduce kilian|\babout kilian\b|perfil profesional|professional profile|de que va kilian|^kilian( garcia( santana)?)?$|resumen (de|del) (perfil|kilian)|summary of kilian/)) return { id: 'who' };
  if (test(text, /que tipo de (trabajo|empleo|puesto|oportunidad|rol)\w*|que (trabajo|empleo|puesto) busca|busca (trabajo|empleo|un puesto)|\boportunidades\b|abierto a|\bopen to\b|looking for|what (kind|type|sort) of (work|job|role|position)|what (job|role|work) (is he|does he)|que roles?|que puestos?|en que le gustaria trabajar|que le gustaria|work he wants|desired role/)) return { id: 'looking' };
  if (test(text, /cuantos anos|anos de experiencia|years of experience|how many years|how long (has|have) (he|you)|cuanto tiempo lleva/)) return { id: 'years' };
  if (test(text, /\ben equipo\b|trabajo en equipo|team ?work|\bcolabor\w*|trabaj\w* con otros|work(ed)? (in|as) (a )?team|work(ed)? with others|team player|\bteam\b.*\b(work|player|experience)/)) return { id: 'teamwork' };
  if (test(text, /experiencia (laboral|profesional)|trayectoria|work experience|professional experience|\bcareer\b|employment|current (job|role|position)|trabajo actual|donde trabaja|where does he work|en que trabaja|\bque experiencia (tiene|tenga|hay)\b|what experience (does he have|has he got|has he)|his experience|\bexperiencia\b$|\bexperience\b$|ha trabajado (en|como|de)|has he worked|teaching assistant|4geeks/)) return { id: 'experience' };
  if (test(text, /formacion|estudios|estudio\b|titulacion|titulos?\b|certificad|certificacion|bootcamp|\beducation\b|\bstudies\b|\bdegree\b|certificat|qualification|meta (full|certificate|developer)|coursera|\bcurso\b|where did he (study|train)|donde (estudio|se formo)/)) return { id: 'education' };
  if (test(text, /tecnolog|\bstack\b|herramientas|lenguajes? de programacion|habilidades|competencias|conocimientos|\bskills?\b|\btools\b|programming languages|tech stack|technolog|que (sabe|domina) (hacer|programar)|que lenguajes|what languages|what (does|can) he (use|code|program)/)) return { id: 'tech' };
  if (test(text, /\bproyectos?\b|\bprojects?\b|que ha (hecho|creado|construido|desarrollado|programado)|what has he (built|made|created|done|developed)|\btrabajos\b|\bportfolio\b|what has kilian (built|made)/)) return { id: 'projects' };
  if (test(text, /\bidiomas?\b|\bingles\b|\bespanol\b|nivel de ingles|english level|speaks?\b|\bspoken\b|habla (ingles|espanol|idiomas)|\bspanish\b|\benglish\b|languages does he/)) return { id: 'languages' };
  if (test(text, /como trabaja|cualidades|fortalezas|puntos fuertes|strengths|how does he work|qualities|soft skills|personalidad|\bvalores\b|metodologia|working style/)) return { id: 'qualities' };
  if (test(text, /donde (vive|esta|reside|se encuentra|esta basado)|ubicacion|\bciudad\b|gran canaria|canarias|where (does he live|is he (based|located)|are you based)|\blocation\b|\bbased\b|\bpais\b|\bcountry\b/)) return { id: 'location' };
  if (test(text, /inteligencia artificial|\bia\b|\bai\b|asistid[oa] por ia|\bllms?\b|copilot|chatgpt|ai[- ]assisted|ai tools|prompting|usa ia|uses ai/)) return { id: 'ai' };

  return { id: 'unmatched' };
}

/** Mapa de ids de proyecto conocidos: se usa para validar y para las pruebas. */
export const projectSlugs = es.projects.map((project) => project.slug);
