import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, withAlpha } from '@langapps/engine';

import { LETTER_IMAGES, lettersOf } from './letters';

/** Letter images in a row. Spaces in `word` become gaps. Captions show the letter under each hand. */
export function FingerspellStrip({
  word,
  size = 48,
  captions = true,
  highlight,
  style,
}: {
  word: string;
  size?: number;
  captions?: boolean;
  /** Index (counting letters only) to highlight, e.g. while it plays. */
  highlight?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  let n = -1;
  const parts = word.toUpperCase().split('');
  return (
    <View
      accessible
      accessibilityLabel={captions ? `Fingerspelled: ${lettersOf(word).join(', ')}` : 'Fingerspelled word'}
      style={[{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }, style]}
    >
      {parts.map((ch, i) => {
        if (ch === ' ') return <View key={i} style={{ width: size * 0.4 }} />;
        const src = LETTER_IMAGES[ch];
        if (src === undefined) return null;
        n += 1;
        const on = highlight === n;
        return (
          <View key={i} style={{ alignItems: 'center', gap: 2 }}>
            <View
              style={{
                width: size,
                height: Math.round(size * 1.18),
                borderRadius: 10,
                borderWidth: 2,
                borderColor: on ? t.colors.primary : t.colors.border,
                backgroundColor: on ? withAlpha(t.colors.primary, 0.08) : '#FFFFFF',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image source={src} style={{ width: size * 0.84, height: size * 1.02 }} resizeMode="contain" />
            </View>
            {captions ? (
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: Math.max(12, Math.round(size * 0.3)), color: t.colors.text }}>{ch}</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/**
 * Flashes a word's letters one at a time, the way a signer's hand changes shape.
 * Each letter shows for `ms` (minus a short blank gap so repeated letters stay distinct),
 * and a repeated letter shifts sideways, like the small slide signers use for double letters.
 * Increase `playKey` to play (again). 0 means idle.
 */
export function LetterFlash({
  word,
  ms,
  size = 180,
  playKey,
  onDone,
  onLetter,
  idle,
  done,
}: {
  word: string;
  ms: number;
  size?: number;
  playKey: number;
  onDone?: () => void;
  /** Called with the letter index as each letter appears. */
  onLetter?: (i: number) => void;
  /** Shown before the first play. */
  idle?: React.ReactNode;
  /** Shown after playing. */
  done?: React.ReactNode;
}) {
  const t = useTheme();
  const letters = useMemo(() => lettersOf(word), [word]);
  const [pos, setPos] = useState(-1);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const doneRef = useRef(onDone);
  const letterRef = useRef(onLetter);
  doneRef.current = onDone;
  letterRef.current = onLetter;

  useEffect(() => {
    if (!playKey) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const gap = Math.max(60, Math.min(140, Math.round(ms * 0.2)));
    const show = Math.max(90, ms - gap);
    setPhase('playing');
    setPos(-1);
    let at = 250;
    letters.forEach((_, k) => {
      timers.push(
        setTimeout(() => {
          setPos(k);
          letterRef.current?.(k);
        }, at),
      );
      at += show;
      timers.push(setTimeout(() => setPos(-1), at));
      at += gap;
    });
    timers.push(
      setTimeout(() => {
        setPhase('done');
        doneRef.current?.();
      }, at),
    );
    return () => timers.forEach(clearTimeout);
  }, [playKey, ms, letters]);

  const L = pos >= 0 ? letters[pos] : null;
  const repeat = pos > 0 && letters[pos] === letters[pos - 1];
  const unique = Array.from(new Set(letters));
  return (
    <View
      accessible
      accessibilityLabel="Fingerspelling playback"
      style={{
        width: size,
        height: size,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: t.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Keep this word's images decoded so playback doesn't stutter. */}
      <View pointerEvents="none" style={{ position: 'absolute', opacity: 0, flexDirection: 'row' }}>
        {unique.map((u) => (
          <Image key={u} source={LETTER_IMAGES[u]} style={{ width: 8, height: 8 }} />
        ))}
      </View>
      {phase === 'playing' && L ? (
        <Image
          source={LETTER_IMAGES[L]}
          style={{ width: size * 0.78, height: size * 0.82, transform: [{ translateX: repeat ? size * 0.12 : 0 }] }}
          resizeMode="contain"
        />
      ) : phase === 'playing' ? null : phase === 'done' ? (
        done ?? <Text style={{ fontFamily: t.fonts.heavy, fontSize: size * 0.32, color: withAlpha(t.colors.primary, 0.35) }}>?</Text>
      ) : (
        idle ?? <Text style={{ fontFamily: t.fonts.heavy, fontSize: size * 0.28, color: withAlpha(t.colors.primary, 0.35) }}>▶</Text>
      )}
    </View>
  );
}
