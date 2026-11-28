import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  FadeUp,
  IconButton,
  MascotBubble,
  PopIn,
  ProgressBar,
  SpeakerButton,
  TargetText,
  Txt,
  haptic,
  sfx,
  shade,
  useApp,
  withAlpha,
  type PracticeToolProps,
} from '@langapps/engine';

import { BlockBuilder } from '../exercises/BlockBuilder';
import { formula } from '../hangul';
import { BUILD_ROUNDS, CONSONANTS, TENSE, VOWELS, type BuildRound, type Letter } from './hangulData';

type Tab = 'sounds' | 'build';
const ROUNDS = 6;
const SOUND_GOAL = 8;

function pickRounds(): BuildRound[] {
  const take = (level: 1 | 2 | 3, n: number) =>
    BUILD_ROUNDS.filter((r) => r.level === level)
      .map((r) => ({ r, k: Math.random() }))
      .sort((a, b) => a.k - b.k)
      .slice(0, n)
      .map((x) => x.r);
  return [...take(1, 2), ...take(2, 3), ...take(3, 1)];
}

/** Hangul lab: hear every letter by its sound, then stack blocks from what you hear. */
export function HangulLab({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t } = useApp();
  const [tab, setTab] = useState<Tab>('sounds');
  const [heard, setHeard] = useState<Set<string>>(() => new Set());

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 6, gap: 4 }}>
        <IconButton name="close" label="Close Hangul lab" onPress={onClose} />
        <Txt variant="h2" style={{ flex: 1 }}>
          Hangul lab
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginTop: 8, padding: 4, borderRadius: 16, backgroundColor: t.colors.surfaceAlt, gap: 4 }}>
        {(
          [
            ['sounds', '🔊 Letter sounds'],
            ['build', '🧱 Build blocks'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === id }}
            onPress={() => {
              haptic('tap');
              setTab(id);
            }}
            style={{
              flex: 1,
              height: 42,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: tab === id ? t.colors.surface : 'transparent',
              borderWidth: tab === id ? 2 : 0,
              borderColor: t.colors.border,
            }}
          >
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, color: tab === id ? t.colors.text : t.colors.textMuted }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'sounds' ? (
        <SoundsTab
          speak={speak}
          heard={heard}
          onHear={(j) => setHeard((h) => new Set(h).add(j))}
          onBuild={() => setTab('build')}
          onFinish={() => onFinish(5)}
        />
      ) : (
        <BuildTab speak={speak} onFinish={onFinish} />
      )}
    </View>
  );
}

function SoundsTab({
  speak,
  heard,
  onHear,
  onBuild,
  onFinish,
}: {
  speak: (text: string, slow?: boolean) => void;
  heard: Set<string>;
  onHear: (jamo: string) => void;
  onBuild: () => void;
  onFinish: () => void;
}) {
  const { theme: t } = useApp();
  const [sel, setSel] = useState<Letter | null>(null);
  const tap = (l: Letter) => {
    setSel(l);
    onHear(l.jamo);
    speak(l.sample);
  };
  const section = (title: string, sub: string, list: Letter[], tint: string) => (
    <View style={{ gap: 8 }}>
      <View>
        <Txt variant="h3">{title}</Txt>
        <Txt variant="small" muted>
          {sub}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((l) => {
          const on = sel?.jamo === l.jamo;
          return (
            <Pressable
              key={l.jamo}
              accessibilityRole="button"
              accessibilityLabel={`${l.jamo}, sounds like ${l.roman}`}
              onPress={() => {
                haptic('tap');
                tap(l);
              }}
              style={({ pressed }) => ({
                width: 64,
                height: 72,
                borderRadius: 14,
                borderWidth: 2,
                borderBottomWidth: pressed ? 2 : 4,
                transform: [{ translateY: pressed ? 2 : 0 }],
                borderColor: on ? tint : withAlpha(tint, 0.35),
                backgroundColor: on ? withAlpha(tint, 0.14) : t.colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 28, lineHeight: 34, color: shade(tint, -0.35) }}>{l.jamo}</Text>
              <Text style={{ fontFamily: t.fonts.bold, fontSize: 11, color: t.colors.textMuted }} numberOfLines={1}>
                {l.roman}
              </Text>
              {heard.has(l.jamo) ? <View style={{ position: 'absolute', top: 5, right: 5, width: 7, height: 7, borderRadius: 4, backgroundColor: t.colors.success }} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
  const count = heard.size;
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140, gap: 18 }}>
        {sel ? (
          <PopIn key={sel.jamo}>
            <View style={{ backgroundColor: t.colors.surface, borderRadius: t.radius, borderWidth: 2, borderBottomWidth: 4, borderColor: t.colors.border, padding: 16, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 56, lineHeight: 66, color: t.colors.text }}>{sel.jamo}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="h2">{sel.roman}</Txt>
                  <Txt variant="small">{sel.tip}</Txt>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: withAlpha(t.colors.accent, 0.14), borderRadius: 14, padding: 10 }}>
                <View style={{ flex: 1 }}>
                  <Txt variant="caption" muted>
                    {`Sound: ${sel.sample} (${sel.sampleRoman}) · In a word:`}
                  </Txt>
                  <TargetText text={sel.word.text} roman={sel.word.roman} size="sm" center={false} showRoman />
                  <Txt variant="small" muted>
                    {sel.word.meaning}
                  </Txt>
                </View>
                <SpeakerButton text={sel.sample} size="sm" slowToo />
                <SpeakerButton text={sel.word.text} size="sm" color={t.colors.primary} />
              </View>
            </View>
          </PopIn>
        ) : (
          <MascotBubble mood="wave" size={72} text="Tap a letter to hear how it sounds. We say each one inside a block, the way you’ll read it." />
        )}
        {section('Vowels', 'Spoken with a silent ㅇ in front: 아, 어, 오…', VOWELS, t.colors.primary)}
        {section('Consonants', 'Spoken with ㅏ after them: 가, 나, 다…', CONSONANTS, t.colors.secondary)}
        {section('Double consonants', 'Tense versions of ㄱ ㄷ ㅂ ㅅ ㅈ.', TENSE, t.colors.secondary)}
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 12, gap: 8, backgroundColor: t.colors.background }}>
        <Txt variant="small" muted center>
          {count >= SOUND_GOAL ? `You’ve heard ${count} letters. 잘했어요!` : `Hear ${SOUND_GOAL - count} more letter${SOUND_GOAL - count === 1 ? '' : 's'} to finish this round.`}
        </Txt>
        {count >= SOUND_GOAL ? (
          <Button title="Finish (+5 XP)" variant="success" icon="checkmark-circle" onPress={onFinish} />
        ) : (
          <Button title="Build blocks instead" variant="secondary" icon="cube-outline" onPress={onBuild} />
        )}
      </View>
    </>
  );
}

