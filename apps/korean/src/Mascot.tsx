import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

/**
 * Bori (보리), Gaja's tiger cub. Original design built from circles, ellipses and rounded paths:
 * amber fur, indigo stripes, a cherry nose and inner ears, white muzzle, brow spots and paws.
 */
export const MASCOT_COLORS = {
  fur: '#F7A21B',
  furDeep: '#E2840C',
  stripe: '#2E3A9E',
  cherry: '#E0284F',
  pink: '#F78DA7',
  ink: '#24182B',
  white: '#FFFFFF',
} as const;

const C = MASCOT_COLORS;

/** Reflects an x coordinate across the face's center line (x = 100). */
const mx = (d: string) => d.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (_, x: string, _a, y: string) => `${200 - Number(x)} ${y}`);

const FOREHEAD = [
  'M100 34 C 106 42, 105 53, 100 61 C 95 53, 94 42, 100 34 Z',
  'M80 39 C 88 43, 91 51, 89 58 C 83 54, 78 47, 80 39 Z',
];
const CHEEK = ['M32 78 C 43 78, 51 82, 56 88 C 47 88, 39 86, 32 84 Z', 'M34 96 C 43 95, 49 97, 54 101 C 46 102, 40 101, 34 100 Z'];

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <G stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
        <Path d="M66 91 Q76 79 86 91" />
        <Path d="M114 91 Q124 79 134 91" />
      </G>
    );
  }
  if (mood === 'sleep') {
    return (
      <G stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" fill="none">
        <Path d="M66 88 Q76 96 86 88" />
        <Path d="M114 88 Q124 96 134 88" />
      </G>
    );
  }
  const up = mood === 'think' ? -4 : 0;
  const look = mood === 'think' ? 2 : 0;
  const ry = mood === 'sad' ? 10 : 11.5;
  return (
    <G>
      <Ellipse cx={76} cy={88} rx={9.5} ry={ry} fill={C.ink} />
      <Ellipse cx={124} cy={88} rx={9.5} ry={ry} fill={C.ink} />
      <Circle cx={79.5 + look} cy={83.5 + up} r={3.8} fill={C.white} />
      <Circle cx={127.5 + look} cy={83.5 + up} r={3.8} fill={C.white} />
      <Circle cx={73} cy={92.5} r={1.8} fill={C.white} />
      <Circle cx={121} cy={92.5} r={1.8} fill={C.white} />
      {mood === 'sad' ? (
        <G stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" fill="none">
          <Path d="M64 72 Q73 69 84 64" />
          <Path d="M136 72 Q127 69 116 64" />
        </G>
      ) : null}
    </G>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  const line = { stroke: C.ink, strokeWidth: 3.4, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'cheer' || mood === 'wave') {
    return (
      <G>
        <Path d="M100 110 L100 116" {...line} />
        <Path d="M85 116 Q100 140 115 116 Q100 121 85 116 Z" fill={C.ink} />
        <Path d="M92 126 Q100 134 108 126 Q100 122 92 126 Z" fill={C.pink} />
      </G>
    );
  }
  if (mood === 'sad') {
    return (
      <G>
        <Path d="M100 110 L100 115" {...line} />
        <Path d="M90 122 Q100 114 110 122" {...line} />
      </G>
    );
  }
  if (mood === 'think') {
    return (
      <G>
        <Path d="M100 110 L100 116" {...line} />
        <Path d="M92 120 Q101 117 109 121" {...line} />
      </G>
    );
  }
  if (mood === 'sleep') {
    return (
      <G>
        <Path d="M100 110 L100 115" {...line} />
        <Path d="M94 118 Q100 122 106 118" {...line} />
      </G>
    );
  }
  return (
    <Path d="M100 110 L100 115 M100 115 Q93 123 85 116 M100 115 Q107 123 115 116" {...line} />
  );
}

/** Ears, head, stripes and face. Exported so the app icons use the exact same drawing. */
export function TigerHead({ mood = 'happy' }: { mood?: MascotMood }) {
  const droop = mood === 'sad' ? 4 : 0;
  return (
    <G>
      {/* Ears */}
      <Circle cx={52 - droop} cy={48 + droop} r={21} fill={C.fur} />
      <Circle cx={148 + droop} cy={48 + droop} r={21} fill={C.fur} />
      <Circle cx={53 - droop} cy={50 + droop} r={11} fill={C.pink} />
      <Circle cx={147 + droop} cy={50 + droop} r={11} fill={C.pink} />
      {/* Head */}
      <Ellipse cx={100} cy={92} rx={68} ry={58} fill={C.fur} />
      {/* Stripes */}
      <G fill={C.stripe}>
        {FOREHEAD.map((d) => (
          <Path key={d} d={d} />
        ))}
        <Path d={mx(FOREHEAD[1])} />
        {CHEEK.map((d) => (
          <React.Fragment key={d}>
            <Path d={d} />
            <Path d={mx(d)} />
          </React.Fragment>
        ))}
      </G>
      {/* White brow spots and muzzle */}
      {mood !== 'sad' ? (
        <G fill={C.white}>
          <Ellipse cx={73} cy={67} rx={8} ry={4.5} />
          <Ellipse cx={127} cy={67} rx={8} ry={4.5} />
        </G>
      ) : null}
      <G fill={C.white}>
        <Circle cx={87} cy={114} r={19} />
        <Circle cx={113} cy={114} r={19} />
        <Ellipse cx={100} cy={124} rx={22} ry={16} />
      </G>
      {/* Blush */}
      <Ellipse cx={58} cy={110} rx={9} ry={5.5} fill={C.cherry} opacity={0.3} />
      <Ellipse cx={142} cy={110} rx={9} ry={5.5} fill={C.cherry} opacity={0.3} />
      {/* Whisker dots */}
      <G fill={C.furDeep}>
        <Circle cx={80} cy={112} r={1.7} />
        <Circle cx={76} cy={119} r={1.7} />
        <Circle cx={120} cy={112} r={1.7} />
        <Circle cx={124} cy={119} r={1.7} />
      </G>
      <Eyes mood={mood} />
      {/* Nose */}
      <Path d="M90 102 Q100 97 110 102 Q107 109 100 111 Q93 109 90 102 Z" fill={C.cherry} />
      <Mouth mood={mood} />
    </G>
  );
}

