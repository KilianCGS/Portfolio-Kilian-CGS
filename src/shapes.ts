// Generado por scripts/glow.py. No editar a mano.
export const shapes = {
  board: { box: [1160, 110, 425, 287], glow: [1142, 95, 458, 319] },
  monitorLeft: { box: [746, 282, 209, 148], glow: [728, 264, 238, 180] },
  monitorRight: { box: [938, 302, 196, 147], glow: [925, 286, 229, 178] },
  notebook: { box: [1167, 502, 117, 58], glow: [1148, 482, 154, 94] },
  drawer: { box: [1332, 462, 291, 333], glow: [1320, 450, 317, 359] },
  figure: { box: [954, 80, 88, 115], glow: [935, 61, 125, 149] },
  lamp: { box: [581, 256, 149, 213], glow: [562, 238, 196, 247] },
  headphones: { box: [1233, 408, 80, 70], glow: [1216, 388, 108, 110] },
  mug: { box: [1104, 450, 78, 78], glow: [1085, 432, 114, 111] },
} satisfies Record<string, { box: Rect; glow: Rect }>;

type Rect = [number, number, number, number];