function BuildTab({ speak, onFinish }: { speak: (text: string, slow?: boolean) => void; onFinish: (xp: number) => void }) {
  const { theme: t } = useApp();
  const [game, setGame] = useState(0);
  const rounds = useMemo(() => pickRounds(), [game]);
  const [i, setI] = useState(0);
  const [built, setBuilt] = useState<string | null>(null);
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>('answering');
  const [peek, setPeek] = useState(false);
  const [right, setRight] = useState(0);
  const done = i >= rounds.length;
  const xp = 6 + right;

  if (done) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, alignItems: 'stretch' }}>
        <FadeUp>
          <MascotBubble mood={right >= ROUNDS - 1 ? 'cheer' : 'happy'} size={96} text={right === ROUNDS ? '대박! Every block, perfect.' : `You built ${right} of ${ROUNDS} blocks. 잘했어요!`} />
        </FadeUp>
        <Button title={`Finish (+${xp} XP)`} variant="success" icon="checkmark-circle" onPress={() => onFinish(xp)} />
        <Button
          title="Play again"
          variant="secondary"
          icon="refresh"
          onPress={() => {
            setGame((g) => g + 1);
            setI(0);
            setRight(0);
            setStatus('answering');
            setBuilt(null);
            setPeek(false);
          }}
        />
      </ScrollView>
    );
  }

  const round = rounds[i];
  const check = () => {
    if (!built || status !== 'answering') return;
    const ok = built === round.target;
    setStatus(ok ? 'correct' : 'wrong');
    if (ok) setRight((r) => r + 1);
    sfx(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
    if (ok) speak(round.word.text);
  };
  const next = () => {
    setI((x) => x + 1);
    setStatus('answering');
    setBuilt(null);
    setPeek(false);
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 220, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={(i + (status === 'answering' ? 0 : 1)) / rounds.length} height={12} />
          </View>
          <Txt variant="caption" muted>{`${i + 1} / ${rounds.length}`}</Txt>
        </View>
        <Txt variant="h1">Build the block you hear</Txt>
        <BlockBuilder key={`${game}-${i}`} target={round.target} roman={round.roman} mode="sound" reveal={peek} status={status} speak={speak} onChange={setBuilt} />
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 12, gap: 8, backgroundColor: status === 'answering' ? t.colors.background : status === 'correct' ? t.colors.successBg : t.colors.dangerBg, borderTopLeftRadius: status === 'answering' ? 0 : 24, borderTopRightRadius: status === 'answering' ? 0 : 24 }}>
        {status === 'answering' ? (
          <>
            <Button title="Check" onPress={check} disabled={!built} />
            {!peek ? <Button title="Peek at the block" variant="ghost" small onPress={() => setPeek(true)} /> : null}
          </>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, color: status === 'correct' ? shade(t.colors.success, -0.38) : shade(t.colors.danger, -0.32) }}>
                  {status === 'correct' ? '맞아요! That’s it.' : 'Not quite. Here’s how:'}
                </Text>
                <Text style={{ fontFamily: t.fonts.bold, fontSize: 17, color: t.colors.text }}>{formula(round.target)}</Text>
                <Txt variant="small" muted>{`${round.word.text} (${round.word.roman}): ${round.word.meaning}`}</Txt>
              </View>
              <SpeakerButton text={round.word.text} size="sm" color={status === 'correct' ? t.colors.success : t.colors.danger} />
            </View>
            <Button title={i + 1 >= rounds.length ? 'See results' : 'Next block'} variant={status === 'correct' ? 'success' : 'danger'} onPress={next} />
          </>
        )}
      </View>
    </>
  );
}
