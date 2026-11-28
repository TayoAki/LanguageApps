/**
 * Fustu, Yalla’s golden hamster (golden hamsters come from the fields around Aleppo).
 * Pure shape data on a 200×200 canvas, shared by <Mascot> (react-native-svg) and the
 * script that writes assets/brand/*.svg, so the app and the icons always match.
 *
 * Drawing order: an outline pass (every silhouette shape, stroked thick in the outline
 * color), then the fills, then face and props. That leaves one clean outer contour.
 */

export type Mood = 'happy' | 'cheer' | 'think' | 'sad' | 'wave' | 'sleep';

export type Shape =
  | { t: 'circle'; cx: number; cy: number; r: number; fill?: string; stroke?: string; sw?: number; op?: number }
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number; rot?: number; fill?: string; stroke?: string; sw?: number; op?: number }
  | { t: 'path'; d: string; fill?: string; stroke?: string; sw?: number; op?: number }
  | { t: 'group'; rotate: number; ox: number; oy: number; children: Shape[] };

export const COLORS = {
  fur: '#EE9F37',
  outline: '#B8661A',
  cream: '#FFF3DE',
  pink: '#F6A9B4',
  nose: '#D9576C',
  blush: '#F27D8F',
  ink: '#2B2220',
  white: '#FFFFFF',
  scarf: '#0BA5A4',
  scarfDark: '#087776',
  saffron: '#F5A524',
} as const;

const C = COLORS;
const OUTLINE = 9;

type Silhouette = Extract<Shape, { t: 'circle' } | { t: 'ellipse' }>;

/** Silhouette pieces: drawn once as the outline pass and once as fills. */
function silhouette(mood: Mood): { back: Silhouette[]; head: Silhouette[] } {
  const back: Silhouette[] = [
    { t: 'ellipse', cx: 74, cy: 186, rx: 17, ry: 9, fill: C.pink },
    { t: 'ellipse', cx: 126, cy: 186, rx: 17, ry: 9, fill: C.pink },
    { t: 'ellipse', cx: 100, cy: 150, rx: 60, ry: 42, fill: C.fur },
  ];
  if (mood === 'cheer') {
    back.push(
      { t: 'ellipse', cx: 37, cy: 113, rx: 11, ry: 30, rot: -24, fill: C.fur },
      { t: 'ellipse', cx: 163, cy: 113, rx: 11, ry: 30, rot: 24, fill: C.fur },
      { t: 'circle', cx: 24, cy: 84, r: 11, fill: C.pink },
      { t: 'circle', cx: 176, cy: 84, r: 11, fill: C.pink },
    );
  }
  if (mood === 'wave') {
    back.push(
      { t: 'ellipse', cx: 160, cy: 114, rx: 11, ry: 28, rot: 26, fill: C.fur },
      { t: 'circle', cx: 173, cy: 87, r: 11, fill: C.pink },
    );
  }
  const head: Silhouette[] = [
    { t: 'circle', cx: 56, cy: 52, r: 20, fill: C.fur },
    { t: 'circle', cx: 144, cy: 52, r: 20, fill: C.fur },
    { t: 'ellipse', cx: 100, cy: 96, rx: 64, ry: 56, fill: C.fur },
    { t: 'circle', cx: 60, cy: 118, r: 28, fill: C.cream },
    { t: 'circle', cx: 140, cy: 118, r: 28, fill: C.cream },
  ];
  return { back, head };
}

const outlined = (s: Silhouette): Silhouette => ({ ...s, fill: C.outline, stroke: C.outline, sw: OUTLINE });

/** Four-point sparkle centered on (x, y). */
const sparkle = (x: number, y: number, s: number, fill: string): Shape => ({
  t: 'path',
  d: `M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`,
  fill,
});

