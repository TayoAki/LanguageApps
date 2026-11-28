import React, { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { FadeUp, SpeakerButton, TargetText, Txt, useApp, withAlpha, type CustomExerciseProps } from '@langapps/engine';

import { decompose, formula } from '../hangul';
import { BlockBuilder } from './BlockBuilder';

/** Data for a `hangul-block` exercise. Lives in the course files. */
export interface HangulBlockData {
  /** The syllable block to build, e.g. "한". */
  target: string;
  /** Its romanization, e.g. "han". */
  roman: string;
  /** 'copy' (default) shows the block to copy; 'sound' shows only its sound. */
  mode?: 'copy' | 'sound';
  /** A word that uses the block, shown for context, e.g. { text: '한국어', roman: 'hangugeo', meaning: 'Korean' }. */
  word?: { text: string; roman: string; meaning: string };
  /** Wrong tiles to mix in. Default: look-alike letters. */
  distractors?: string[];
  /** Instruction override. */
  prompt?: string;
}

/** Assemble a syllable block from jamo tiles: ㅎ + ㅏ + ㄴ = 한. */
export function HangulBlock({ data, status, setCheck, complete, speak }: CustomExerciseProps<HangulBlockData>) {
  const { theme: t } = useApp();
  const mode = data.mode ?? 'copy';
  const valid = !!data?.target && !!decompose(data.target);

  // Broken data should never block a lesson: skip the step.
  useEffect(() => {
    if (!valid) complete({ correct: true, ungraded: true });
  }, [valid, complete]);

  const onChange = useCallback(
    (built: string | null) => {
      setCheck(
        built
          ? () => {
              const correct = built === data.target;
              if (correct) speak(data.word?.text ?? data.target);
              return { correct, answer: formula(data.target) };
            }
          : null,
      );
    },
    [data, setCheck, speak],
  );

  if (!valid) return null;
  const graded = status !== 'answering';
  const word = data.word;

  return (
    <View style={{ gap: 16 }}>
      <Txt variant="h1">{data.prompt ?? (mode === 'copy' ? 'Build this block' : 'Build the block you hear')}</Txt>
      {word && !graded && word.text !== data.target ? (
        <Txt variant="small" muted>
          {mode === 'copy' ? `It’s in ${word.text} (${word.meaning}).` : `Hint: it’s in the Korean word for “${word.meaning}”.`}
        </Txt>
      ) : null}
      <BlockBuilder target={data.target} roman={data.roman} mode={mode} extra={data.distractors} status={status} speak={speak} onChange={onChange} />
      {word && graded ? (
        <FadeUp>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              backgroundColor: withAlpha(t.colors.accent, 0.14),
              borderRadius: 16,
              padding: 12,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="label" muted>
                In a word
              </Txt>
              <TargetText text={word.text} roman={word.roman} size="md" center={false} showRoman />
              <Txt variant="small" muted>
                {word.meaning}
              </Txt>
            </View>
            <SpeakerButton text={word.text} size="sm" />
          </View>
        </FadeUp>
      ) : null}
    </View>
  );
}
