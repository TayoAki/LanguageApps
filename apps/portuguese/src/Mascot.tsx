import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

/**
 * Caju, a laid-back capybara (capivara) who keeps a tangerine balanced on its head.
 * Hand-built geometric SVG on a 200 x 200 grid, so `size` scales everything.
 * Colors: capybara browns, the brand tangerine, a teal leaf, sunny-yellow sparkles,
 * plus white and near-black.
 */
const C = {
  fur: '#A9663A',
  furDark: '#7E4524',
  tan: '#EDBD8A',
  earIn: '#D08A55',
  nose: '#5A3320',
  ink: '#2B1A10',
  white: '#FFFFFF',
  fruit: '#FF7A1A',
  fruitDark: '#CF5508',
  leaf: '#14A39A',
  leafDark: '#0B7A80',
  blush: '#FF8C57',
  sparkle: '#FFC22E',
  tongue: '#F47A6B',
};

const INK_LINE = {
  stroke: C.ink,
  strokeWidth: 3.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

/** Head tilt per mood, in degrees around the neck. */
const TILT: Record<MascotMood, number> = { happy: 0, cheer: 0, think: -8, sad: 4, wave: 0, sleep: 7 };

function Arm({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.fur} strokeWidth={15} strokeLinecap="round" />;
}

function Paw({ cx, cy, r = 9.5 }: { cx: number; cy: number; r?: number }) {
  return <Circle cx={cx} cy={cy} r={r} fill={C.fur} stroke={C.furDark} strokeWidth={2.2} />;
}

/** Four-point sparkle. */
function Sparkle({ cx, cy, s }: { cx: number; cy: number; s: number }) {
  const d = `M${cx} ${cy - s} Q${cx} ${cy} ${cx + s} ${cy} Q${cx} ${cy} ${cx} ${cy + s} Q${cx} ${cy} ${cx - s} ${cy} Q${cx} ${cy} ${cx} ${cy - s} Z`;
  return <Path d={d} fill={C.sparkle} />;
}

function Body() {
  return (
    <>
      <Ellipse cx={100} cy={155} rx={60} ry={40} fill={C.fur} />
      <Ellipse cx={100} cy={166} rx={36} ry={23} fill={C.tan} />
      <Ellipse cx={70} cy={192} rx={17} ry={7} fill={C.furDark} />
      <Ellipse cx={130} cy={192} rx={17} ry={7} fill={C.furDark} />
    </>
  );
}

/** Capybara ears are small and sit high on the head. */
function Ears({ droop }: { droop: boolean }) {
  const [lx, ly, rx, ry] = droop ? [50, 56, 150, 56] : [58, 45, 142, 45];
  return (
    <>
      <Ellipse cx={lx} cy={ly} rx={10} ry={9} fill={C.furDark} />
      <Ellipse cx={lx} cy={ly + 1} rx={5} ry={4.5} fill={C.earIn} />
      <Ellipse cx={rx} cy={ry} rx={10} ry={9} fill={C.furDark} />
      <Ellipse cx={rx} cy={ry + 1} rx={5} ry={4.5} fill={C.earIn} />
    </>
  );
}

function Eyes({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      // Squeezed-shut happy eyes.
      return (
        <>
          <Path d="M66 84 Q75 73 84 84" {...INK_LINE} strokeWidth={4} />
          <Path d="M116 84 Q125 73 134 84" {...INK_LINE} strokeWidth={4} />
        </>
      );
    case 'sleep':
      return (
        <>
          <Path d="M66 81 Q75 88 84 81" {...INK_LINE} strokeWidth={3.6} />
          <Path d="M116 81 Q125 88 134 81" {...INK_LINE} strokeWidth={3.6} />
        </>
      );
    case 'think':
      // Looking up and to the side.
      return (
        <>
          <Circle cx={75} cy={80} r={8.5} fill={C.white} />
          <Circle cx={77.5} cy={76.5} r={5.5} fill={C.ink} />
          <Circle cx={125} cy={80} r={8.5} fill={C.white} />
          <Circle cx={127.5} cy={76.5} r={5.5} fill={C.ink} />
        </>
      );
    case 'sad':
      // Soft, glossy eyes with gently raised inner brows: "aw, it's OK".
      return (
        <>
          <Circle cx={75} cy={82} r={7.5} fill={C.ink} />
          <Circle cx={77.5} cy={79.5} r={2.6} fill={C.white} />
          <Circle cx={73} cy={85} r={1.2} fill={C.white} />
          <Circle cx={125} cy={82} r={7.5} fill={C.ink} />
          <Circle cx={127.5} cy={79.5} r={2.6} fill={C.white} />
          <Circle cx={123} cy={85} r={1.2} fill={C.white} />
          <Path d="M66 70 Q74 69 82 64.5" {...INK_LINE} stroke={C.furDark} strokeWidth={3} />
          <Path d="M134 70 Q126 69 118 64.5" {...INK_LINE} stroke={C.furDark} strokeWidth={3} />
        </>
      );
    case 'wave':
      // Wide awake and friendly.
      return (
        <>
          <Circle cx={75} cy={81} r={7.5} fill={C.ink} />
          <Circle cx={77.5} cy={78.5} r={2.5} fill={C.white} />
          <Circle cx={125} cy={81} r={7.5} fill={C.ink} />
          <Circle cx={127.5} cy={78.5} r={2.5} fill={C.white} />
        </>
      );
    default:
      // Happy: relaxed, slightly lidded capybara calm.
      return (
        <>
          <Circle cx={75} cy={82} r={7.5} fill={C.ink} />
          <Circle cx={77.5} cy={83.5} r={2.3} fill={C.white} />
          <Path d="M66 77.5 A9 9 0 0 1 84 77.5 Z" fill={C.fur} />
          <Path d="M66.5 77.8 Q75 76.2 83.5 77.8" {...INK_LINE} stroke={C.furDark} strokeWidth={2.4} />
          <Circle cx={125} cy={82} r={7.5} fill={C.ink} />
          <Circle cx={127.5} cy={83.5} r={2.3} fill={C.white} />
          <Path d="M116 77.5 A9 9 0 0 1 134 77.5 Z" fill={C.fur} />
          <Path d="M116.5 77.8 Q125 76.2 133.5 77.8" {...INK_LINE} stroke={C.furDark} strokeWidth={2.4} />
        </>
      );
  }
}

function Mouth({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      return (
        <>
          <Path d="M100 108 L100 112" {...INK_LINE} />
          <Path d="M86 113 Q100 136 114 113 Z" fill={C.ink} />
          <Path d="M92.5 123 Q100 131 107.5 123 Q100 118.5 92.5 123 Z" fill={C.tongue} />
        </>
      );
    case 'think':
      return <Path d="M93 118 Q101 121 109 115" {...INK_LINE} />;
    case 'sad':
      // A small, gentle smile: supportive, never pitiful.
      return (
        <>
          <Path d="M100 108 L100 113" {...INK_LINE} />
          <Path d="M92 118 Q100 121 108 118" {...INK_LINE} />
        </>
      );
    case 'sleep':
      return <Ellipse cx={100} cy={118} rx={3.4} ry={4} fill={C.ink} />;
    case 'wave':
      return (
        <>
          <Path d="M100 108 L100 113" {...INK_LINE} />
          <Path d="M87 114 Q100 128 113 114" {...INK_LINE} />
        </>
      );
    default:
      // The capybara "ω" smile.
      return (
        <>
          <Path d="M100 108 L100 114" {...INK_LINE} />
          <Path d="M88 114 Q94 121 100 114 Q106 121 112 114" {...INK_LINE} />
        </>
      );
  }
}

function Tangerine({ y = 33, rotate = 0, droop = false }: { y?: number; rotate?: number; droop?: boolean }) {
  return (
    <G transform={`translate(100 ${y}) rotate(${rotate})`}>
      <Circle r={17} fill={C.fruit} stroke={C.fruitDark} strokeWidth={2.5} />
      <Path d="M-10 -6 A12 12 0 0 1 -1 -13" stroke={C.white} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.75} />
      <Circle cx={0} cy={-16} r={2.6} fill={C.fruitDark} />
      {droop ? (
        <>
          <Path d="M1 -16 C10 -17 19 -11 21 -2 C12 -4 5 -9 1 -16 Z" fill={C.leaf} />
          <Path d="M3 -15 C9 -14 14 -10 17 -5" stroke={C.leafDark} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Path d="M1 -17 C6 -28 18 -30 24 -22 C17 -15 8 -14 1 -17 Z" fill={C.leaf} />
          <Path d="M4 -18 C9 -22 15 -23 20 -22" stroke={C.leafDark} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </>
      )}
    </G>
  );
}

