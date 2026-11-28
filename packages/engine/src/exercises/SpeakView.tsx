import React, { useEffect } from 'react';
import { Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { canSpeak, speak } from '../audio/audio';
import { PopIn } from '../components/feedback';
import { ItemTarget, SpeakerButton } from '../components/learning';
import { Card, Txt } from '../components/primitives';
import { sayOf } from '../logic/generator';
import type { SpeakExercise } from '../types';
import { withAlpha } from '../theme/theme';
import type { ExerciseViewProps } from './types';

/** Say it out loud (or sign it). Private and self-checked: nothing is recorded. */
export function SpeakView({ exercise: ex }: ExerciseViewProps<SpeakExercise>) {
  const { theme: t, index, config } = useApp();
  const item = index.items[ex.item];
  const sign = !config.course.speechLocale;
  const say = item ? sayOf(item) : null;
  useEffect(() => {
    if (say && canSpeak(say)) {
      const id = setTimeout(() => speak(say), 300);
      return () => clearTimeout(id);
    }
  }, [say]);
  if (!item) return null;
  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{ex.prompt ?? (sign ? 'Sign it yourself' : 'Say it out loud')}</Txt>
      <PopIn>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 12 }}>
          <ItemTarget item={item} variant="hero" size="lg" context="question" />
          <Txt variant="h3" muted center>
            {item.meaning}
          </Txt>
          {say ? <SpeakerButton text={say} size="md" slowToo /> : null}
        </Card>
      </PopIn>
      <View style={{ flexDirection: 'row', gap: 10, backgroundColor: withAlpha(t.colors.secondary, 0.12), borderRadius: 14, padding: 12 }}>
        <Text style={{ fontSize: 18 }}>{sign ? '🪞' : '🗣️'}</Text>
        <Txt variant="small" style={{ flex: 1 }}>
          {sign
            ? 'Sign it 3 times, slowly, then at normal speed. Watch your hands, or use a mirror.'
            : 'Listen, then say it 3 times: slow, normal, then like you mean it. Only you can hear this. Nothing is recorded.'}
        </Txt>
      </View>
    </View>
  );
}