function Arm({ d, paw }: { d: string; paw: [number, number] }) {
  return (
    <G>
      <Path d={d} stroke={C.furDeep} strokeWidth={17} strokeLinecap="round" fill="none" />
      <Circle cx={paw[0]} cy={paw[1]} r={10} fill={C.white} stroke={C.furDeep} strokeWidth={3} />
    </G>
  );
}

function Sparkle({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <Path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill={fill} />;
}

const ARM_DOWN_L = { d: 'M66 148 Q58 160 61 172', paw: [61, 174] as [number, number] };
const ARM_DOWN_R = { d: 'M134 148 Q142 160 139 172', paw: [139, 174] as [number, number] };

/** Bori the tiger cub, in six moods. */
export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const tilt = mood === 'think' ? 'rotate(-7 100 120)' : mood === 'sleep' ? 'rotate(6 100 120)' : undefined;
  const armsUp = mood === 'cheer';
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {/* Tail */}
      <Path d="M140 178 C 168 182, 186 162, 178 136" stroke={C.fur} strokeWidth={13} strokeLinecap="round" fill="none" />
      <Path d="M172 166 L184 172 M180 150 L192 152" stroke={C.stripe} strokeWidth={5} strokeLinecap="round" />
      {/* Body */}
      <Ellipse cx={100} cy={164} rx={46} ry={33} fill={C.fur} />
      <Ellipse cx={100} cy={170} rx={27} ry={21} fill={C.white} />
      <G fill={C.stripe}>
        <Path d="M56 160 C 62 160, 67 163, 70 167 C 64 167, 59 166, 56 164 Z" />
        <Path d={mx('M56 160 C 62 160, 67 163, 70 167 C 64 167, 59 166, 56 164 Z')} />
      </G>
      {/* Feet */}
      <Ellipse cx={78} cy={192} rx={16} ry={7.5} fill={C.white} stroke={C.furDeep} strokeWidth={3} />
      <Ellipse cx={122} cy={192} rx={16} ry={7.5} fill={C.white} stroke={C.furDeep} strokeWidth={3} />
      <G transform={tilt}>
        <TigerHead mood={mood} />
      </G>
      {/* Arms (in front of the body) */}
      {armsUp ? (
        <>
          <Arm d="M68 148 Q38 142 20 106" paw={[19, 101]} />
          <Arm d="M132 148 Q162 142 180 106" paw={[181, 101]} />
        </>
      ) : null}
      {mood === 'wave' ? <Arm d="M134 148 Q166 142 181 106" paw={[182, 101]} /> : null}
      {!armsUp ? <Arm {...ARM_DOWN_L} /> : null}
      {!armsUp && mood !== 'wave' && mood !== 'think' ? <Arm {...ARM_DOWN_R} /> : null}
      {mood === 'think' ? <Arm d="M134 150 Q132 140 118 140" paw={[114, 139]} /> : null}
      {/* Extras */}
      {mood === 'cheer' ? (
        <>
          <Sparkle x={22} y={40} s={9} fill={C.cherry} />
          <Sparkle x={178} y={38} s={8} fill={C.stripe} />
          <Sparkle x={14} y={150} s={6} fill={C.furDeep} />
        </>
      ) : null}
      {mood === 'wave' ? (
        <G stroke={C.stripe} strokeWidth={3.5} strokeLinecap="round" fill="none">
          <Path d="M170 86 Q167 79 171 72" />
          <Path d="M194 86 Q197 79 193 72" />
        </G>
      ) : null}
      {mood === 'think' ? (
        <G>
          <Path d="M160 26 C 160 14, 182 14, 182 28 C 182 38, 171 38, 171 50" stroke={C.stripe} strokeWidth={6} strokeLinecap="round" fill="none" />
          <Circle cx={171} cy={60} r={4} fill={C.stripe} />
        </G>
      ) : null}
      {mood === 'sleep' ? (
        <G stroke={C.stripe} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M150 32 L164 32 L150 46 L164 46" strokeWidth={4.5} />
          <Path d="M170 12 L180 12 L170 22 L180 22" strokeWidth={3.5} />
        </G>
      ) : null}
    </Svg>
  );
}