function eyes(mood: Mood): Shape[] {
  if (mood === 'cheer') {
    return [
      { t: 'path', d: 'M 69 95 Q 78 83 87 95', stroke: C.ink, sw: 5.5 },
      { t: 'path', d: 'M 113 95 Q 122 83 131 95', stroke: C.ink, sw: 5.5 },
    ];
  }
  if (mood === 'sleep') {
    return [
      { t: 'path', d: 'M 69 92 Q 78 100 87 92', stroke: C.ink, sw: 5 },
      { t: 'path', d: 'M 113 92 Q 122 100 131 92', stroke: C.ink, sw: 5 },
    ];
  }
  if (mood === 'think') {
    // Looking up and to the side.
    return [
      { t: 'circle', cx: 80, cy: 86, r: 8, fill: C.ink },
      { t: 'circle', cx: 124, cy: 86, r: 8, fill: C.ink },
      { t: 'circle', cx: 82.5, cy: 83, r: 2.8, fill: C.white },
      { t: 'circle', cx: 126.5, cy: 83, r: 2.8, fill: C.white },
      { t: 'path', d: 'M 68 72 Q 78 66 88 70', stroke: C.ink, sw: 3.5 },
      { t: 'path', d: 'M 113 68 Q 123 63 133 68', stroke: C.ink, sw: 3.5 },
    ];
  }
  const y = mood === 'sad' ? 94 : 91;
  const r = mood === 'sad' ? 7.5 : 9;
  const out: Shape[] = [
    { t: 'circle', cx: 78, cy: y, r, fill: C.ink },
    { t: 'circle', cx: 122, cy: y, r, fill: C.ink },
    { t: 'circle', cx: 81, cy: y - 3.2, r: 3, fill: C.white },
    { t: 'circle', cx: 125, cy: y - 3.2, r: 3, fill: C.white },
  ];
  if (mood === 'sad') {
    out.push(
      { t: 'path', d: 'M 65 81 L 86 75', stroke: C.ink, sw: 3.5 },
      { t: 'path', d: 'M 114 75 L 135 81', stroke: C.ink, sw: 3.5 },
    );
  }
  return out;
}

function mouth(mood: Mood): Shape[] {
  switch (mood) {
    case 'cheer':
      return [
        { t: 'path', d: 'M 86 113 Q 100 137 114 113 Z', fill: C.ink, stroke: C.ink, sw: 2.5 },
        { t: 'ellipse', cx: 100, cy: 121, rx: 6, ry: 3.2, fill: C.nose },
      ];
    case 'wave':
      return [{ t: 'path', d: 'M 90 114 Q 100 128 110 114 Z', fill: C.ink, stroke: C.ink, sw: 2.5 }];
    case 'sad':
      return [{ t: 'path', d: 'M 91 122 Q 100 115 109 122', stroke: C.ink, sw: 3.4 }];
    case 'think':
      return [{ t: 'path', d: 'M 93 118 Q 101 121 109 115', stroke: C.ink, sw: 3.4 }];
    case 'sleep':
      return [{ t: 'ellipse', cx: 100, cy: 118, rx: 3.6, ry: 3.2, fill: C.ink }];
    default:
      return [{ t: 'path', d: 'M 89 115 Q 94.5 122 100 115 Q 105.5 122 111 115', stroke: C.ink, sw: 3.4 }];
  }
}

function face(mood: Mood): Shape[] {
  return [
    { t: 'circle', cx: 56, cy: 52, r: 11, fill: C.pink },
    { t: 'circle', cx: 144, cy: 52, r: 11, fill: C.pink },
    { t: 'ellipse', cx: 100, cy: 116, rx: 28, ry: 21, fill: C.cream },
    { t: 'ellipse', cx: 55, cy: 120, rx: 10, ry: 6, fill: C.blush, op: 0.55 },
    { t: 'ellipse', cx: 145, cy: 120, rx: 10, ry: 6, fill: C.blush, op: 0.55 },
    ...eyes(mood),
    { t: 'ellipse', cx: 100, cy: 106, rx: 7.5, ry: 5.5, fill: C.nose },
    ...mouth(mood),
  ];
}

/** Turquoise neckerchief, peeking out under the chin. */
const scarf: Shape = {
  t: 'path',
  d: 'M 68 138 Q 100 152 132 138 L 110 170 Q 100 180 90 170 Z',
  fill: C.scarf,
  stroke: C.scarfDark,
  sw: 3,
};

