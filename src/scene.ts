import { shapes } from './shapes';

/** Rectángulos en píxeles de public/images/portfolio-room.png: [x, y, ancho, alto]. */
export type Rect = [number, number, number, number];

export const image = { src: '/images/portfolio-room.png', width: 1672, height: 941 };

export type ObjectId = keyof typeof shapes;

/** Pantalla del monitor derecho, donde se muestra la captura de Unusual Plague. */
export const screen = { src: '/images/screens/unusual-plague.jpg', area: [923, 405, 167, 96] as Rect };

/** area: zona pulsable. glow: silueta luminosa. crop: recorte que se muestra en móvil. */
const crops: Record<ObjectId, Rect> = {
  computer: [672, 360, 480, 240],
  window: [30, 150, 420, 315],
  board: [1137, 135, 440, 330],
  notebook: [1108, 494, 192, 144],
  drawer: [1316, 520, 352, 264],
  lamp: [582, 372, 180, 180],
  figure: [956, 180, 114, 114],
  mug: [1070, 478, 112, 112],
};

export const objects = Object.fromEntries(
  (Object.keys(shapes) as ObjectId[]).map((id) => [id, { area: shapes[id].box as Rect, glow: shapes[id].glow as Rect, crop: crops[id] }]),
) as Record<ObjectId, { area: Rect; glow: Rect; crop: Rect }>;

/** Animaciones por fotogramas generadas con scripts/sprites.py. */
export const sprites: { id: 'lamp' | 'moon' | 'steam'; area: Rect; frames: number; seconds: number }[] = [
  { id: 'lamp', area: [624, 396, 141, 111], frames: 6, seconds: 2.4 },
  { id: 'moon', area: [150, 198, 84, 120], frames: 6, seconds: 4.8 },
  { id: 'steam', area: [1095, 447, 54, 63], frames: 10, seconds: 2.5 },
];
