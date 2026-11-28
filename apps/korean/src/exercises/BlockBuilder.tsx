import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { PopIn, Shake, SpeakerButton, Txt, canSpeak, haptic, shade, useApp, useProgress, withAlpha } from '@langapps/engine';

import { autoDistractors, canEnd, canStart, compose, isVowel, pieces, seededRandom, shuffled } from '../hangul';

export interface BlockBuilderProps {
  /** The block to build, e.g. "한". */
  target: string;
  /** Its romanization, e.g. "han". */
  roman: string;
  /** 'copy' shows the block; 'sound' shows only its sound (romanization and audio). */
  mode: 'copy' | 'sound';
  /** Wrong tiles to mix in. Default: look-alike letters. */
  extra?: string[];
  /** 'answering' until graded. */
  status: 'answering' | 'correct' | 'wrong';
  /** Show the target block even in sound mode (a peek, or after grading). */
  reveal?: boolean;
  speak: (text: string, slow?: boolean) => void;
  /** Called with the composed block once it has a consonant and a vowel, else null. */
  onChange: (built: string | null) => void;
}

type Slot = 'initial' | 'medial' | 'final';

/**
 * Tap jamo tiles to stack a syllable block. Consonants fill the start slot, then the bottom
 * slot; the vowel has its own slot. The block is composed live with Unicode arithmetic.
 */
export function BlockBuilder({ target, roman, mode, extra, status, reveal, speak, onChange }: BlockBuilderProps) {
  const { theme: t } = useApp();
  const romanOn = useProgress((s) => s.settings.romanization);
  const tiles = useMemo(() => {
    const own = pieces(target);
    const wrong = (extra && extra.length ? extra : autoDistractors(target)).filter((j) => !own.includes(j));
    return shuffled([...own, ...wrong], seededRandom(target.charCodeAt(0) * 31 + own.length));
  }, [target, extra]);
  const [slots, setSlots] = useState<Record<Slot, number | null>>({ initial: null, medial: null, final: null });
  const [hint, setHint] = useState<string | null>(null);
  const [bump, setBump] = useState(0);
  const locked = status !== 'answering';

  const jamo = (s: Slot) => (slots[s] === null ? '' : tiles[slots[s] as number]);
  const built = slots.initial !== null && slots.medial !== null ? compose(jamo('initial'), jamo('medial'), jamo('final')) : null;
  const shown = built ?? (jamo('initial') || jamo('medial'));

  // Report the block and say it out loud whenever it changes.
  useEffect(() => {
    onChange(built);
    if (!built || !canSpeak(built)) return;
    const id = setTimeout(() => speak(built), 120);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [built]);

  const used = new Set(Object.values(slots).filter((v): v is number => v !== null));

  const tapTile = (i: number) => {
    if (locked || used.has(i)) return;
    const j = tiles[i];
    setHint(null);
    if (isVowel(j)) {
      if (slots.medial === null) return setSlots((s) => ({ ...s, medial: i }));
      return nudge('One vowel per block. Tap the vowel to take it back.');
    }
    if (slots.initial === null && canStart(j)) return setSlots((s) => ({ ...s, initial: i }));
    if (slots.final === null && canEnd(j)) return setSlots((s) => ({ ...s, final: i }));
    if (slots.final === null && !canEnd(j)) return nudge(`${j} never sits at the bottom of a block.`);
    nudge('Both consonant spots are full. Tap one to take it back.');
  };

  const nudge = (msg: string) => {
    haptic('error');
    setHint(msg);
    setBump((b) => b + 1);
  };

  const clearSlot = (s: Slot) => {
    if (locked || slots[s] === null) return;
    setHint(null);
    setSlots((x) => ({ ...x, [s]: null }));
  };

  const resultColor = status === 'correct' ? t.colors.success : status === 'wrong' ? t.colors.danger : t.colors.secondary;
  const showTarget = mode === 'copy' || reveal || locked;
  const box = 132;

  return (
    <View style={{ gap: 18 }}>
      <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center', alignItems: 'stretch' }}>
        {/* What to build */}
        <View
          style={{
            width: box,
            minHeight: box,
            borderRadius: 22,
            backgroundColor: t.colors.surface,
            borderWidth: 2,
            borderBottomWidth: 4,
            borderColor: t.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: 8,
          }}
        >
          <Txt variant="label" muted>
            {mode === 'copy' ? 'Build' : 'Sounds like'}
          </Txt>
          {showTarget ? (
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 60, lineHeight: 74, color: t.colors.text }} accessibilityLabel={`Target block ${target}`}>
              {target}
            </Text>
          ) : (
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 32, lineHeight: 40, color: t.colors.text }}>{roman}</Text>
          )}
          {showTarget && (mode === 'sound' || romanOn) ? (
            <Txt variant="bodyBold" muted>
              {roman}
            </Txt>
          ) : null}
          <SpeakerButton text={target} size="sm" />
        </View>
        {/* What you built */}
        <Shake trigger={bump}>
          <View
            style={{
              width: box,
              minHeight: box,
              borderRadius: 22,
              backgroundColor: built ? withAlpha(resultColor, 0.1) : t.colors.surfaceAlt,
              borderWidth: 2,
              borderBottomWidth: 4,
              borderStyle: built ? 'solid' : 'dashed',
              borderColor: built ? resultColor : t.colors.border,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: 8,
            }}
            accessibilityLabel={shown ? `Your block: ${shown}` : 'Your block is empty'}
          >
            <Txt variant="label" muted>
              Your block
            </Txt>
            {shown ? (
              <PopIn key={shown}>
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 64, lineHeight: 78, color: built ? shade(resultColor, -0.25) : t.colors.textMuted }}>{shown}</Text>
              </PopIn>
            ) : (
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 40, lineHeight: 78, color: t.colors.border }}>?</Text>
            )}
          </View>
        </Shake>
      </View>

      {/* The formula: start + vowel + bottom */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {(['initial', 'medial', 'final'] as Slot[]).map((s, idx) => (
          <React.Fragment key={s}>
            {idx > 0 ? <Text style={{ fontFamily: t.fonts.heavy, fontSize: 22, color: t.colors.textMuted }}>+</Text> : null}
            <SlotBox
              label={s === 'initial' ? 'start' : s === 'medial' ? 'vowel' : 'bottom'}
              value={jamo(s)}
              optional={s === 'final'}
              kind={s === 'medial' ? 'vowel' : 'consonant'}
              onPress={() => clearSlot(s)}
              disabled={locked}
            />
          </React.Fragment>
        ))}
      </View>

      {/* Tile bank */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {tiles.map((j, i) => (
          <JamoTile key={i} jamo={j} used={used.has(i)} disabled={locked} onPress={() => tapTile(i)} />
        ))}
      </View>
      <Txt variant="small" muted center>
        {locked ? ' ' : hint ?? 'Consonants fill “start”, then “bottom”. Tap a slot to take a letter back.'}
      </Txt>
    </View>
  );
}

