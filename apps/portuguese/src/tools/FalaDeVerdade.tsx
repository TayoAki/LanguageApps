import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  Confetti,
  FadeUp,
  IconButton,
  OptionCard,
  PopIn,
  ProgressBar,
  Shake,
  SpeakerButton,
  TargetText,
  Txt,
  canSpeak,
  haptic,
  sfx,
  shade,
  useApp,
  withAlpha,
  type PracticeToolProps,
} from '@langapps/engine';

import { realTalkCards, type RealTalkCard } from '../course/realTalk';

/**
 * Fala de verdade ("real talk"): a quick listening drill. Hear a sentence the way
 * Brazilians really say it (cê tá, tô, pra, a gente), pick what it means, then see the
 * textbook version and what shrank. 8 rounds, 5 to 15 XP.
 */
const ROUNDS = 8;

interface Round {
  card: RealTalkCard;
  options: string[];
  answer: number;
}

function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeDeck(): Round[] {
  return shuffle(realTalkCards)
    .slice(0, ROUNDS)
    .map((card) => {
      const options = shuffle([card.meaning, ...card.wrong]);
      return { card, options, answer: options.indexOf(card.meaning) };
    });
}

/** XP for a finished drill: 5 for showing up, up to 15 for a perfect run. */
export function drillXp(score: number, rounds: number): number {
  return Math.round(5 + (10 * score) / Math.max(1, rounds));
}

type OptionLook = 'idle' | 'correct' | 'wrong' | 'disabled';

export function FalaDeVerdade({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t, config } = useApp();
  const Mascot = config.Mascot;
  const [deck, setDeck] = useState<Round[]>(makeDeck);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [showWords, setShowWords] = useState(false);
  const [shake, setShake] = useState(0);

  const done = index >= deck.length;
  const round = deck[Math.min(index, deck.length - 1)];
  const hasAudio = !!round && canSpeak(round.card.spoken);
  const score = results.filter(Boolean).length;

  // Play each new sentence once, at natural speed.
  useEffect(() => {
    if (done || !round || !hasAudio) return;
    const id = setTimeout(() => speak(round.card.spoken), 350);
    return () => clearTimeout(id);
  }, [done, round, hasAudio, speak]);

  const pick = (i: number) => {
    if (picked !== null || !round) return;
    const ok = i === round.answer;
    setPicked(i);
    setResults((r) => [...r, ok]);
    sfx(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
    if (!ok) setShake((n) => n + 1);
  };

  const next = () => {
    setPicked(null);
    setShowWords(false);
    setIndex((n) => n + 1);
  };

  const restart = () => {
    setDeck(makeDeck());
    setIndex(0);
    setPicked(null);
    setResults([]);
    setShowWords(false);
  };

  if (done) {
    const xp = drillXp(score, deck.length);
    const great = score >= Math.ceil(deck.length * 0.75);
    return (
      <View style={{ flex: 1 }}>
        {great ? <Confetti /> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 12, paddingTop: 6 }}>
          <IconButton name="close" label="Close Fala de verdade" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14 }}>
          <PopIn style={{ alignItems: 'center' }}>
            <Mascot mood={great ? 'cheer' : 'happy'} size={140} />
          </PopIn>
          <Txt variant="title" center>
            {score} of {deck.length}
          </Txt>
          <Txt center muted>
            {great ? 'Arrasou! Your ears are going Brazilian.' : 'Boa! Real speech is fast, and every round makes it easier.'}
          </Txt>
          <Card style={{ gap: 10 }}>
            <Txt variant="label" muted>
              What you heard
            </Txt>
            {deck.map((r, i) => (
              <View key={r.card.spoken} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ fontSize: 16 }}>{results[i] ? '✅' : '🔁'}</Text>
                <View style={{ flex: 1 }}>
                  <TargetText text={r.card.spoken} size="sm" center={false} />
                  <Txt variant="small" muted>
                    {r.card.written} · {r.card.meaning}
                  </Txt>
                </View>
                <SpeakerButton text={r.card.spoken} size="sm" />
              </View>
            ))}
          </Card>
        </ScrollView>
        <View style={{ padding: 20, paddingTop: 8, gap: 6 }}>
          <Button title={`Collect +${xp} XP`} icon="star" onPress={() => onFinish(xp)} testID="tool-finish" />
          <Button title="Play again" variant="ghost" small color={t.colors.primaryDark} onPress={restart} />
        </View>
      </View>
    );
  }

  const look = (i: number): OptionLook => {
    if (picked === null) return 'idle';
    if (i === round.answer) return 'correct';
    if (i === picked) return 'wrong';
    return 'disabled';
  };
  const answered = picked !== null;
  const wordsVisible = showWords || answered || !hasAudio;
  const teal = t.colors.secondary;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6 }}>
        <IconButton name="close" label="Close Fala de verdade" onPress={onClose} />
        <View style={{ flex: 1 }}>
          <ProgressBar value={(index + (answered ? 1 : 0)) / deck.length} />
        </View>
        <Text style={{ minWidth: 48, textAlign: 'right', paddingRight: 6, fontFamily: t.fonts.heavy, fontSize: 15, color: t.colors.text }}>
          ⭐ {score}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ gap: 2 }}>
          <Txt variant="label" muted>
            Fala de verdade · {index + 1} of {deck.length}
          </Txt>
          <Txt variant="h1">{hasAudio ? 'What did they say?' : 'What does this mean?'}</Txt>
        </View>
        <Shake trigger={shake}>
          <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 22 }}>
            {hasAudio ? <SpeakerButton text={round.card.spoken} size="lg" slowToo /> : null}
            {wordsVisible ? (
              <PopIn>
                <TargetText text={round.card.spoken} size="lg" />
              </PopIn>
            ) : (
              <Chip label="Show the words" icon="eye-outline" onPress={() => setShowWords(true)} />
            )}
          </Card>
        </Shake>
        <View style={{ gap: 10 }}>
          {round.options.map((opt, i) => (
            <OptionCard key={opt} badge={String(i + 1)} state={look(i)} accessibilityLabel={opt} onPress={answered ? undefined : () => pick(i)}>
              <Txt variant="bodyBold">{opt}</Txt>
            </OptionCard>
          ))}
        </View>
        {answered ? (
          <FadeUp>
            <Card style={{ gap: 8 }} color={withAlpha(teal, 0.08)} borderColor={withAlpha(teal, 0.3)} lip={2}>
              <Txt variant="label" color={shade(teal, -0.4)}>
                📖 The textbook version
              </Txt>
              <TargetText text={round.card.written} size="md" center={false} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {round.card.swaps.map((s) => (
                  <Chip key={s} label={s} emoji="✂️" color={shade(teal, -0.4)} bg={withAlpha(teal, 0.12)} />
                ))}
              </View>
            </Card>
          </FadeUp>
        ) : null}
      </ScrollView>
      <View style={{ padding: 20, paddingTop: 8 }}>
        {answered ? (
          <Button title={index + 1 >= deck.length ? 'See my score' : 'Next'} onPress={next} testID="tool-next" />
        ) : (
          <Txt variant="small" muted center>
            {hasAudio ? 'Listen (tap 🐢 for slow), then pick the meaning.' : 'Read it, then pick the meaning.'}
          </Txt>
        )}
      </View>
    </View>
  );
}
