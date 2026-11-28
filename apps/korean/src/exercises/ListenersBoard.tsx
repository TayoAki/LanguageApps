import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { FadeUp, RegisterTag, SpeakerButton, Txt, haptic, shade, useApp, useProgress, withAlpha } from '@langapps/engine';

import { seededRandom, shuffled } from '../hangul';

/** One listener and the form of the sentence they should hear. */
export interface ListenerRow {
  /** e.g. "Your friend’s grandpa" */
  who: string;
  emoji: string;
  /** The right form for this listener, e.g. "감사합니다". */
  text: string;
  roman: string;
  register: 'casual' | 'polite' | 'formal';
}

/** Data for a `three-listeners` exercise. Lives in the course files. */
export interface ThreeListenersData {
  /** English meaning shared by every row, e.g. "Thank you". */
  meaning: string;
  /** Optional one-line scene. */
  scene?: string;
  /** 2 or 3 listeners, usually casual → polite → formal. */
  rows: ListenerRow[];
}

const hash = (s: string) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

/**
 * One sentence, three listeners: give each listener the right speech level.
 * Tap a phrase to hand it to the highlighted listener; tap a listener to take it back.
 */
export function ListenersBoard({
  data,
  status,
  speak,
  onChange,
}: {
  data: ThreeListenersData;
  status: 'answering' | 'correct' | 'wrong';
  speak: (text: string, slow?: boolean) => void;
  /** true/false once every listener has a phrase, null while some are still empty. */
  onChange: (allRight: boolean | null) => void;
}) {
  const { theme: t } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization);
  const chips = useMemo(() => {
    const list = data.rows.map((r, i) => ({ text: r.text, roman: r.roman, i }));
    let out = shuffled(list, seededRandom(hash(data.meaning)));
    // Never start in the answer order.
    if (out.every((c, k) => c.i === k)) out = [...out.slice(1), out[0]];
    return out;
  }, [data]);
  const [picks, setPicks] = useState<(number | null)[]>(() => data.rows.map(() => null));
  const graded = status !== 'answering';
  const active = graded ? -1 : picks.indexOf(null);

  useEffect(() => {
    if (picks.some((p) => p === null)) onChange(null);
    else onChange(picks.every((p, row) => chips[p as number].text === data.rows[row].text));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks]);

  const pickChip = (c: number) => {
    if (graded || active < 0 || picks.includes(c)) return;
    speak(chips[c].text);
    setPicks((p) => p.map((v, k) => (k === active ? c : v)));
  };
  const clearRow = (row: number) => {
    if (graded || picks[row] === null) return;
    setPicks((p) => p.map((v, k) => (k === row ? null : v)));
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={{ backgroundColor: t.colors.surface, borderRadius: t.radius, borderWidth: 2, borderColor: t.colors.border, padding: 14, gap: 4, alignItems: 'center' }}>
        <Txt variant="label" muted>
          Everyone hears
        </Txt>
        <Txt variant="h1" center>
          “{data.meaning}”
        </Txt>
        {data.scene ? (
          <Txt variant="small" muted center>
            {data.scene}
          </Txt>
        ) : null}
      </View>

      <View style={{ gap: 10 }}>
        {data.rows.map((row, k) => {
          const pick = picks[k];
          const chip = pick === null ? null : chips[pick];
          const right = chip?.text === row.text;
          const border = graded ? (right ? t.colors.success : t.colors.danger) : k === active ? t.colors.secondary : t.colors.border;
          const bg = graded ? (right ? t.colors.successBg : t.colors.dangerBg) : k === active ? withAlpha(t.colors.secondary, 0.08) : t.colors.surface;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={`${row.who}: ${chip ? chip.text : 'no phrase yet'}`}
              disabled={graded || !chip}
              onPress={() => {
                haptic('tap');
                clearRow(k);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                borderWidth: 2,
                borderBottomWidth: 4,
                borderColor: border,
                backgroundColor: bg,
                borderRadius: 16,
                padding: 12,
              }}
            >
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: withAlpha(t.colors.secondary, 0.12), alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 24 }}>{row.emoji}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="caption" muted>
                  {row.who}
                </Txt>
                {chip ? (
                  <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, lineHeight: 27, color: graded && !right ? shade(t.colors.danger, -0.3) : t.colors.text }}>
                    {chip.text}
                    {romanOn ? <Text style={{ fontFamily: t.fonts.medium, fontSize: 14, color: t.colors.textMuted }}>{`  ${chip.roman}`}</Text> : null}
                  </Text>
                ) : (
                  <Text style={{ fontFamily: t.fonts.bold, fontSize: 15, lineHeight: 27, color: k === active ? t.colors.secondary : t.colors.textMuted }}>
                    {k === active ? 'Tap the phrase for them ↓' : '…'}
                  </Text>
                )}
                {graded && !right ? (
                  <Text style={{ fontFamily: t.fonts.heavy, fontSize: 16, color: shade(t.colors.success, -0.35) }}>
                    {`✓ ${row.text}`}
                    {romanOn ? <Text style={{ fontFamily: t.fonts.medium, fontSize: 13 }}>{`  ${row.roman}`}</Text> : null}
                  </Text>
                ) : null}
              </View>
              {graded ? (
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <RegisterTag register={row.register} />
                  <SpeakerButton text={row.text} size="sm" />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {!graded ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {chips.map((c, i) => {
            const used = picks.includes(i);
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={c.text}
                disabled={used}
                onPress={() => {
                  haptic('tap');
                  pickChip(i);
                }}
                style={({ pressed }) => ({
                  minHeight: 52,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 14,
                  borderWidth: 2,
                  borderBottomWidth: pressed ? 2 : 4,
                  transform: [{ translateY: pressed ? 2 : 0 }],
                  borderColor: used ? 'transparent' : t.colors.border,
                  backgroundColor: used ? t.colors.surfaceAlt : t.colors.surface,
                  justifyContent: 'center',
                  alignItems: 'center',
                })}
              >
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 18, color: used ? 'transparent' : t.colors.text }}>{c.text}</Text>
                {romanOn ? <Text style={{ fontFamily: t.fonts.medium, fontSize: 12, color: used ? 'transparent' : t.colors.textMuted }}>{c.roman}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <FadeUp>
          <Txt variant="small" muted center>
            Casual = 반말 (banmal) · Polite = 해요체 (haeyoche) · Formal = 합니다체 (hamnidache)
          </Txt>
        </FadeUp>
      )}
    </View>
  );
}
