import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, speak } from '../audio/audio';
import { MascotBubble, Tile } from '../components/learning';
import { Txt } from '../components/primitives';
import { gradeBuild } from '../logic/generator';
import { mulberry32, shuffle } from '../logic/random';
import type { BuildExercise } from '../types';
import type { ExerciseViewProps } from './types';

/** Translate by tapping word tiles into the answer line. */
export function BuildView({ exercise: ex, status, setCheck }: ExerciseViewProps<BuildExercise>) {
  const { theme: t, config } = useApp();
  const target = ex.target !== false;
  const rtl = target && !!config.course.rtl;
  const bank = useMemo(() => {
    const words = [...ex.answer, ...(ex.distractors ?? [])];
    const seed = words.join('|').length * 7919 + ex.question.length;
    return shuffle(words.map((w, i) => ({ w, i })), mulberry32(seed));
  }, [ex]);
  const [picked, setPicked] = useState<number[]>([]);

  useEffect(() => {
    if (!picked.length) return setCheck(null);
    setCheck(() => {
      const words = picked.map((i) => bank.find((b) => b.i === i)!.w);
      const ok = gradeBuild(ex, words);
      if (ok && ex.say && canSpeak(ex.say)) speak(ex.say);
      return { correct: ok, answer: ex.answer.join(' ') };
    });
  }, [picked, bank, ex, setCheck]);

  const locked = status !== 'answering';
  const tileState = status === 'correct' ? 'correct' : status === 'wrong' ? 'wrong' : 'idle';

  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{ex.prompt}</Txt>
      <MascotBubble text={ex.question} mood="think" size={78} />
      <View
        style={{
          minHeight: 120,
          borderTopWidth: 2,
          borderBottomWidth: 2,
          borderColor: t.colors.border,
          paddingVertical: 12,
          flexDirection: rtl ? 'row-reverse' : 'row',
          flexWrap: 'wrap',
          gap: 8,
          alignContent: 'flex-start',
        }}
        accessibilityLabel="Your answer"
      >
        {picked.map((i) => {
          const tile = bank.find((b) => b.i === i)!;
          return (
            <Tile
              key={i}
              label={tile.w}
              target={target}
              state={tileState}
              onPress={locked ? undefined : () => setPicked((p) => p.filter((x) => x !== i))}
            />
          );
        })}
      </View>
      <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {bank.map(({ w, i }) => (
          <Tile
            key={i}
            testID={`tile-${i}`}
            label={w}
            target={target}
            used={picked.includes(i)}
            onPress={
              locked
                ? undefined
                : () => {
                    setPicked((p) => [...p, i]);
                    if (target && canSpeak(w) && config.course.speechLocale) speak(w);
                  }
            }
          />
        ))}
      </View>
    </View>
  );
}