function paws(mood: Mood): Shape[] {
  const paw = (cx: number, cy: number): Shape => ({ t: 'ellipse', cx, cy, rx: 10, ry: 8, fill: C.pink, stroke: C.outline, sw: 2.5 });
  switch (mood) {
    case 'cheer':
      return [];
    case 'wave':
      return [paw(80, 170)];
    case 'sad':
      return [paw(91, 170), paw(109, 170)];
    case 'think':
      return [paw(80, 170)];
    default:
      return [paw(80, 170), paw(120, 170)];
  }
}

function props(mood: Mood): Shape[] {
  switch (mood) {
    case 'cheer':
      return [sparkle(26, 40, 10, C.saffron), sparkle(176, 36, 9, C.scarf), sparkle(186, 140, 6, C.saffron), sparkle(12, 148, 6, C.scarf)];
    case 'wave':
      return [
        { t: 'path', d: 'M 186 66 Q 195 78 190 92', stroke: C.scarf, sw: 4.5 },
        { t: 'path', d: 'M 158 62 Q 150 72 152 84', stroke: C.scarf, sw: 4.5 },
      ];
    case 'think':
      return [
        { t: 'path', d: 'M 164 22 Q 164 8 177 8 Q 190 8 190 21 Q 190 31 180 35 Q 176 37 176 44', stroke: C.scarf, sw: 6.5 },
        { t: 'circle', cx: 176, cy: 55, r: 4.6, fill: C.scarf },
      ];
    case 'sleep':
      return [
        { t: 'path', d: 'M 150 30 L 166 30 L 150 46 L 166 46', stroke: C.scarf, sw: 5 },
        { t: 'path', d: 'M 172 8 L 183 8 L 172 19 L 183 19', stroke: C.scarf, sw: 4 },
      ];
    default:
      return [];
  }
}

/** A paw raised to the chin, for `think`. Drawn over the face. */
const chinPaw: Shape[] = [
  { t: 'ellipse', cx: 126, cy: 150, rx: 10, ry: 20, rot: 38, fill: C.fur, stroke: C.outline, sw: 3 },
  { t: 'circle', cx: 116, cy: 136, r: 10, fill: C.pink, stroke: C.outline, sw: 2.5 },
];

/** Every shape for a mood, back to front. */
export function mascotShapes(mood: Mood = 'happy'): Shape[] {
  const { back, head } = silhouette(mood);
  const headPart: Shape[] = [...head.map(outlined), ...head, ...face(mood)];
  const tilt = mood === 'think' ? -8 : mood === 'sleep' ? 6 : 0;
  const out: Shape[] = [
    ...back.map(outlined),
    ...back,
    { t: 'ellipse', cx: 100, cy: 160, rx: 38, ry: 28, fill: C.cream },
    scarf,
    ...paws(mood),
    tilt ? { t: 'group', rotate: tilt, ox: 100, oy: 112, children: headPart } : { t: 'group', rotate: 0, ox: 100, oy: 100, children: headPart },
  ];
  if (mood === 'think') out.push(...chinPaw);
  out.push(...props(mood));
  return out;
}

/** The mascot as a static SVG fragment (for brand assets). */
export function shapesToSvg(shapes: Shape[]): string {
  const attrs = (s: { fill?: string; stroke?: string; sw?: number; op?: number }) => {
    const a = [`fill="${s.fill ?? 'none'}"`];
    if (s.stroke) a.push(`stroke="${s.stroke}"`, `stroke-width="${s.sw ?? 1}"`, 'stroke-linecap="round"', 'stroke-linejoin="round"');
    if (s.op !== undefined) a.push(`opacity="${s.op}"`);
    return a.join(' ');
  };
  return shapes
    .map((s): string => {
      switch (s.t) {
        case 'circle':
          return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${attrs(s)}/>`;
        case 'ellipse':
          return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}"${s.rot ? ` transform="rotate(${s.rot} ${s.cx} ${s.cy})"` : ''} ${attrs(s)}/>`;
        case 'path':
          return `<path d="${s.d}" ${attrs(s)}/>`;
        case 'group':
          return `<g${s.rotate ? ` transform="rotate(${s.rotate} ${s.ox} ${s.oy})"` : ''}>${shapesToSvg(s.children)}</g>`;
      }
    })
    .join('');
}
