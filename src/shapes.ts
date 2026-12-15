// Generado por scripts/glow.py. No editar a mano.
export const shapes = {
  window: { box: [20, 112, 422, 468], glow: [8, 100, 447, 492] },
  board: { box: [1136, 173, 443, 233], glow: [1124, 161, 468, 258] },
  computer: { box: [729, 397, 368, 112], glow: [717, 385, 393, 138] },
  notebook: { box: [1152, 546, 101, 39], glow: [1140, 534, 126, 63] },
  drawer: { box: [1346, 547, 290, 247], glow: [1334, 535, 315, 273] },
  figure: { box: [981, 193, 65, 87], glow: [969, 181, 90, 111] },
  lamp: { box: [600, 375, 126, 177], glow: [588, 363, 150, 201] },
  mug: { box: [1089, 512, 69, 58], glow: [1077, 500, 93, 84] },
} satisfies Record<string, { box: Rect; glow: Rect }>;

type Rect = [number, number, number, number];