function SlotBox({ label, value, optional, kind, onPress, disabled }: { label: string; value: string; optional?: boolean; kind: 'vowel' | 'consonant'; onPress: () => void; disabled: boolean }) {
  const { theme: t } = useApp();
  const tint = kind === 'vowel' ? t.colors.primary : t.colors.secondary;
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}: ${value}. Tap to remove.` : `${label}: empty${optional ? ', optional' : ''}`}
        disabled={disabled || !value}
        onPress={() => {
          haptic('tap');
          onPress();
        }}
        style={({ pressed }) => ({
          width: 62,
          height: 62,
          borderRadius: 16,
          borderWidth: 2,
          borderStyle: value ? 'solid' : 'dashed',
          borderColor: value ? tint : t.colors.border,
          backgroundColor: value ? withAlpha(tint, 0.12) : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 30, lineHeight: 38, color: value ? shade(tint, -0.3) : t.colors.border }}>{value || ' '}</Text>
      </Pressable>
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 12, color: t.colors.textMuted }}>{optional ? `${label} (if any)` : label}</Text>
    </View>
  );
}

function JamoTile({ jamo, used, disabled, onPress }: { jamo: string; used: boolean; disabled: boolean; onPress: () => void }) {
  const { theme: t } = useApp();
  const tint = isVowel(jamo) ? t.colors.primary : t.colors.secondary;
  if (used) {
    return <View style={{ width: 58, height: 62, borderRadius: 14, backgroundColor: t.colors.surfaceAlt }} />;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isVowel(jamo) ? 'Vowel' : 'Consonant'} ${jamo}`}
      disabled={disabled}
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      style={({ pressed }) => ({
        width: 58,
        height: 62,
        borderRadius: 14,
        backgroundColor: t.colors.surface,
        borderWidth: 2,
        borderColor: withAlpha(tint, 0.45),
        borderBottomWidth: pressed ? 2 : 5,
        borderBottomColor: withAlpha(tint, 0.7),
        transform: [{ translateY: pressed ? 3 : 0 }],
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.5 : 1,
      })}
    >
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 30, lineHeight: 38, color: shade(tint, -0.35) }}>{jamo}</Text>
    </Pressable>
  );
}
