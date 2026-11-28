import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

/**
 * Bibo, a Philippine tarsier: huge round eyes, big thin ears, long fingers and a tufted tail.
 * Built only from circles, ellipses and rounded paths on a 200×200 viewBox.
 */
const C = {
  fur: '#F2B33D',
  furDark: '#D58F1E',
  face: '#FFE6B3',
  earIn: '#FF8A6E',
  iris: '#3A70F5',
  ink: '#15203B',
  white: '#FFFFFF',
  cheek: '#FF7B63',
  royal: '#2A62F0',
  coral: '#FF7B63',
};

const EYE_L = { x: 74, y: 88 };
const EYE_R = { x: 126, y: 88 };

function Hand({ x, y, rotate = 0, spread = false }: { x: number; y: number; rotate?: number; spread?: boolean }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <Ellipse cx={0} cy={0} rx={10} ry={8} fill={C.furDark} />
      <Circle cx={-7} cy={-8.5} r={3.8} fill={C.furDark} />
      <Circle cx={0} cy={-11} r={3.8} fill={C.furDark} />
      <Circle cx={7} cy={-8.5} r={3.8} fill={C.furDark} />
      {spread ? <Circle cx={11.5} cy={-1.5} r={3.6} fill={C.furDark} /> : null}
    </G>
  );
}