function Head({ mood }: { mood: MascotMood }) {
  return (
    <>
      <Ears droop={mood === 'sad'} />
      {/* A boxy "loaf" head with a big, blunt snout: the capybara look. */}
      <Rect x={42} y={40} width={116} height={98} rx={40} fill={C.fur} />
      <Rect x={55} y={88} width={90} height={46} rx={23} fill={C.tan} />
      <Ellipse cx={60} cy={102} rx={8.5} ry={5.5} fill={C.blush} opacity={0.5} />
      <Ellipse cx={140} cy={102} rx={8.5} ry={5.5} fill={C.blush} opacity={0.5} />
      <Rect x={79} y={92} width={42} height={15} rx={7.5} fill={C.nose} />
      <Ellipse cx={90} cy={99.5} rx={3.6} ry={2.2} fill={C.ink} />
      <Ellipse cx={110} cy={99.5} rx={3.6} ry={2.2} fill={C.ink} />
      <Ellipse cx={86} cy={95.5} rx={4} ry={1.6} fill={C.white} opacity={0.35} />
      <Eyes mood={mood} />
      <Mouth mood={mood} />
      {mood === 'cheer' ? (
        <Tangerine y={27} rotate={-8} />
      ) : mood === 'sleep' ? (
        <Tangerine y={34} rotate={22} />
      ) : (
        <Tangerine droop={mood === 'sad'} />
      )}
    </>
  );
}

