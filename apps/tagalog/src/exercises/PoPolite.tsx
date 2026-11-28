import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  Card,
  FadeUp,
  PopIn,
  SpeakerButton,
  TargetText,
  Tile,
  TipBox,
  Txt,
  canSpeak,
  haptic,
  shade,
  useApp,
  withAlpha,
  type CustomExerciseProps,
} from '@langapps/engine';

/**
 * "Po-polite": turn a casual sentence into the respectful form for an elder.
 * The learner rebuilds the sentence from tiles, adding po (and kayo, opo…) in the right slot.
 * Content lives in the course files as `{ type: 'custom', kind: 'po-polite', data }`.
 */
export interface PoPoliteData {
  /** Who you're talking to, e.g. "Lola". */
  to: string;
  /** Emoji avatar for that person. */
  avatar: string;
  /** The casual sentence, as you'd say it to a friend. */
  casual: string;
  /** English meaning (same for both versions). */
  meaning: string;
  /** The polite sentence exactly as written. */
  polite: string;
  /** Correct tiles in order (no punctuation). */
  answer: string[];
  /** Other accepted tile orders. */
  alternatives?: string[][];
  /** Wrong tiles mixed into the bank (usually the casual words that must change). */
  distractors?: string[];
  /** Optional rule reminder, revealed with the Hint button. */
  hint?: string;
}

/** Words that carry respect, highlighted in the answer. */
const RESPECT = new Set(['po', 'opo', 'ho', 'oho', 'kayo', 'ninyo', 'nyo', 'inyo']);

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[.,!?¿¡"“”'’…]/g, '')
    .trim();

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small seeded PRNG so the tile order is stable across re-renders. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isValid(d: Partial<PoPoliteData> | undefined): d is PoPoliteData {
  return !!d && typeof d.casual === 'string' && typeof d.polite === 'string' && Array.isArray(d.answer) && d.answer.length > 0;
}

function Highlighted({ sentence, color }: { sentence: string; color: string }) {
  const { theme: t } = useApp();
  const words = sentence.split(/\s+/);
  return (
    <Text style={{ fontFamily: t.fonts.heavy, fontSize: 24, lineHeight: 34, color: t.colors.text }}>
      {words.map((w, i) => {
        const strong = RESPECT.has(norm(w));
        return (
          <Text key={i}>
            {i > 0 ? ' ' : ''}
            <Text style={strong ? { color: shade(color, -0.35), backgroundColor: withAlpha(color, 0.3), borderRadius: 6 } : undefined}>{w}</Text>
          </Text>
        );
      })}
    </Text>
  );
}

function Tag({ label, color }: { label: string; color: string }) {
  const { theme: t } = useApp();
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, backgroundColor: withAlpha(color, 0.14) }}>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, letterSpacing: 0.8, color: shade(color, -0.3) }}>{label}</Text>
    </View>
  );
}

export function PoPolite({ data, status, setCheck, complete, speak }: CustomExerciseProps<PoPoliteData>) {
  const { theme: t } = useApp();
  const ok = isValid(data);
  const bank = useMemo(() => {
    if (!ok) return [];
    const words = [...data.answer, ...(data.distractors ?? [])].map((w, i) => ({ w, i }));
    const next = rng(hash(data.polite));
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    // Never hand the learner the tiles already in the right order.
    if (words.slice(0, data.answer.length).every((x, k) => x.w === data.answer[k])) words.push(words.shift()!);
    return words;
  }, [data, ok]);
  const [picked, setPicked] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (!ok) return;
    if (!picked.length) {
      setCheck(null);
      return;
    }
    setCheck(() => {
      const got = picked.map((i) => norm(bank.find((b) => b.i === i)?.w ?? '')).join(' ');
      const right = [data.answer, ...(data.alternatives ?? [])].some((a) => a.map(norm).join(' ') === got);
      if (right && canSpeak(data.polite)) speak(data.polite);
      return { correct: right, answer: data.polite };
    });
  }, [picked, bank, data, ok, setCheck, speak]);

  // Bad data should never block a lesson: skip the step without grading.
  useEffect(() => {
    if (!ok) complete({ correct: true, ungraded: true });
  }, [ok, complete]);
  if (!ok) return null;

  const locked = status !== 'answering';
  const tileState = status === 'correct' ? 'correct' : status === 'wrong' ? 'wrong' : 'idle';
  const politeColor = t.colors.accent;

  return (
    <View style={{ gap: 16 }}>
      <Txt variant="h1">Make it polite</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: withAlpha(t.colors.primary, 0.14),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 24 }}>{data.avatar}</Text>
        </View>
        <Txt variant="bodyBold" style={{ flex: 1 }}>
          You’re talking to {data.to}. Say it with respect.
        </Txt>
      </View>

      <PopIn>
        <Card style={{ gap: 8 }}>
          <Tag label="CASUAL · TO A FRIEND" color={t.colors.secondary} />
          <TargetText text={data.casual} size="md" center={false} />
          <Txt variant="small" muted>
            {data.meaning}
          </Txt>
        </Card>
      </PopIn>

      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 12,
            backgroundColor: withAlpha(politeColor, 0.22),
          }}
        >
          <Text style={{ fontSize: 14 }}>⬇️</Text>
          <Text style={{ fontFamily: t.fonts.heavy, fontSize: 13, color: t.colors.text }}>to {data.to}, with po</Text>
        </View>
      </View>

      <View
        accessibilityLabel="Your polite sentence"
        style={{
          minHeight: 72,
          borderRadius: 16,
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: locked ? (status === 'correct' ? t.colors.success : t.colors.danger) : withAlpha(politeColor, 0.9),
          backgroundColor: withAlpha(politeColor, 0.06),
          padding: 10,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          alignContent: 'flex-start',
        }}
      >
        {picked.length === 0 ? (
          <Txt variant="small" muted style={{ alignSelf: 'center', paddingHorizontal: 4 }}>
            Tap the tiles in order
          </Txt>
        ) : null}
        {picked.map((i) => {
          const tile = bank.find((b) => b.i === i);
          if (!tile) return null;
          return (
            <Tile
              key={i}
              label={tile.w}
              state={tileState}
              onPress={locked ? undefined : () => setPicked((p) => p.filter((x) => x !== i))}
            />
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {bank.map(({ w, i }) => (
          <Tile
            key={i}
            testID={`po-tile-${i}`}
            label={w}
            used={picked.includes(i)}
            onPress={
              locked
                ? undefined
                : () => {
                    setPicked((p) => [...p, i]);
                    if (canSpeak(w)) speak(w);
                  }
            }
          />
        ))}
      </View>

      {data.hint && !locked ? (
        showHint ? (
          <FadeUp>
            <TipBox text={data.hint} />
          </FadeUp>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Show a hint"
            onPress={() => {
              haptic('tap');
              setShowHint(true);
            }}
            style={({ pressed }) => ({ alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, color: t.colors.primary }}>💡 Need a hint?</Text>
          </Pressable>
        )
      ) : null}

      {locked ? (
        <FadeUp>
          <Card style={{ gap: 8 }}>
            <Tag label={`POLITE · TO ${data.to.toUpperCase()}`} color={t.colors.success} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Highlighted sentence={data.polite} color={politeColor} />
              </View>
              <SpeakerButton text={data.polite} size="sm" />
            </View>
          </Card>
        </FadeUp>
      ) : null}
    </View>
  );
}