function Eye({ x, y, gx, gy, closed }: { x: number; y: number; gx: number; gy: number; closed?: boolean }) {
  if (closed) {
    return <Path d={`M${x - 17} ${y + 1} Q${x} ${y + 13} ${x + 17} ${y + 1}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none" />;
  }
  return (
    <G>
      <Circle cx={x} cy={y} r={24} fill={C.furDark} />
      <Circle cx={x} cy={y} r={21.5} fill={C.iris} />
      <Circle cx={x + gx} cy={y + gy} r={13} fill={C.ink} />
      <Circle cx={x + gx + 6} cy={y + gy - 6} r={5.5} fill={C.white} />
      <Circle cx={x + gx - 5} cy={y + gy + 6} r={2.6} fill={C.white} />
    </G>
  );
}

/** A soft four-point sparkle. */
function Sparkle({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const d = `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`;
  return <Path d={d} fill={color} />;
}

function Mouth({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      return (
        <G>
          <Path d="M86 118 Q100 142 114 118 Z" fill={C.ink} strokeLinejoin="round" stroke={C.ink} strokeWidth={2} />
          <Ellipse cx={100} cy={131} rx={7} ry={4.5} fill={C.earIn} />
        </G>
      );
    case 'think':
      return <Path d="M93 124 Q101 121 109 124" stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />;
    case 'sad':
      return <Path d="M90 127 Q100 120 110 127" stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />;
    case 'sleep':
      return <Ellipse cx={100} cy={124} rx={4.5} ry={5.5} fill={C.ink} />;
    default:
      return <Path d="M88 120 Q100 132 112 120" stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" />;
  }
}

export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const gaze = { happy: [0, 1], cheer: [0, 0], think: [5, -7], sad: [0, 5], wave: [2, 0], sleep: [0, 0] }[mood] as [number, number];
  const tilt = mood === 'think' ? -7 : mood === 'sleep' ? 7 : mood === 'sad' ? 3 : 0;
  const droop = mood === 'sad';
  const earAngle = droop ? 56 : mood === 'sleep' ? 40 : 28;
  const earY = droop ? 60 : 48;

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel={`Bibo the tarsier, ${mood}`}>
      {/* Tail with a tuft, behind the body */}
      <Path d="M126 174 C158 186 184 164 177 130" stroke={C.furDark} strokeWidth={7} strokeLinecap="round" fill="none" />
      <Ellipse cx={177} cy={124} rx={8} ry={11} fill={C.furDark} />

      {/* Feet and body */}
      <Ellipse cx={82} cy={189} rx={14} ry={7} fill={C.furDark} />
      <Ellipse cx={118} cy={189} rx={14} ry={7} fill={C.furDark} />
      <Ellipse cx={100} cy={158} rx={40} ry={34} fill={C.fur} />
      <Ellipse cx={100} cy={166} rx={24} ry={22} fill={C.face} />

      {/* Raised arms sit behind the head */}
      {mood === 'cheer' ? (
        <G>
          <Path d="M70 146 L36 104" stroke={C.fur} strokeWidth={13} strokeLinecap="round" />
          <Path d="M130 146 L164 104" stroke={C.fur} strokeWidth={13} strokeLinecap="round" />
        </G>
      ) : null}
      {mood === 'wave' ? <Path d="M132 146 L164 106" stroke={C.fur} strokeWidth={13} strokeLinecap="round" /> : null}

      {/* Head, ears and face */}
      <G transform={`rotate(${tilt} 100 100)`}>
        <G transform={`translate(44 ${earY}) rotate(${-earAngle})`}>
          <Ellipse cx={0} cy={0} rx={24} ry={30} fill={C.fur} />
          <Ellipse cx={0} cy={2} rx={14} ry={20} fill={C.earIn} />
        </G>
        <G transform={`translate(156 ${earY}) rotate(${earAngle})`}>
          <Ellipse cx={0} cy={0} rx={24} ry={30} fill={C.fur} />
          <Ellipse cx={0} cy={2} rx={14} ry={20} fill={C.earIn} />
        </G>
        <Circle cx={100} cy={88} r={62} fill={C.fur} />
        <Circle cx={EYE_L.x} cy={EYE_L.y} r={29} fill={C.face} />
        <Circle cx={EYE_R.x} cy={EYE_R.y} r={29} fill={C.face} />
        <Ellipse cx={100} cy={114} rx={20} ry={15} fill={C.face} />

        {mood === 'sad' ? (
          <G>
            <Path d="M58 60 Q72 52 86 50" stroke={C.furDark} strokeWidth={5} strokeLinecap="round" fill="none" />
            <Path d="M114 50 Q128 52 142 60" stroke={C.furDark} strokeWidth={5} strokeLinecap="round" fill="none" />
          </G>
        ) : null}
        {mood === 'think' ? <Path d="M112 52 Q127 44 142 52" stroke={C.furDark} strokeWidth={5} strokeLinecap="round" fill="none" /> : null}

        <Eye x={EYE_L.x} y={EYE_L.y} gx={gaze[0]} gy={gaze[1]} closed={mood === 'sleep'} />
        <Eye x={EYE_R.x} y={EYE_R.y} gx={gaze[0]} gy={gaze[1]} closed={mood === 'sleep'} />

        <Ellipse cx={60} cy={116} rx={9} ry={5.5} fill={C.cheek} opacity={mood === 'sad' ? 0.3 : 0.5} />
        <Ellipse cx={140} cy={116} rx={9} ry={5.5} fill={C.cheek} opacity={mood === 'sad' ? 0.3 : 0.5} />
        <Path d="M94 109 Q100 105 106 109 Q103 115 100 115 Q97 115 94 109 Z" fill={C.ink} />
        <Mouth mood={mood} />
      </G>

      {/* Hands and extras in front */}
      {mood === 'cheer' ? (
        <G>
          <Hand x={33} y={99} rotate={-30} spread />
          <Hand x={167} y={99} rotate={30} spread />
          <Sparkle x={22} y={56} r={10} color={C.coral} />
          <Sparkle x={180} y={54} r={9} color={C.royal} />
          <Sparkle x={160} y={16} r={7} color={C.coral} />
          <Sparkle x={38} y={18} r={6} color={C.royal} />
        </G>
      ) : null}
      {mood === 'wave' ? (
        <G>
          <Hand x={167} y={100} rotate={24} spread />
          <Path d="M180 78 Q189 90 185 104" stroke={C.royal} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.75} />
          <Path d="M189 70 Q200 88 194 108" stroke={C.royal} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
          <Hand x={88} y={162} rotate={-12} />
        </G>
      ) : null}
      {mood === 'think' ? (
        <G>
          <Path d="M136 158 L116 150" stroke={C.fur} strokeWidth={12} strokeLinecap="round" />
          <Hand x={112} y={147} rotate={-14} />
          <Hand x={88} y={162} rotate={-12} />
          <Path d="M164 22 Q164 11 175 11 Q186 11 186 21 Q186 29 176 33 L176 39" stroke={C.royal} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Circle cx={176} cy={48} r={3.4} fill={C.royal} />
        </G>
      ) : null}
      {mood === 'sad' ? (
        <G>
          <Hand x={92} y={162} rotate={-8} />
          <Hand x={108} y={162} rotate={8} />
        </G>
      ) : null}
      {mood === 'happy' || mood === 'sleep' ? (
        <G>
          <Hand x={84} y={160} rotate={-18} />
          <Hand x={116} y={160} rotate={18} />
        </G>
      ) : null}
      {mood === 'sleep' ? (
        <G>
          <Path d="M150 28 L164 28 L150 42 L164 42" stroke={C.royal} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M172 8 L182 8 L172 18 L182 18" stroke={C.royal} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.75} />
        </G>
      ) : null}
    </Svg>
  );
}
