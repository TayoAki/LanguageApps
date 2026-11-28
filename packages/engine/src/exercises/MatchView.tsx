import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, haptic, sfx, speak } from '../audio/audio';
import { Shake } from '../components/feedback';
import { Txt } from '../components/primitives';
import { mulberry32, shuffle } from '../logic/random';
import { useProgress } from '../state/store';
import type { MatchExercise } from '../types';
import { withAlpha } from '../theme/theme';
import type { ExerciseViewProps } from './types';

/** Tap a target word, then its meaning. Finishes itself when every pair is matched. */
export function MatchView({ exercise: ex, complete }: ExerciseViewProps<MatchExercise>) {
  const { theme: t, config, index } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization) && !!config.course.hasRomanization;
  const rng = useMemo(() => mulberry32(ex.pairs.length * 31 + ex.pairs[0][0].length), [ex]);
  const left = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ text: p[0], i })), rng), [ex, rng]);
  const right = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ text: p[1], i })), rng), [ex, rng]);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<{ l: number; r: number } | null>(null);
  const [shake, setShake] = useState(0);
  const mistakes = useRef(0);
  const rtl = !!config.course.rtl;

  const tryMatch = (l: number | null, r: number | null) => {
    if (l === null || r === null) return;
    if (l === r) {
      sfx('correct');
      haptic('success');
      const next = [...done, l];
      setDone(next);
      setSelL(null);
      setSelR(null);
      if (next.length === ex.pairs.length) {
        setTimeout(() => complete({ correct: mistakes.current <= 1, answer: ex.pairs.map((p) => `${p[0]} = ${p[1]}`).join('\n') }), 350);
      }
    } else {
      mistakes.current += 1;
      sfx('wrong');
      haptic('error');
      setBad({ l, r });
      setShake((s) => s + 1);
      setTimeout(() => {
        setBad(null);
        setSelL(null);
        setSelR(null);
      }, 450);
    }
  };

  const cell = (text: string, i: number, side: 'l' | 'r') => {
    const isDone = done.includes(i);
    const isSel = side === 'l' ? selL === i : selR === i;
    const isBad = bad && (side === 'l' ? bad.l === i : bad.r === i);
    const roman = side === 'l' && romanOn ? index.byText[text]?.roman : undefined;
    const border = isBad ? t.colors.danger : isSel ? t.colors.secondary : isDone ? t.colors.success : t.colors.border;
    const bg = isBad ? t.colors.dangerBg : isSel ? withAlpha(t.colors.secondary, 0.12) : isDone ? t.colors.successBg : t.colors.surface;
    return (
      <Pressable
        key={side + i}
        testID={`match-${side}-${i}`}
        accessibilityRole="button"
        accessibilityLabel={text}
        disabled={isDone}
        onPress={() => {
          haptic('tap');
          if (side === 'l') {
            setSelL(i);
            if (canSpeak(text) && config.course.speechLocale) speak(text);
            tryMatch(i, selR);
          } else {
            setSelR(i);
            tryMatch(selL, i);
          }
        }}
        style={({ pressed }) => ({
          minHeight: 62,
          borderRadius: 14,
          borderWidth: 2,
          borderBottomWidth: pressed ? 2 : 4,
          transform: [{ translateY: pressed ? 2 : 0 }],
          borderColor: border,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 8,
          paddingVertical: 8,
          opacity: isDone ? 0.45 : 1,
        })}
      >
        <Text
          style={{
            fontFamily: side === 'l' ? t.fonts.heavy : t.fonts.bold,
            fontSize: side === 'l' ? 18 : 15,
            color: t.colors.text,
            textAlign: 'center',
            writingDirection: side === 'l' && rtl ? 'rtl' : 'ltr',
          }}
        >
          {text}
        </Text>
        {roman ? <Text style={{ fontFamily: t.fonts.medium, fontSize: 12, color: t.colors.textMuted, textAlign: 'center' }}>{roman}</Text> : null}
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{ex.prompt ?? 'Tap the matching pairs'}</Txt>
      <Shake trigger={shake}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 10 }}>{left.map((x) => cell(x.text, x.i, 'l'))}</View>
          <View style={{ flex: 1, gap: 10 }}>{right.map((x) => cell(x.text, x.i, 'r'))}</View>
        </View>
      </Shake>
    </View>
  );
}
