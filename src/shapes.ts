// Generado por scripts/glow.py. No editar a mano.
export const shapes = {
  window: { box: [139, 42, 406, 428], glow: [127, 30, 432, 453] },
  board: { box: [1162, 115, 418, 279], glow: [1150, 103, 444, 303] },
  computer: { box: [747, 286, 385, 194], glow: [735, 274, 411, 219] },
  notebook: { box: [1168, 502, 114, 54], glow: [1156, 490, 138, 78] },
  drawer: { box: [1340, 525, 277, 264], glow: [1328, 513, 303, 288] },
  figure: { box: [955, 81, 85, 109], glow: [943, 69, 111, 135] },
  lamp: { box: [582, 258, 156, 207], glow: [570, 246, 180, 231] },
  mug: { box: [1105, 452, 74, 71], glow: [1093, 440, 99, 96] },
} satisfies Record<string, { box: Rect; glow: Rect }>;

type Rect = [number, number, number, number];
