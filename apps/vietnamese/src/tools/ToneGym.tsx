import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Confetti,
  FadeUp,
  IconButton,
  MascotBubble,
  PopIn,
  ProgressBar,
  SpeakerButton,
  TipBox,
  Txt,
  canSpeak,
  haptic,
  sfx,
  useApp,
  type PracticeToolProps,
} from '@langapps/engine';

import { TONE_CHART, TONE_SETS } from '../course/tones';
import { byToneOrder, glossOf, toneName, toneOf } from '../exercises/toneLogic';
import { ToneGlyph, ToneTile, type ToneTileState } from '../exercises/toneUi';

const ROUNDS = 8;

interface Round {
  answer: string;
  options: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Eight rounds from different tone sets, each with up to four options. */
function makeRounds(): Round[] {
  return shuffle(TONE_SETS)
    .slice(0, ROUNDS)
    .map((set) => {
      const answer = set[Math.floor(Math.random() * set.length)];
      const others = shuffle(set.filter((s) => s !== answer)).slice(0, 3);
      return { answer, options: byToneOrder([answer, ...others]) };
    });
}

/** Tone gym: a short explanation of the six tones, then rounds of "which one do you hear?". */
export function ToneGym({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t, config } = useApp();
  const Mascot = config.Mascot;
  const audio = canSpeak('ma');
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [rounds, setRounds] = useState<Round[]>(makeRounds);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const round = rounds[i];
  const xp = useMemo(() => 5 + Math.round((10 * score) / ROUNDS), [score]);

  useEffect(() => {
    if (phase !== 'play' || !audio || !round) return;
    const id = setTimeout(() => speak(round.answer), 350);
    return () => clearTimeout(id);
  }, [phase, i, round, audio, speak]);

  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    const ok = o === round.answer;
    if (ok) setScore((s) => s + 1);
    sfx(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
  };

  const next = () => {
    setPicked(null);
    if (i + 1 >= ROUNDS) setPhase('done');
    else setI(i + 1);
  };

  const restart = () => {
    setRounds(makeRounds());
    setI(0);
    setScore(0);
    setPicked(null);
    setPhase('play');
  };

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6 }}>
      <IconButton name="close" label="Close Tone gym" onPress={onClose} />
      {phase === 'play' ? (
        <>
          <View style={{ flex: 1 }}>
            <ProgressBar value={(i + (picked ? 1 : 0)) / ROUNDS} />
          </View>
          <Text style={{ fontFamily: t.fonts.heavy, fontSize: 15, color: t.colors.secondary, minWidth: 44, textAlign: 'right', paddingRight: 6 }}>
            {score}/{ROUNDS}
          </Text>
        </>
      ) : (
        <Txt variant="h2" style={{ flex: 1 }}>
          Tone gym
        </Txt>
      )}
    </View>
  );

  if (phase === 'intro') {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}>
          <MascotBubble mood="think" size={76} text="Six tones, one ear. Let’s train it!" />
          <Card style={{ gap: 4, paddingVertical: 8 }}>
            {TONE_CHART.map((tone, k) => (
              <Pressable
                key={tone.id}
                accessibilityRole="button"
                accessibilityLabel={`${tone.name} tone: ${tone.example}, ${tone.gloss}. ${tone.hint}`}
                disabled={!audio}
                onPress={() => speak(tone.example)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 10,
                  borderTopWidth: k ? 1.5 : 0,
                  borderTopColor: t.colors.border,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View style={{ width: 62, alignItems: 'center', gap: 2 }}>
                  <Text style={{ fontFamily: t.fonts.heavy, fontSize: 28, lineHeight: 36, color: t.colors.text }}>{tone.example}</Text>
                  <ToneGlyph tone={tone.id} color={t.colors.secondary} width={30} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt variant="bodyBold">
                    {tone.name} <Txt variant="small" muted>· {tone.gloss}</Txt>
                  </Txt>
                  <Txt variant="small" muted>
                    {tone.hint}
                  </Txt>
                </View>
                {audio ? <Text style={{ fontSize: 18 }}>🔊</Text> : null}
              </Pressable>
            ))}
          </Card>
          <TipBox text="Saigon tip: in the South, hỏi (ả) and ngã (ã) sound the same. This gym never asks you to tell them apart by ear; learn their spelling word by word." />
          <TipBox text="Phone voices for Vietnamese usually sound Northern (Hanoi). If your family’s tones sound different, they’re not wrong: copy them." />
          <Button title={`Start · ${ROUNDS} rounds`} icon="musical-notes" onPress={() => setPhase('play')} />
        </ScrollView>
      </View>
    );
  }

  if (phase === 'done') {
    const great = score >= ROUNDS - 1;
    return (
      <View style={{ flex: 1 }}>
        {header}
        {great ? <Confetti /> : null}
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 14 }}>
          <PopIn>
            <Mascot mood={great ? 'cheer' : 'happy'} size={170} />
          </PopIn>
          <Txt variant="title" center>
            {great ? 'Giỏi quá!' : score >= ROUNDS / 2 ? 'Hay quá!' : 'Cố lên!'}
          </Txt>
          <Txt variant="h3" center muted>
            You heard {score} of {ROUNDS} tones right.
          </Txt>
          <Txt center muted>
            {great ? 'Your ear is getting sharp.' : 'Tones click with practice. Come back tomorrow and they’ll feel easier.'}
          </Txt>
        </View>
        <View style={{ padding: 20, gap: 8 }}>
          <Button title={`Finish · +${xp} XP`} variant="success" onPress={() => onFinish(xp)} />
          <Button title="Go again" variant="ghost" small onPress={restart} />
        </View>
      </View>
    );
  }

  const ok = picked === round.answer;
  const stateOf = (o: string): ToneTileState => {
    if (!picked) return 'idle';
    if (o === round.answer) return 'correct';
    if (o === picked) return 'wrong';
    return 'off';
  };
  return (
    <View style={{ flex: 1 }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 24, gap: 16 }}>
        <Txt variant="h1">{audio ? 'Which one do you hear?' : `Which one means “${glossOf(round.answer) ?? round.answer}”?`}</Txt>
        {audio ? (
          <Card style={{ alignItems: 'center', paddingVertical: 18 }}>
            <SpeakerButton key={i} text={round.answer} size="lg" slowToo />
          </Card>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
          {round.options.map((o) => (
            <ToneTile
              key={`${i}-${o}`}
              syllable={o}
              state={stateOf(o)}
              showGloss={!!picked}
              onPress={picked ? (audio ? () => speak(o) : undefined) : () => pick(o)}
            />
          ))}
        </View>
        {picked ? (
          <FadeUp>
            <Card color={ok ? t.colors.successBg : t.colors.dangerBg} borderColor={ok ? t.colors.success : t.colors.danger} style={{ gap: 4 }}>
              <Txt variant="h3">{ok ? 'Đúng rồi! That’s it.' : `It was ${round.answer}.`}</Txt>
              <Txt variant="small">
                {round.answer} has the {toneName(toneOf(round.answer))} tone
                {glossOf(round.answer) ? ` and means “${glossOf(round.answer)}”.` : '.'}
                {audio ? ' Tap the tiles to compare.' : ''}
              </Txt>
            </Card>
          </FadeUp>
        ) : null}
      </ScrollView>
      <View style={{ padding: 20, paddingTop: 8 }}>
        <Button title={i + 1 >= ROUNDS ? 'See my score' : 'Next'} onPress={next} disabled={!picked} />
      </View>
    </View>
  );
}
