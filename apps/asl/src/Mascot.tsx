import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

/**
 * Mallow, Signpal's bunny. Mood shows through the face, the ears and the body only:
 * Mallow's paws are plain mittens and never form a handshape or a sign.
 * ("wave" is an ear wave, not a hand wave.)
 */
const C = {
  ink: '#241A4D',
  body: '#FFF6E9',
  innerEar: '#9D85FF',
  belly: '#F3E9FF',
  cheek: '#FF9DB5',
  violet: '#6D4AFF',
  gold: '#FFB41F',
  white: '#FFFFFF',
};
const SW = 5;

function Ear({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <G transform={`rotate(${angle} ${x} ${y})`}>
      <Ellipse cx={x} cy={y - 32} rx={15} ry={34} fill={C.body} stroke={C.ink} strokeWidth={SW} />
      <Ellipse cx={x} cy={y - 28} rx={7} ry={23} fill={C.innerEar} />
    </G>
  );
}

function Mitten({ side, angle, cy = 140 }: { side: 'left' | 'right'; angle: number; cy?: number }) {
  const cx = side === 'left' ? 44 : 156;
  return (
    <G transform={`rotate(${angle} ${cx} ${cy - 10})`}>
      <Ellipse cx={cx} cy={cy} rx={11} ry={16} fill={C.body} stroke={C.ink} strokeWidth={SW} />
    </G>
  );
}

