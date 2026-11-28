import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { haptic, shade, useTheme, withAlpha } from '@langapps/engine';

import type { ToneId } from '../course/tones';
import { glossOf, toneName, toneOf } from './toneLogic';

/** Pitch contours, drawn in a 40 x 24 box: high is up. */
const CONTOURS: Record<ToneId, string> = {
  ngang: 'M4 9 L36 9',
  huyen: 'M4 9 L36 18',
  sac: 'M4 19 L36 4',
  hoi: 'M4 9 Q16 25 36 11',
  nga: 'M4 14 L15 8 L21 15 L36 4',
  nang: 'M4 14 L27 21',
};

/** A tiny drawing of how a tone's pitch moves. */
export function ToneGlyph({ tone, color, width = 34 }: { tone: ToneId; color: string; width?: number }) {
  return (
    <Svg width={width} height={(width * 24) / 40} viewBox="0 0 40 24">
      <Path d={CONTOURS[tone]} fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      {tone === 'nang' ? <Circle cx={33} cy={21} r={2.6} fill={color} /> : null}
    </Svg>
  );
}

export type ToneTileState = 'idle' | 'selected' | 'correct' | 'wrong' | 'off';

/** One answer tile: the syllable, its tone name and contour, and (after answering) its meaning. */
export function ToneTile({
  syllable,
  state,
  showGloss,
  onPress,
}: {
  syllable: string;
  state: ToneTileState;
  showGloss: boolean;
  onPress?: () => void;
}) {
  const t = useTheme();
  const c = t.colors;
  const look = {
    idle: { border: c.border, bg: c.surface },
    selected: { border: c.secondary, bg: withAlpha(c.secondary, 0.12) },
    correct: { border: c.success, bg: c.successBg },
    wrong: { border: c.danger, bg: c.dangerBg },
    off: { border: c.border, bg: c.surface },
  }[state];
  const tone = toneOf(syllable);
  const gloss = glossOf(syllable);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${syllable}, ${toneName(tone)} tone${showGloss && gloss ? `, ${gloss}` : ''}`}
      accessibilityState={{ selected: state === 'selected' }}
      disabled={!onPress}
      onPress={() => {
        haptic('tap');
        onPress?.();
      }}
      style={({ pressed }) => ({
        width: '48%',
        minHeight: 112,
        borderRadius: 18,
        borderWidth: 2,
        borderBottomWidth: pressed ? 2 : 5,
        transform: [{ translateY: pressed ? 3 : 0 }],
        borderColor: look.border,
        backgroundColor: look.bg,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 8,
        gap: 4,
        opacity: state === 'off' ? 0.6 : 1,
      })}
    >
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 34, lineHeight: 44, color: c.text }}>{syllable}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <ToneGlyph tone={tone} color={state === 'idle' || state === 'off' ? c.textMuted : shade(look.border, -0.15)} width={28} />
        <Text style={{ fontFamily: t.fonts.bold, fontSize: 13, color: c.textMuted }}>{toneName(tone)}</Text>
      </View>
      {showGloss && gloss ? (
        <Text style={{ fontFamily: t.fonts.medium, fontSize: 13, lineHeight: 17, color: c.text, textAlign: 'center' }} numberOfLines={2}>
          {gloss}
        </Text>
      ) : null}
    </Pressable>
  );
}
