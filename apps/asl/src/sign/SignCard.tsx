import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Chip, haptic, useTheme, withAlpha, type Item, type SignSpec } from '@langapps/engine';

import { FingerspellStrip, LetterFlash } from './Fingerspelling';
import { SignIcon, type RowIcon } from './icons';
import { lettersOf } from './letters';
import { head, isPhrase, signLabel, tail } from './text';
import { useTargetMode, type TargetMode } from './useTargetMode';

const ROWS: { key: keyof SignSpec & RowIcon; label: string }[] = [
  { key: 'handshape', label: 'Handshape' },
  { key: 'location', label: 'Where' },
  { key: 'movement', label: 'Movement' },
  { key: 'palm', label: 'Palm' },
  { key: 'face', label: 'Face' },
];

/** One parameter of a sign: icon, small label, then the description (headline in bold). */
function SignRow({ icon, label, text, compact, lines = 2 }: { icon: RowIcon; label: string; text: string; compact?: boolean; lines?: number }) {
  const t = useTheme();
  const h = head(text);
  const rest = tail(text);
  if (compact) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ paddingTop: 2 }}>
          <SignIcon name={icon} size={15} color={t.colors.primary} />
        </View>
        <Text numberOfLines={lines} style={{ flex: 1, fontFamily: t.fonts.medium, fontSize: 14, lineHeight: 19, color: t.colors.text }}>
          {h}
        </Text>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: withAlpha(t.colors.primary, 0.12),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SignIcon name={icon} size={18} color={t.colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 11, letterSpacing: 1, color: t.colors.textMuted }}>{label.toUpperCase()}</Text>
        <Text style={{ fontFamily: t.fonts.medium, fontSize: 16, lineHeight: 22, color: t.colors.text }}>
          <Text style={{ fontFamily: t.fonts.bold }}>{h}</Text>
          {rest ? `, ${rest}` : ''}
        </Text>
      </View>
    </View>
  );
}

function MemoryHook({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: withAlpha(t.colors.accent, 0.16), borderRadius: 14, padding: 10 }}>
      <SignIcon name="memory" size={18} color={t.colors.text} />
      <Text style={{ flex: 1, fontFamily: t.fonts.medium, fontSize: 15, lineHeight: 21, color: t.colors.text }}>
        <Text style={{ fontFamily: t.fonts.bold }}>Remember it: </Text>
        {text}
      </Text>
    </View>
  );
}

/** In quizzes the memory hook stays hidden behind a tap, so it helps without giving the answer away. */
function HintToggle({ text }: { text: string }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  if (open) return <MemoryHook text={text} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Show a hint"
      hitSlop={8}
      onPress={() => {
        haptic('tap');
        setOpen(true);
      }}
      style={({ pressed }) => ({ alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
    >
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 14, color: t.colors.primary }}>💡 Show a hint</Text>
    </Pressable>
  );
}

/** Letter strip with a play button that flashes the word at a comfortable speed. */
function PlayableStrip({ word, captions }: { word: string; captions: boolean }) {
  const [playKey, setPlayKey] = useState(0);
  const [lit, setLit] = useState<number | undefined>(undefined);
  const n = lettersOf(word).length;
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      {playKey ? (
        <LetterFlash
          word={word}
          ms={900}
          size={150}
          playKey={playKey}
          onLetter={setLit}
          onDone={() => {
            setLit(undefined);
            setPlayKey(0);
          }}
        />
      ) : null}
      <FingerspellStrip word={word} size={n > 6 ? 40 : 50} captions={captions} highlight={lit} />
      {!playKey ? <Chip label="Watch it flow" emoji="▶️" onPress={() => setPlayKey((k) => k + 1)} /> : null}
    </View>
  );
}

function SignHero({ item, mode }: { item: Item; mode: TargetMode }) {
  const t = useTheme();
  const quiz = mode === 'quiz';
  const sign = item.sign;
  return (
    // width 100%: the engine shows the hero inside both column cards and a row (picture exercise).
    <View style={{ width: '100%', gap: 12 }}>
      {quiz ? null : (
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: item.text.length > 16 ? 24 : 32, lineHeight: item.text.length > 16 ? 30 : 38, color: t.colors.text, textAlign: 'center' }}>
          {item.text}
        </Text>
      )}
      {sign
        ? ROWS.filter((r) => !!sign[r.key]).map((r) => <SignRow key={r.key} icon={r.key} label={r.label} text={sign[r.key] as string} />)
        : null}
      {item.fingerspell ? <PlayableStrip word={item.fingerspell} captions={!quiz} /> : null}
      {sign?.memory ? quiz ? <HintToggle text={sign.memory} /> : <MemoryHook text={sign.memory} /> : null}
    </View>
  );
}

function SignCompact({ item, mode }: { item: Item; mode: TargetMode }) {
  const t = useTheme();
  const sign = item.sign;
  return (
    <View style={{ gap: 5 }}>
      {mode === 'quiz' ? null : (
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 17, color: t.colors.text }}>{item.text}</Text>
      )}
      {sign && isPhrase(item) ? (
        <>
          <SignRow compact icon="movement" label="Movement" text={sign.movement} lines={4} />
          {item.fingerspell ? (
            <FingerspellStrip word={item.fingerspell} size={30} captions={mode !== 'quiz'} style={{ justifyContent: 'flex-start', paddingLeft: 23 }} />
          ) : null}
        </>
      ) : sign ? (
        <>
          <SignRow compact icon="handshape" label="Handshape" text={sign.handshape} />
          <SignRow compact icon="location" label="Where" text={sign.location} />
          <SignRow compact icon="movement" label="Movement" text={sign.movement} />
          {mode === 'display' && sign.face ? <SignRow compact icon="face" label="Face" text={sign.face} /> : null}
        </>
      ) : item.fingerspell ? (
        <FingerspellStrip word={item.fingerspell} size={34} captions={mode !== 'quiz'} style={{ justifyContent: 'flex-start' }} />
      ) : null}
    </View>
  );
}

/** The app's sign card: hero (intro and question card) or compact (answer option). */
export function SignTarget({ item, variant }: { item: Item; variant: 'hero' | 'compact' }) {
  const mode = useTargetMode(item.id);
  return variant === 'hero' ? <SignHero item={item} mode={mode} /> : <SignCompact item={item} mode={mode} />;
}

/** AppConfig.renderTarget */
export function renderTarget(item: Item, variant: 'hero' | 'compact'): React.ReactNode {
  if (!item.sign && !item.fingerspell) return null;
  return <SignTarget item={item} variant={variant} />;
}

/** AppConfig.targetLabel: a short sign description, never the gloss. */
export function targetLabel(item: Item): string {
  return signLabel(item);
}