/** A stroke with a white halo underneath, so it reads on light and violet backgrounds. */
function Halo({ d, w }: { d: string; w: number }) {
  return (
    <>
      <Path d={d} fill="none" stroke={C.white} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d={d} fill="none" stroke={C.violet} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Sparkle({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  const k = s * 0.18;
  const d = `M ${x} ${y - s} Q ${x + k} ${y - k} ${x + s} ${y} Q ${x + k} ${y + k} ${x} ${y + s} Q ${x - k} ${y + k} ${x - s} ${y} Q ${x - k} ${y - k} ${x} ${y - s} Z`;
  return <Path d={d} fill={color} />;
}

function OpenEyes({ dx = 0, dy = 0 }: { dx?: number; dy?: number }) {
  return (
    <>
      <Circle cx={80 + dx} cy={112 + dy} r={8} fill={C.ink} />
      <Circle cx={120 + dx} cy={112 + dy} r={8} fill={C.ink} />
      <Circle cx={83 + dx} cy={109 + dy} r={2.6} fill={C.white} />
      <Circle cx={123 + dx} cy={109 + dy} r={2.6} fill={C.white} />
    </>
  );
}

function Cheeks() {
  return (
    <>
      <Ellipse cx={64} cy={128} rx={9} ry={6} fill={C.cheek} opacity={0.85} />
      <Ellipse cx={136} cy={128} rx={9} ry={6} fill={C.cheek} opacity={0.85} />
    </>
  );
}

function Nose() {
  return <Path d="M 95 120 Q 100 117 105 120 Q 103 125 100 126 Q 97 125 95 120 Z" fill={C.violet} />;
}

function Face({ mood }: { mood: MascotMood }) {
  const line = { fill: 'none', stroke: C.ink, strokeLinecap: 'round' as const };
  switch (mood) {
    case 'cheer':
      return (
        <>
          <Path d="M 71 114 Q 80 103 89 114" {...line} strokeWidth={5} />
          <Path d="M 111 114 Q 120 103 129 114" {...line} strokeWidth={5} />
          <Cheeks />
          <Nose />
          <Path d="M 86 129 Q 100 131 114 129 Q 112 146 100 147 Q 88 146 86 129 Z" fill={C.ink} />
          <Path d="M 92 140 Q 100 135 108 140 Q 105 146 100 146 Q 95 146 92 140 Z" fill={C.cheek} />
        </>
      );
    case 'think':
      return (
        <>
          <OpenEyes dx={3} dy={-4} />
          <Cheeks />
          <Nose />
          <Ellipse cx={100} cy={134} rx={4.5} ry={5} fill={C.ink} />
        </>
      );
    case 'sad':
      return (
        <>
          <Circle cx={80} cy={115} r={7} fill={C.ink} />
          <Circle cx={120} cy={115} r={7} fill={C.ink} />
          <Circle cx={82} cy={112} r={2.3} fill={C.white} />
          <Circle cx={122} cy={112} r={2.3} fill={C.white} />
          <Path d="M 70 104 Q 79 103 87 97" {...line} strokeWidth={4} />
          <Path d="M 130 104 Q 121 103 113 97" {...line} strokeWidth={4} />
          <Cheeks />
          <Nose />
          <Path d="M 93 133 Q 100 137 107 133" {...line} strokeWidth={4} />
        </>
      );
    case 'sleep':
      return (
        <>
          <Path d="M 71 112 Q 80 120 89 112" {...line} strokeWidth={5} />
          <Path d="M 111 112 Q 120 120 129 112" {...line} strokeWidth={5} />
          <Cheeks />
          <Nose />
          <Path d="M 95 133 Q 100 136 105 133" {...line} strokeWidth={4} />
        </>
      );
    default:
      return (
        <>
          <OpenEyes />
          <Cheeks />
          <Nose />
          <Path d="M 90 130 Q 95 136 100 130 Q 105 136 110 130" {...line} strokeWidth={4} strokeLinejoin="round" />
        </>
      );
  }
}

interface Pose {
  ears: [number, number];
  earX: [number, number];
  earY: [number, number];
  arms: [number, number];
  armY: number;
  tilt: number;
  lift: number;
}

const POSES: Record<MascotMood, Pose> = {
  happy: { ears: [-10, 10], earX: [80, 120], earY: [70, 70], arms: [8, -8], armY: 140, tilt: 0, lift: 0 },
  cheer: { ears: [-18, 18], earX: [80, 120], earY: [70, 70], arms: [115, -115], armY: 136, tilt: 0, lift: -6 },
  think: { ears: [-6, 34], earX: [80, 120], earY: [70, 70], arms: [8, -8], armY: 140, tilt: -7, lift: 0 },
  sad: { ears: [-62, 62], earX: [82, 118], earY: [74, 74], arms: [4, -4], armY: 140, tilt: 0, lift: 0 },
  wave: { ears: [-10, 40], earX: [80, 120], earY: [70, 70], arms: [8, -8], armY: 140, tilt: 0, lift: 0 },
  sleep: { ears: [-75, 75], earX: [84, 116], earY: [76, 76], arms: [4, -4], armY: 140, tilt: 0, lift: 0 },
};

function Extras({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      return (
        <>
          <Sparkle x={26} y={52} s={11} color={C.gold} />
          <Sparkle x={176} y={44} s={9} color={C.gold} />
          <Sparkle x={178} y={96} s={6} color={C.violet} />
          <Sparkle x={20} y={100} s={6} color={C.violet} />
        </>
      );
    case 'think':
      return (
        <>
          <Halo d="M 160 30 Q 160 18 171 18 Q 183 18 183 29 Q 183 37 174 41 Q 170 43 170 50" w={6} />
          <Circle cx={170} cy={61} r={6.5} fill={C.white} />
          <Circle cx={170} cy={61} r={4} fill={C.violet} />
        </>
      );
    case 'wave':
      return (
        <>
          <Halo d="M 170 34 Q 178 44 176 56" w={5} />
          <Halo d="M 181 26 Q 192 42 189 60" w={5} />
        </>
      );
    case 'sleep':
      return (
        <>
          <Halo d="M 146 46 L 160 46 L 146 60 L 160 60" w={5} />
          <Halo d="M 168 22 L 178 22 L 168 32 L 178 32" w={4} />
        </>
      );
    default:
      return null;
  }
}

export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const p = POSES[mood] ?? POSES.happy;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityRole="image" accessibilityLabel={`Mallow the bunny, ${mood}`}>
      <G transform={`translate(0 ${p.lift}) rotate(${p.tilt} 100 120)`}>
        <Ear x={p.earX[0]} y={p.earY[0]} angle={p.ears[0]} />
        <Ear x={p.earX[1]} y={p.earY[1]} angle={p.ears[1]} />
        <Mitten side="left" angle={p.arms[0]} cy={p.armY} />
        <Mitten side="right" angle={p.arms[1]} cy={p.armY} />
        <Ellipse cx={78} cy={180} rx={17} ry={9} fill={C.body} stroke={C.ink} strokeWidth={SW} />
        <Ellipse cx={122} cy={180} rx={17} ry={9} fill={C.body} stroke={C.ink} strokeWidth={SW} />
        <Ellipse cx={100} cy={124} rx={62} ry={56} fill={C.body} stroke={C.ink} strokeWidth={SW} />
        <Ellipse cx={100} cy={158} rx={26} ry={14} fill={C.belly} />
        <Path d="M 92 70 Q 94 58 100 64 Q 104 54 110 66" fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        <Face mood={mood} />
      </G>
      <Extras mood={mood} />
    </Svg>
  );
}