/** A small heart Caju holds when you need a little support. */
function Heart() {
  return (
    <Path
      d="M100 160 C87 152 88 140 95.5 140 C98 140 99.5 142 100 144 C100.5 142 102 140 104.5 140 C112 140 113 152 100 160 Z"
      fill={C.fruit}
      stroke={C.fruitDark}
      strokeWidth={1.6}
    />
  );
}

export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const tilt = TILT[mood] ?? 0;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {/* Raised arms sit behind the body. */}
      {mood === 'cheer' ? (
        <>
          <Arm x1={62} y1={140} x2={36} y2={100} />
          <Arm x1={138} y1={140} x2={164} y2={100} />
          <Paw cx={34} cy={97} r={10.5} />
          <Paw cx={166} cy={97} r={10.5} />
        </>
      ) : null}
      {mood === 'wave' ? (
        <>
          <Arm x1={140} y1={142} x2={166} y2={101} />
          <Paw cx={169} cy={95} r={11} />
        </>
      ) : null}

      <Body />

      <G transform={tilt ? `rotate(${tilt} 100 110)` : undefined}>
        <Head mood={mood} />
      </G>

      {/* Paws in front. */}
      {mood === 'happy' || mood === 'sleep' ? (
        <>
          <Paw cx={80} cy={150} r={9} />
          <Paw cx={120} cy={150} r={9} />
        </>
      ) : null}
      {mood === 'wave' ? <Paw cx={80} cy={150} r={9} /> : null}
      {mood === 'sad' ? (
        <>
          <Heart />
          <Paw cx={86} cy={154} r={8.5} />
          <Paw cx={114} cy={154} r={8.5} />
        </>
      ) : null}
      {mood === 'think' ? (
        <>
          <Paw cx={80} cy={150} r={9} />
          <Arm x1={140} y1={160} x2={122} y2={141} />
          <Paw cx={119} cy={137} r={9.5} />
        </>
      ) : null}

      {/* Extras. */}
      {mood === 'cheer' ? (
        <>
          <Sparkle cx={24} cy={58} s={10} />
          <Sparkle cx={178} cy={56} s={10} />
          <Sparkle cx={40} cy={26} s={6} />
          <Sparkle cx={160} cy={22} s={6} />
        </>
      ) : null}
      {mood === 'wave' ? (
        <>
          <Path d="M185 82 Q193 94 185 106" stroke={C.leafDark} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.8} />
          <Path d="M176 72 Q186 66 194 73" stroke={C.leafDark} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.8} />
        </>
      ) : null}
      {mood === 'think' ? (
        <>
          <Path
            d="M160 46 C160 35 167 30 173 30 C180 30 185 35 185 41 C185 48 179 50 175 53 C173 55 172 57 172 61"
            stroke={C.leafDark}
            strokeWidth={5.5}
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={172} cy={71} r={3.8} fill={C.leafDark} />
        </>
      ) : null}
      {mood === 'sleep' ? (
        <>
          <Path d="M158 50 L170 50 L158 62 L170 62" stroke={C.leafDark} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M176 28 L185 28 L176 37 L185 37" stroke={C.leafDark} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      ) : null}
    </Svg>
  );
}
