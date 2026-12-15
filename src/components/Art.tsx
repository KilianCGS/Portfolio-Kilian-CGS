// Arte provisional: rectángulos SVG sin suavizado, fáciles de sustituir por sprites.
type Rect = [x: number, y: number, w: number, h: number, fill: string];

function Pixels({ box, rects, className }: { box: string; rects: Rect[]; className?: string }) {
  return (
    <svg className={className} viewBox={box} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rects.map(([x, y, width, height, fill], i) => (
        <rect key={i} x={x} y={y} width={width} height={height} fill={fill} />
      ))}
    </svg>
  );
}

const wood = '#8a5638';
const woodDark = '#5b3527';
const plum = '#4a2d52';
const amber = '#f2b45a';
const cream = '#f6e3c1';
const night = '#1d2b59';
const blue = '#34508f';
const ink = '#1b1220';

export type SpriteName = 'window' | 'board' | 'computer' | 'notebook' | 'drawer' | 'lamp' | 'mug' | 'figure';

const art: Record<SpriteName, { box: string; rects: Rect[] }> = {
  window: {
    box: '0 0 22 20',
    rects: [
      [0, 0, 22, 20, woodDark], [1, 1, 20, 17, night], [1, 11, 20, 7, blue],
      [15, 3, 3, 3, cream], [17, 3, 1, 1, night], [4, 3, 1, 1, cream], [9, 6, 1, 1, cream],
      [2, 12, 4, 6, ink], [7, 14, 5, 4, ink], [13, 11, 3, 7, ink], [17, 13, 3, 5, ink],
      [3, 13, 1, 1, amber], [9, 15, 1, 1, amber], [14, 13, 1, 1, amber], [18, 15, 1, 1, amber],
      [10, 1, 1, 17, woodDark], [1, 9, 20, 1, woodDark], [0, 18, 22, 2, wood],
    ],
  },
  board: {
    box: '0 0 26 16',
    rects: [
      [0, 0, 26, 16, woodDark], [1, 1, 24, 14, '#b9814f'],
      [3, 3, 6, 5, cream], [11, 2, 5, 6, '#e8a0a0'], [18, 4, 6, 4, '#a9c8e8'],
      [5, 10, 7, 4, '#a9c8e8'], [15, 9, 6, 5, cream],
      [5, 3, 1, 1, plum], [13, 2, 1, 1, plum], [20, 4, 1, 1, plum], [8, 10, 1, 1, plum], [17, 9, 1, 1, plum],
      [4, 5, 4, 1, woodDark], [16, 11, 4, 1, woodDark], [16, 13, 3, 1, woodDark],
    ],
  },
  computer: {
    box: '0 0 24 18',
    rects: [
      [2, 0, 20, 13, '#c9b9a6'], [3, 1, 18, 10, ink], [10, 13, 4, 2, '#a8978a'], [7, 15, 10, 1, '#c9b9a6'],
      [2, 16, 20, 2, '#a8978a'], [4, 16, 16, 1, plum], [19, 12, 1, 1, '#7ee081'],
      [5, 3, 4, 3, amber], [10, 3, 4, 3, '#7ee081'], [15, 3, 4, 3, '#e8a0a0'], [5, 8, 11, 1, blue],
    ],
  },
  notebook: {
    box: '0 0 14 8',
    rects: [
      [1, 1, 12, 7, plum], [2, 0, 11, 6, '#7a4b86'], [3, 1, 9, 4, cream],
      [7, 1, 1, 4, '#c9a97e'], [4, 2, 2, 1, woodDark], [9, 2, 2, 1, woodDark], [4, 4, 2, 1, woodDark],
    ],
  },
  drawer: {
    box: '0 0 18 8',
    rects: [[0, 0, 18, 8, ink], [1, 1, 16, 6, wood], [7, 3, 4, 2, amber], [2, 2, 3, 1, '#a66a45']],
  },
  lamp: {
    box: '0 0 10 14',
    rects: [[2, 1, 6, 2, amber], [1, 3, 8, 3, amber], [3, 6, 4, 1, cream], [4, 7, 2, 6, woodDark], [2, 13, 6, 1, woodDark]],
  },
  mug: {
    box: '0 0 8 8',
    rects: [[1, 3, 5, 5, '#d9735b'], [6, 4, 2, 1, '#d9735b'], [7, 5, 1, 1, '#d9735b'], [6, 6, 2, 1, '#d9735b'], [2, 3, 3, 1, ink]],
  },
  figure: {
    box: '0 0 8 12',
    rects: [
      [2, 0, 4, 2, ink], [1, 2, 6, 1, ink], [2, 3, 4, 3, cream], [3, 4, 1, 1, ink], [4, 5, 3, 1, '#c9a97e'],
      [1, 6, 6, 5, '#2e2038'], [3, 6, 2, 1, amber], [2, 11, 1, 1, ink], [5, 11, 1, 1, ink],
    ],
  },
};

export function Sprite({ name }: { name: SpriteName }) {
  return <Pixels className="sprite" {...art[name]} />;
}

const desktopRoom: Rect[] = [
  [0, 0, 160, 90, plum], [0, 72, 160, 18, woodDark], [0, 72, 160, 1, ink],
  [0, 80, 160, 1, wood], [20, 86, 120, 4, '#6d3b58'],
  [124, 31, 24, 2, wood], [126, 33, 1, 3, woodDark], [145, 33, 1, 3, woodDark],
  [28, 61, 120, 5, wood], [28, 66, 120, 1, woodDark], [32, 66, 4, 20, woodDark],
  [108, 66, 36, 17, woodDark], [70, 68, 20, 3, ink], [72, 71, 16, 10, '#2e2038'], [79, 81, 2, 6, ink], [73, 86, 14, 1, ink],
];

const mobileRoom: Rect[] = [
  [0, 0, 90, 160, plum], [0, 132, 90, 28, woodDark], [0, 132, 90, 1, ink], [8, 146, 74, 10, '#6d3b58'],
  [58, 61, 28, 2, wood],
  [2, 92, 86, 6, wood], [2, 98, 86, 1, woodDark], [6, 98, 4, 38, woodDark], [44, 98, 42, 38, woodDark],
];

export function RoomBackground() {
  return (
    <>
      <Pixels className="backdrop backdrop-wide" box="0 0 160 90" rects={desktopRoom} />
      <Pixels className="backdrop backdrop-tall" box="0 0 90 160" rects={mobileRoom} />
    </>
  );
}
