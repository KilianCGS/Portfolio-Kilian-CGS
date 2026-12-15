/** Rectángulos en píxeles de public/images/portfolio-room.png: [x, y, ancho, alto]. */
export type Rect = [number, number, number, number];

export const image = { src: '/images/portfolio-room.png', width: 1672, height: 941 };

export type ObjectId = 'window' | 'board' | 'computer' | 'notebook' | 'drawer' | 'lamp' | 'mug' | 'figure';

/** area: zona pulsable sobre la habitación. crop: recorte que se muestra en móvil. */
export const objects: Record<ObjectId, { area: Rect; crop: Rect }> = {
  computer: { area: [726, 395, 372, 140], crop: [672, 360, 480, 240] },
  window: { area: [40, 112, 398, 462], crop: [30, 150, 420, 315] },
  board: { area: [1137, 174, 440, 233], crop: [1137, 135, 440, 330] },
  notebook: { area: [1150, 542, 108, 46], crop: [1108, 494, 192, 144] },
  drawer: { area: [1348, 578, 292, 172], crop: [1316, 520, 352, 264] },
  lamp: { area: [598, 374, 130, 100], crop: [582, 372, 180, 180] },
  figure: { area: [978, 188, 72, 95], crop: [956, 180, 114, 114] },
  mug: { area: [1094, 505, 56, 66], crop: [1070, 478, 112, 112] },
};
