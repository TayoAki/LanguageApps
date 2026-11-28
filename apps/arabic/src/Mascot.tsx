import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

import { mascotShapes, type Shape } from './mascotArt';

const MOODS: MascotMood[] = ['happy', 'cheer', 'think', 'sad', 'wave', 'sleep'];
const CACHE = Object.fromEntries(MOODS.map((m) => [m, mascotShapes(m)])) as Record<MascotMood, Shape[]>;

function renderShapes(shapes: Shape[], prefix: string): React.ReactNode[] {
  return shapes.map((s, i) => {
    const key = `${prefix}-${i}`;
    if (s.t === 'group') {
      return (
        <G key={key} transform={s.rotate ? `rotate(${s.rotate} ${s.ox} ${s.oy})` : undefined}>
          {renderShapes(s.children, key)}
        </G>
      );
    }
    const paint = {
      fill: s.fill ?? 'none',
      stroke: s.stroke,
      strokeWidth: s.stroke ? s.sw ?? 1 : undefined,
      strokeLinecap: 'round' as const,
      strokeLinejoin: 'round' as const,
      opacity: s.op,
    };
    switch (s.t) {
      case 'circle':
        return <Circle key={key} cx={s.cx} cy={s.cy} r={s.r} {...paint} />;
      case 'ellipse':
        return <Ellipse key={key} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={s.rot ? `rotate(${s.rot} ${s.cx} ${s.cy})` : undefined} {...paint} />;
      case 'path':
        return <Path key={key} d={s.d} {...paint} />;
    }
  });
}

/** Fustu, the golden hamster from Aleppo’s fields. Six moods, drawn from shared shape data. */
export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const shapes = CACHE[mood] ?? CACHE.happy;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {renderShapes(shapes, mood)}
    </Svg>
  );
}
