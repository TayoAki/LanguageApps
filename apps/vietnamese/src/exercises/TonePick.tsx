import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Card, PopIn, SpeakerButton, TipBox, Txt, canSpeak, useProgress, type CustomExerciseProps } from '@langapps/engine';

import type { TonePickData } from '../course/tones';
import { byToneOrder, glossOf, toneName, toneOf } from './toneLogic';
import { ToneTile, type ToneTileState } from './toneUi';

/**
 * `tone-pick`: hear one syllable, then pick the correctly marked spelling from its tone variants.
 * Without a Vietnamese voice on the device it becomes a reading drill: pick the spelling that means X.
 */
export function TonePick({ data, status, setCheck, speak }: CustomExerciseProps<TonePickData>) {
  const autoplay = useProgress((s) => s.settings.autoplay);
  const [sel, setSel] = useState<string | null>(null);
  const options = useMemo(() => byToneOrder(data.options), [data.options]);
  const answer = data.answer.normalize('NFC');
  const audio = canSpeak(answer);
  const gloss = glossOf(answer);

  useEffect(() => {
    if (!audio || !autoplay) return;
    const id = setTimeout(() => speak(answer), 350);
    return () => clearTimeout(id);
  }, [answer, audio, autoplay, speak]);

  useEffect(() => {
    setCheck(sel === null ? null : () => ({ correct: sel === answer, answer: `${answer} (${toneName(toneOf(answer))} tone)` }));
  }, [sel, answer, setCheck]);

  const answered = status !== 'answering';
  const stateOf = (o: string): ToneTileState => {
    if (!answered) return sel === o ? 'selected' : 'idle';
    if (o === answer) return 'correct';
    if (o === sel) return 'wrong';
    return 'off';
  };

  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">{audio ? data.prompt ?? 'Which one do you hear?' : `Which one means “${gloss ?? answer}”?`}</Txt>
      <PopIn>
        <Card style={{ alignItems: 'center', paddingVertical: 20, gap: 10 }}>
          {audio ? (
            <>
              <SpeakerButton text={answer} size="lg" slowToo />
              <Txt variant="small" muted center>
                {answered ? 'Tap any tile to hear it.' : 'Listen to the pitch: flat, falling, rising or dipping?'}
              </Txt>
            </>
          ) : (
            <TipBox text="No Vietnamese voice on this device yet, so this one is about spelling: each tone mark makes a different word." />
          )}
        </Card>
      </PopIn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
        {options.map((o) => (
          <ToneTile
            key={o}
            syllable={o}
            state={stateOf(o)}
            showGloss={answered}
            onPress={answered ? (audio ? () => speak(o) : undefined) : () => setSel(o)}
          />
        ))}
      </View>
    </View>
  );
}
