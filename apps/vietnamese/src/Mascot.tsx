import React from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MascotMood, MascotProps } from '@langapps/engine';

/**
 * Mít, a round golden cat (the Vietnamese zodiac has the Cat), with a jade collar and a gold bell.
 * Hand-built from circles, ellipses and rounded paths on a 200 x 200 canvas.
 */
const C = {
  fur: '#F6B73C',
  stripe: '#D9890F',
  line: '#2B1D24',
  white: '#FFFFFF',
  pink: '#F0457A',
  jade: '#11946A',
  gold: '#FFD23F',
};

const OUTLINE = { stroke: C.line, strokeWidth: 5, strokeLinejoin: 'round' as const };

/** A soft four-point sparkle. */
function sparkle(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

/** A thick furry arm from the shoulder to a white paw. */
function Arm({ from, to }: { from: [number, number]; to: [number, number] }) {
  const d = `M${from[0]} ${from[1]} L${to[0]} ${to[1]}`;
  return (
    <G>
      <Path d={d} stroke={C.line} strokeWidth={24} strokeLinecap="round" />
      <Path d={d} stroke={C.fur} strokeWidth={15} strokeLinecap="round" />
      <Circle cx={to[0]} cy={to[1]} r={11} fill={C.white} {...OUTLINE} strokeWidth={4.5} />
    </G>
  );
}

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <G fill="none" stroke={C.line} strokeWidth={5.5} strokeLinecap="round">
        <Path d="M66 90 Q76 77 86 90" />
        <Path d="M114 90 Q124 77 134 90" />
      </G>
    );
  }
  if (mood === 'sleep') {
    return (
      <G fill="none" stroke={C.line} strokeWidth={5} strokeLinecap="round">
        <Path d="M66 87 Q76 96 86 87" />
        <Path d="M114 87 Q124 96 134 87" />
      </G>
    );
  }
  const up = mood === 'think' ? -4 : 0;
  const ry = mood === 'sad' ? 9.5 : 10.5;
  return (
    <G>
      <Ellipse cx={76} cy={87 + up} rx={8.5} ry={ry} fill={C.line} />
      <Ellipse cx={124} cy={87 + up} rx={8.5} ry={ry} fill={C.line} />
      <Circle cx={79} cy={82 + up} r={3.4} fill={C.white} />
      <Circle cx={127} cy={82 + up} r={3.4} fill={C.white} />
      {mood === 'sad' ? (
        <G fill="none" stroke={C.line} strokeWidth={4} strokeLinecap="round">
          <Path d="M63 74 L86 69" />
          <Path d="M114 69 L137 74" />
        </G>
      ) : null}
      {mood === 'think' ? <Path d="M112 66 Q123 59 135 65" fill="none" stroke={C.line} strokeWidth={4} strokeLinecap="round" /> : null}
    </G>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  const line = { fill: 'none', stroke: C.line, strokeWidth: 3.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (mood === 'cheer' || mood === 'wave') {
    const open = mood === 'cheer' ? 'M86 114 Q100 138 114 114 Z' : 'M89 115 Q100 132 111 115 Z';
    return (
      <G>
        <Path d={open} fill={C.line} stroke={C.line} strokeWidth={3} strokeLinejoin="round" />
        <Ellipse cx={100} cy={mood === 'cheer' ? 125 : 123} rx={mood === 'cheer' ? 8 : 6} ry={mood === 'cheer' ? 5 : 3.6} fill={C.pink} />
      </G>
    );
  }
  if (mood === 'sad') return <Path d="M90 121 Q100 114 110 121" {...line} />;
  if (mood === 'think') return <Path d="M93 119 Q101 116 109 119" {...line} />;
  if (mood === 'sleep') return <Path d="M95 118 Q100 122 105 118" {...line} />;
  return <Path d="M100 111 L100 115 M88 115 Q94 123 100 115 Q106 123 112 115" {...line} />;
}

function Head({ mood }: { mood: MascotMood }) {
  const droop = mood === 'sad';
  return (
    <G>
      {/* Ears */}
      <G transform={droop ? 'rotate(-16 70 62)' : undefined}>
        <Path d="M48 76 L40 24 Q39 14 48 17 L92 44 Z" fill={C.fur} {...OUTLINE} />
        <Path d="M55 63 L50 31 L79 47 Z" fill={C.pink} />
      </G>
      <G transform={droop ? 'rotate(16 130 62)' : undefined}>
        <Path d="M152 76 L160 24 Q161 14 152 17 L108 44 Z" fill={C.fur} {...OUTLINE} />
        <Path d="M145 63 L150 31 L121 47 Z" fill={C.pink} />
      </G>
      {/* Head and tabby stripes */}
      <Ellipse cx={100} cy={92} rx={62} ry={55} fill={C.fur} {...OUTLINE} />
      <G stroke={C.stripe} strokeWidth={5} strokeLinecap="round">
        <Path d="M100 43 L100 57" />
        <Path d="M85 47 L88 59" />
        <Path d="M115 47 L112 59" />
      </G>
      {/* Muzzle, blush and whiskers */}
      <Ellipse cx={100} cy={117} rx={33} ry={21} fill={C.white} />
      <Ellipse cx={64} cy={109} rx={9} ry={6} fill={C.pink} opacity={0.4} />
      <Ellipse cx={136} cy={109} rx={9} ry={6} fill={C.pink} opacity={0.4} />
      <G stroke={C.line} strokeWidth={2.6} strokeLinecap="round" opacity={0.6}>
        <Path d="M72 114 L46 109" />
        <Path d="M72 121 L48 127" />
        <Path d="M128 114 L154 109" />
        <Path d="M128 121 L152 127" />
      </G>
      <Eyes mood={mood} />
      {/* Nose */}
      <Path d="M92 103 Q100 98 108 103 Q102 111 100 111 Q98 111 92 103 Z" fill={C.pink} stroke={C.line} strokeWidth={2.5} strokeLinejoin="round" />
      <Mouth mood={mood} />
    </G>
  );
}

export function Mascot({ mood = 'happy', size = 120 }: MascotProps) {
  const tilt = mood === 'think' ? -7 : mood === 'sleep' ? 7 : 0;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {/* Tail */}
      <Path d="M140 174 C178 176 186 136 165 120" fill="none" stroke={C.line} strokeWidth={19} strokeLinecap="round" />
      <Path d="M140 174 C178 176 186 136 165 120" fill="none" stroke={C.fur} strokeWidth={11} strokeLinecap="round" />

      {/* Arms that sit behind the body */}
      {mood === 'cheer' ? (
        <G>
          <Arm from={[68, 150]} to={[25, 97]} />
          <Arm from={[132, 150]} to={[175, 97]} />
        </G>
      ) : null}
      {mood === 'wave' ? <Arm from={[136, 150]} to={[176, 92]} /> : null}

      {/* Body, belly, collar and feet */}
      <Ellipse cx={100} cy={158} rx={48} ry={34} fill={C.fur} {...OUTLINE} />
      <Ellipse cx={100} cy={166} rx={28} ry={21} fill={C.white} />
      <Path d="M57 136 Q100 158 143 136 L145 147 Q100 171 55 147 Z" fill={C.jade} {...OUTLINE} strokeWidth={4} />
      <Circle cx={100} cy={160} r={8} fill={C.gold} stroke={C.line} strokeWidth={3.5} />
      <Path d="M100 161 L100 166" stroke={C.line} strokeWidth={2.5} strokeLinecap="round" />
      <Ellipse cx={80} cy={188} rx={15} ry={9} fill={C.white} {...OUTLINE} strokeWidth={4.5} />
      <Ellipse cx={120} cy={188} rx={15} ry={9} fill={C.white} {...OUTLINE} strokeWidth={4.5} />

      {/* Head (tilted for think and sleep) */}
      <G transform={tilt ? `rotate(${tilt} 100 100)` : undefined}>
        <Head mood={mood} />
      </G>

      {/* Things in front of the body */}
      {mood === 'think' ? <Arm from={[132, 156]} to={[118, 140]} /> : null}
      {mood === 'sad' ? (
        <G>
          <Path
            d="M100 182 C80 170 82 150 93 152 C97 153 100 157 100 160 C100 157 103 153 107 152 C118 150 120 170 100 182 Z"
            fill={C.pink}
            stroke={C.line}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <Circle cx={81} cy={168} r={10} fill={C.white} {...OUTLINE} strokeWidth={4.5} />
          <Circle cx={119} cy={168} r={10} fill={C.white} {...OUTLINE} strokeWidth={4.5} />
        </G>
      ) : null}

      {/* Extras */}
      {mood === 'cheer' ? (
        <G>
          <Path d={sparkle(26, 44, 13)} fill={C.gold} stroke={C.line} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d={sparkle(176, 38, 11)} fill={C.pink} stroke={C.line} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d={sparkle(182, 78, 7)} fill={C.gold} stroke={C.line} strokeWidth={2} strokeLinejoin="round" />
        </G>
      ) : null}
      {mood === 'wave' ? (
        <G fill="none" stroke={C.jade} strokeWidth={4} strokeLinecap="round">
          <Path d="M164 72 Q176 63 188 70" />
          <Path d="M160 59 Q177 47 194 57" />
        </G>
      ) : null}
      {mood === 'think' ? (
        <G>
          <Path d="M152 24 Q152 12 164 12 Q176 12 176 24 Q176 32 166 36 L166 43" fill="none" stroke={C.jade} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={166} cy={54} r={4.2} fill={C.jade} />
        </G>
      ) : null}
      {mood === 'sleep' ? (
        <G fill="none" stroke={C.jade} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M144 30 L160 30 L144 46 L160 46" strokeWidth={5} />
          <Path d="M166 10 L178 10 L166 22 L178 22" strokeWidth={4} />
        </G>
      ) : null}
    </Svg>
  );
}
