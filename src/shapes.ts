// Generado por scripts/glow.py. No editar a mano.
export const shapes = {
  window: { box: [134, 37, 412, 436], glow: [119, 22, 446, 468] },
  board: { box: [1160, 110, 425, 287], glow: [1142, 95, 458, 319] },
  computer: { box: [746, 282, 388, 201], glow: [727, 266, 425, 234] },
  notebook: { box: [1167, 502, 117, 58], glow: [1148, 482, 154, 94] },
  drawer: { box: [1332, 462, 291, 333], glow: [1320, 450, 317, 359] },
  figure: { box: [954, 80, 88, 115], glow: [935, 61, 125, 149] },
  lamp: { box: [581, 256, 149, 213], glow: [562, 238, 196, 247] },
  mug: { box: [1104, 450, 78, 78], glow: [1085, 432, 114, 111] },
} satisfies Record<string, { box: Rect; glow: Rect }>;

type Rect = [number, number, number, number];
