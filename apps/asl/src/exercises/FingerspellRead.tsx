import React, { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Chip, OptionCard, Txt, useTheme, type CustomExerciseProps } from '@langapps/engine';

import { FingerspellStrip, LetterFlash } from '../sign/Fingerspelling';
import { spelled } from '../sign/letters';

/** Data for the `fingerspell-read` custom exercise. */
export interface FingerspellReadData {
  /** The fingerspelled word, A-Z. */
  word: string;
  /** 3-4 choices in capitals, including `word`. They're shuffled on screen. */
  options: string[];
  /** Milliseconds per letter (default 900). */
  ms?: number;
  /** Instruction (default "Read the fingerspelling"). */
  prompt?: string;
}

function shuffled<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Letter images flash one at a time at a set speed; the learner picks the word.
 * Replay and a slower speed are always available. After grading, the letters stay on screen with captions.
 */
export function FingerspellRead({ data, status, setCheck }: CustomExerciseProps<FingerspellReadData>) {
  const t = useTheme();
  const ms = data.ms ?? 900;
  const options = useMemo(() => shuffled(data.options), [data]);
  const [sel, setSel] = useState<number | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setPlayKey(1), 450);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    setCheck(sel === null ? null : () => ({ correct: options[sel] === data.word, answer: spelled(data.word) }));
  }, [sel, options, data.word, setCheck]);

  const play = (slower: boolean) => {
    setSlow(slower);
    setPlayKey((k) => k + 1);
  };

  const stateOf = (i: number) => {
    if (status === 'answering') return sel === i ? 'selected' : 'idle';
    if (options[i] === data.word) return 'correct';
    if (i === sel) return 'wrong';
    return 'disabled';
  };

  return (
    <View style={{ gap: 16 }}>
      <Txt variant="h1">{data.prompt ?? 'Read the fingerspelling'}</Txt>
      <View style={{ alignItems: 'center', gap: 10 }}>
        <LetterFlash word={data.word} ms={slow ? Math.round(ms * 1.6) : ms} size={176} playKey={playKey} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Replay" emoji="🔁" onPress={() => play(false)} />
          <Chip label="Slower" emoji="🐢" onPress={() => play(true)} />
        </View>
        <Text style={{ fontFamily: t.fonts.medium, fontSize: 13, color: t.colors.textMuted, textAlign: 'center' }}>
          Watch the whole word, then pick it below.
        </Text>
      </View>
      {status !== 'answering' ? <FingerspellStrip word={data.word} size={46} captions /> : null}
      <View style={{ gap: 10 }}>
        {options.map((o, i) => (
          <OptionCard
            key={o}
            badge={String(i + 1)}
            state={stateOf(i)}
            accessibilityLabel={o}
            onPress={status === 'answering' ? () => setSel(i) : undefined}
          >
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, letterSpacing: 1.5, color: t.colors.text }}>{o}</Text>
          </OptionCard>
        ))}
      </View>
    </View>
  );
}
