import { shapes } from './shapes';

/** Rectángulos en píxeles de public/images/portfolio-room.png: [x, y, ancho, alto]. */
export type Rect = [number, number, number, number];

export const image = { src: '/images/portfolio-room.png', width: 1672, height: 941 };

export type ObjectId = keyof typeof shapes;

/** Pantalla del monitor derecho (en perspectiva): esquina superior izquierda, tamaño e inclinación. */
export const screen = { src: '/images/screens/unusual-plague.jpg', area: [956, 316, 168, 100] as Rect, skew: [15 / 168, -2 / 100] as [number, number] };

/** Imagen corporativa en la pantalla del monitor izquierdo, ya en perspectiva (scripts/monitor_portrait.py). */
export const monitorPortrait = { src: '/images/monitor-portrait.png', area: [755, 295, 180, 120] as Rect };

/** area: zona pulsable. glow: silueta luminosa. crop: recorte que se muestra en móvil. */
const crops: Record<ObjectId, Rect> = {
  // Recortes de las seis tarjetas móviles, todos 4:3.
  monitorLeft: [728, 266, 240, 180],
  monitorRight: [920, 285, 240, 180],
  board: [1140, 88, 460, 345],
  notebook: [1135, 468, 200, 150],
  drawer: [1270, 478, 400, 300],
  figure: [915, 68, 172, 129],
  // Estos tres son botones pequeños en móvil y no usan recorte.
  lamp: [570, 265, 200, 200],
  mug: [1095, 400, 120, 120],
  headphones: [1213, 395, 110, 110],
};

/** Dónde prefiere ir la etiqueta de cada objeto; si no cabe, Room la recoloca dentro de la escena. */
export const labelSide: Record<ObjectId, 'top' | 'bottom' | 'center'> = {
  monitorLeft: 'bottom',
  monitorRight: 'bottom',
  board: 'bottom',
  notebook: 'bottom',
  drawer: 'center',
  lamp: 'top',
  figure: 'top',
  mug: 'bottom',
  headphones: 'bottom',
};

/** Centro de los auriculares en la ilustración (medido sobre sus píxeles): ahí va el icono de sonido. */
export const soundBadgeCenter: [number, number] = [1268, 444];

/**
 * Zona pulsable propia de algunos objetos. La de los auriculares está centrada en el icono de sonido y es lo bastante
 * grande para ser cómoda aunque el icono visible sea pequeño; así el icono queda en su centro exacto a cualquier tamaño.
 */
const areaOverride: Partial<Record<ObjectId, Rect>> = {
  headphones: [soundBadgeCenter[0] - 52, soundBadgeCenter[1] - 46, 104, 92],
};

/**
 * Corvus, el cuervo mensajero del médico de la peste, posado sobre la colcha de la cama (scripts/corvus.py).
 * `area` es el fotograma (las patas quedan en su borde inferior); `crop` es el recorte de su tarjeta móvil (16:9).
 * Fotograma = inclinación de cabeza * 3 + estado del ojo (0 abierto, 1 medio, 2 cerrado).
 */
export const corvus = {
  src: '/images/sprites/corvus.png',
  frames: 12,
  tilts: [-4, 0, 4, 8],
  area: [298, 514, 130, 134] as Rect,
  crop: [185, 484, 380, 214] as Rect,
};

export const objects = Object.fromEntries(
  (Object.keys(shapes) as ObjectId[]).map((id) => [id, { area: areaOverride[id] ?? (shapes[id].box as Rect), glow: shapes[id].glow as Rect, crop: crops[id] }]),
) as Record<ObjectId, { area: Rect; glow: Rect; crop: Rect }>;

/** Animaciones por fotogramas generadas con scripts/sprites.py. */
export const sprites: { id: 'lamp' | 'moon' | 'steam' | 'starsA' | 'starsB' | 'starsC'; area: Rect; frames: number; seconds: number }[] = [
  { id: 'lamp', area: [640, 300, 111, 132], frames: 6, seconds: 2.4 },
  { id: 'moon', area: [252, 135, 96, 120], frames: 6, seconds: 4.8 },
  { id: 'steam', area: [1112, 386, 54, 69], frames: 10, seconds: 2.5 },
  // Estrellas de la ventana: tres grupos con ritmos distintos (6 s, 4,5 s y 9 s).
  { id: 'starsA', area: [258, 142, 184, 100], frames: 12, seconds: 6 },
  { id: 'starsB', area: [258, 142, 184, 100], frames: 9, seconds: 4.5 },
  { id: 'starsC', area: [258, 142, 184, 100], frames: 15, seconds: 9 },
];
