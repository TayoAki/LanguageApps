import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Chip, Shake, Txt, canSpeak, haptic, sfx, shade, useApp, withAlpha, type CustomExerciseProps, type Item } from '@langapps/engine';

/** Data for an `arabizi-match` exercise: learned item ids whose script and Arabizi get matched. */
export interface ArabiziMatchData {
  /** 3–5 item ids work best. Every item needs a `roman`. */
  ids: string[];
  prompt?: string;
}

interface Pair {
  text: string;
  roman: string;
  meaning: string;
  say: string | null;
}

/** Left-to-right mark: keeps “7 = ح” in that order even though it contains Arabic. */
const LRM = '‎';

/** Arabizi symbols worth a reminder, shown as a small key above the game. */
const KEY: [RegExp, string][] = [
  [/2/, `${LRM}2 = ء or ق`],
  [/3/, `${LRM}3 = ع`],
  [/7/, `${LRM}7 = ح`],
  [/kh/, `${LRM}kh = خ`],
  [/gh/, `${LRM}gh = غ`],
  [/sh/, `${LRM}sh = ش`],
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Two column orders where no row starts out already matched. */
function columns(n: number, seed: number): { left: number[]; right: number[] } {
  const rand = rng(seed);
  const idx = Array.from({ length: n }, (_, i) => i);
  const left = shuffled(idx, rand);
  for (let tries = 0; tries < 12; tries++) {
    const right = shuffled(idx, rand);
    if (right.every((r, row) => r !== left[row])) return { left, right };
  }
  return { left, right: left.map((_, row) => left[(row + 1) % n]) };
}

const sayOf = (it: Item): string | null => (it.say === false ? null : (it.say || it.text).trim() || null);

/**
 * Reading builder: match each word in Arabic script to its Arabizi spelling.
 * Finishes itself once every pair is found; one slip is forgiven.
 */
export function ArabiziMatch({ data, status, complete, speak }: CustomExerciseProps<ArabiziMatchData>) {
  const { index, theme: t } = useApp();
  const pairs = useMemo<Pair[]>(
    () =>
      (data?.ids ?? [])
        .map((id) => index.items[id])
        .filter((it): it is Item => !!it && !!it.roman)
        .map((it) => ({ text: it.text, roman: it.roman as string, meaning: it.meaning, say: sayOf(it) })),
    [data, index],
  );
  const order = useMemo(() => columns(pairs.length, hash(pairs.map((p) => p.text).join('|'))), [pairs]);
  const key = useMemo(() => KEY.filter(([re]) => pairs.some((p) => re.test(p.roman))).map(([, label]) => label), [pairs]);

  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<{ l: number; r: number } | null>(null);
  const [shake, setShake] = useState(0);
  const mistakes = useRef(0);
  const finished = useRef(false);
  const locked = status !== 'answering' || finished.current;

  const tryMatch = (l: number | null, r: number | null) => {
    if (l === null || r === null || bad) return;
    if (l === r) {
      sfx('correct');
      haptic('success');
      const p = pairs[l];
      if (p.say && canSpeak(p.say)) speak(p.say);
      const next = [...done, l];
      setDone(next);
      setSelL(null);
      setSelR(null);
      if (next.length === pairs.length) {
        finished.current = true;
        setTimeout(() => complete({ correct: mistakes.current <= 1, answer: pairs.map((x) => `${x.roman} = ${x.text}`).join('\n') }), 450);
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

  const cell = (i: number, side: 'l' | 'r') => {
    const p = pairs[i];
    const isDone = done.includes(i);
    const isSel = side === 'l' ? selL === i : selR === i;
    const isBad = !!bad && (side === 'l' ? bad.l === i : bad.r === i);
    const border = isBad ? t.colors.danger : isSel ? t.colors.secondary : isDone ? t.colors.success : t.colors.border;
    const bg = isBad ? t.colors.dangerBg : isSel ? withAlpha(t.colors.secondary, 0.12) : isDone ? t.colors.successBg : t.colors.surface;
    return (
      <Pressable
        key={side + i}
        testID={`match-${side}-${i}`}
        accessibilityRole="button"
        accessibilityLabel={side === 'l' ? p.text : p.roman}
        accessibilityState={{ selected: isSel, disabled: isDone || locked }}
        disabled={isDone || locked}
        onPress={() => {
          haptic('tap');
          if (side === 'l') {
            setSelL(i);
            tryMatch(i, selR);
          } else {
            setSelR(i);
            tryMatch(selL, i);
          }
        }}
        style={({ pressed }) => ({
          minHeight: 68,
          borderRadius: 14,
          borderWidth: 2,
          borderBottomWidth: pressed ? 2 : 4,
          transform: [{ translateY: pressed ? 2 : 0 }],
          borderColor: border,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 8,
          paddingVertical: 6,
        })}
      >
        {side === 'l' ? (
          <Text
            style={{
              fontFamily: t.fonts.heavy,
              fontSize: 22,
              lineHeight: 36,
              color: isDone ? shade(t.colors.success, -0.35) : t.colors.text,
              textAlign: 'center',
              writingDirection: 'rtl',
            }}
          >
            {p.text}
          </Text>
        ) : (
          <>
            <Text style={{ fontFamily: t.fonts.bold, fontSize: 18, lineHeight: 24, color: isDone ? shade(t.colors.success, -0.35) : t.colors.text, textAlign: 'center' }}>
              {p.roman}
            </Text>
            {isDone ? (
              <Text numberOfLines={2} style={{ fontFamily: t.fonts.medium, fontSize: 12, lineHeight: 15, color: t.colors.textMuted, textAlign: 'center' }}>
                {p.meaning}
              </Text>
            ) : null}
          </>
        )}
      </Pressable>
    );
  };

  if (pairs.length < 2) {
    return (
      <View style={{ gap: 12 }}>
        <Txt variant="h2">This exercise isn’t available.</Txt>
      </View>
    );
  }

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <Txt variant="h1">{data?.prompt ?? 'Match the Arabic to its Arabizi'}</Txt>
        <Txt variant="small" muted>
          Read the letters, then tap a pair. You’ll hear each word when you get it.
        </Txt>
      </View>
      {key.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} accessibilityLabel={`Arabizi key: ${key.join(', ')}`}>
          {key.map((k) => (
            <Chip key={k} label={k} color={shade(t.colors.primary, -0.2)} bg={withAlpha(t.colors.primary, 0.1)} style={{ height: 30 }} />
          ))}
        </View>
      ) : null}
      <Shake trigger={shake}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 10 }}>{order.left.map((i) => cell(i, 'l'))}</View>
          <View style={{ flex: 1, gap: 10 }}>{order.right.map((i) => cell(i, 'r'))}</View>
        </View>
      </Shake>
    </View>
  );
}
