import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  Card,
  Chip,
  FadeUp,
  OptionCard,
  PopIn,
  TargetText,
  Txt,
  canSpeak,
  shade,
  useTheme,
  withAlpha,
  type CustomExerciseProps,
} from '@langapps/engine';

/**
 * Data for one `spoken-form` exercise: the learner sees the textbook (written) sentence
 * and picks how a Brazilian would actually say it. Every option is real, natural speech;
 * only one says the same thing as the written sentence (e.g. tô = I am, tá = it is / you are).
 */
export interface SpokenFormData {
  /** Textbook / written Portuguese, e.g. "Você está bem?". */
  written: string;
  /** English meaning of the sentence. */
  meaning: string;
  /** Spoken candidates. Exactly one matches `written`. */
  options: string[];
  /** Index of the natural spoken form. */
  answer: number;
  /** What shrinks in speech, shown after answering, e.g. ["você → cê", "está → tá"]. */
  swaps?: string[];
}

function isSpokenFormData(d: unknown): d is SpokenFormData {
  if (!d || typeof d !== 'object') return false;
  const x = d as Partial<SpokenFormData>;
  return (
    typeof x.written === 'string' &&
    typeof x.meaning === 'string' &&
    Array.isArray(x.options) &&
    x.options.length >= 2 &&
    typeof x.answer === 'number' &&
    x.answer >= 0 &&
    x.answer < x.options.length
  );
}

type OptionLook = 'idle' | 'selected' | 'correct' | 'wrong' | 'disabled';

export function SpokenForm({ data, status, setCheck, complete, speak }: CustomExerciseProps<SpokenFormData>) {
  const t = useTheme();
  const valid = isSpokenFormData(data);
  const [sel, setSel] = useState<number | null>(null);

  // Malformed content should never block a lesson: skip the step quietly.
  useEffect(() => {
    if (!valid) complete({ correct: true, ungraded: true });
  }, [valid, complete]);

  useEffect(() => {
    if (!valid) return;
    setCheck(
      sel === null
        ? null
        : () => {
            const answer = data.options[data.answer];
            const correct = sel === data.answer;
            if (correct && canSpeak(answer)) speak(answer);
            // `say` gives the feedback sheet an audio button for the natural spoken form.
            return { correct, answer, say: answer };
          },
    );
  }, [valid, sel, data, setCheck, speak]);

  if (!valid) return null;

  const look = (i: number): OptionLook => {
    if (status === 'answering') return sel === i ? 'selected' : 'idle';
    if (i === data.answer) return 'correct';
    if (i === sel) return 'wrong';
    return 'disabled';
  };
  const teal = t.colors.secondary;

  return (
    <View style={{ gap: 18 }}>
      <Txt variant="h1">How would a Brazilian say it?</Txt>
      <PopIn>
        <Card style={{ alignItems: 'center', paddingVertical: 20, gap: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: withAlpha(teal, 0.12),
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 3,
            }}
          >
            <Text style={{ fontSize: 13 }}>📖</Text>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, letterSpacing: 1, color: shade(teal, -0.4) }}>TEXTBOOK</Text>
          </View>
          <TargetText text={data.written} size="lg" />
          <Txt variant="small" muted center>
            {data.meaning}
          </Txt>
          {status !== 'answering' && data.swaps?.length ? (
            <FadeUp>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 4 }}>
                {data.swaps.map((s) => (
                  <Chip key={s} label={s} emoji="✂️" color={shade(teal, -0.4)} bg={withAlpha(teal, 0.12)} />
                ))}
              </View>
            </FadeUp>
          ) : null}
        </Card>
      </PopIn>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 18 }}>🗣️</Text>
        <Txt variant="small" muted style={{ flex: 1 }}>
          Pick how people really say it. Tap an option to hear it.
        </Txt>
      </View>
      <View style={{ gap: 10 }}>
        {data.options.map((opt, i) => (
          <OptionCard
            key={opt}
            badge={String(i + 1)}
            state={look(i)}
            accessibilityLabel={opt}
            onPress={
              status === 'answering'
                ? () => {
                    setSel(i);
                    if (canSpeak(opt)) speak(opt);
                  }
                : undefined
            }
          >
            <TargetText text={opt} size="sm" center={false} />
          </OptionCard>
        ))}
      </View>
    </View>
  );
}
