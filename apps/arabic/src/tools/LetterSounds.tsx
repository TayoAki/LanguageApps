import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Confetti,
  FadeUp,
  IconButton,
  MascotBubble,
  OptionCard,
  PopIn,
  ProgressBar,
  SpeakerButton,
  TargetText,
  TipBox,
  Txt,
  canSpeak,
  haptic,
  sfx,
  shade,
  useApp,
  withAlpha,
  type PracticeToolProps,
} from '@langapps/engine';

/** The six letters Arabizi writes with numbers or letter pairs. Plain data, easy to review. */
interface Letter {
  char: string;
  /** Letter name in Arabizi, as people say it. */
  name: string;
  /** Letter name in script, for the phone voice. */
  nameSay: string;
  arabizi: string;
  how: string;
  examples: { text: string; roman: string; meaning: string }[];
}

export const LETTERS: Letter[] = [
  {
    char: 'ء',
    name: 'hamze',
    nameSay: 'همزة',
    arabizi: '2',
    how: 'A tiny catch in your throat, like the break in “uh-oh”. The 2 looks a bit like the letter itself.',
    examples: [
      { text: 'لأ', roman: 'la2', meaning: 'No' },
      { text: 'سؤال', roman: 'su2al', meaning: 'A question' },
    ],
  },
  {
    char: 'ع',
    name: '3ein',
    nameSay: 'عين',
    arabizi: '3',
    how: 'Squeeze the back of your throat, like a gentle gulp, while you say “a”. The 3 is ع flipped around.',
    examples: [
      { text: 'عمّو', roman: '3ammo', meaning: 'Uncle (dad’s brother)' },
      { text: 'معليش', roman: 'ma3leish', meaning: 'Never mind' },
    ],
  },
  {
    char: 'ح',
    name: '7a',
    nameSay: 'حاء',
    arabizi: '7',
    how: 'A strong, breathy h from deep in your throat, like fogging up a mirror. Not the soft h of “hello”.',
    examples: [
      { text: 'حبيبي', roman: '7abibi', meaning: 'My love (to a man)' },
      { text: 'مرحبا', roman: 'mar7aba', meaning: 'Hello' },
    ],
  },
  {
    char: 'خ',
    name: 'kha',
    nameSay: 'خاء',
    arabizi: 'kh',
    how: 'A raspy sound at the back of your mouth, like the “ch” in Scottish “loch”. Same shape as ح, plus a dot on top.',
    examples: [
      { text: 'خالتو', roman: 'khalto', meaning: 'Auntie (mom’s sister)' },
      { text: 'خلص', roman: 'khalas', meaning: 'That’s it! / Enough!' },
    ],
  },
  {
    char: 'ق',
    name: '2af',
    nameSay: 'قاف',
    arabizi: '2 or g',
    how: 'In Levantine cities ق becomes the same catch as ء, so Arabizi writes 2. Many Jordanians say g. Formal Arabic (and the phone voice) says a deep q.',
    examples: [
      { text: 'قهوة', roman: '2ahwe', meaning: 'Coffee' },
      { text: 'يا قلبي', roman: 'ya 2albi', meaning: 'My heart (sweetheart)' },
    ],
  },
  {
    char: 'غ',
    name: 'ghein',
    nameSay: 'غين',
    arabizi: 'gh',
    how: 'Like a soft gargle, or a French “r”. Same shape as ع, plus a dot on top.',
    examples: [
      { text: 'غالي', roman: 'ghali', meaning: 'Expensive' },
      { text: 'غدا', roman: 'ghada', meaning: 'Lunch' },
    ],
  },
];

interface Question {
  kind: 'symbol' | 'read';
  prompt: string;
  /** Big text on the card: a letter (symbol) or an Arabizi word (read). */
  show: string;
  options: string[];
  answer: number;
  /** Script to play after answering. */
  say: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** ء and ق can both be “2”, so a question never offers both of them. */
const clash = (a: Letter, b: Letter) => a.arabizi.startsWith('2') && b.arabizi.startsWith('2');

function buildQuiz(): Question[] {
  const symbolQs = shuffle(LETTERS)
    .slice(0, 4)
    .map((l): Question => {
      const others: Letter[] = [];
      for (const o of shuffle(LETTERS.filter((x) => x !== l))) {
        if (others.length < 3 && ![l, ...others].some((x) => clash(x, o))) others.push(o);
      }
      const options = shuffle([l, ...others]);
      return { kind: 'symbol', prompt: 'How is this letter written in Arabizi?', show: l.char, options: options.map((o) => o.arabizi), answer: options.indexOf(l), say: l.nameSay };
    });
  const readQs = shuffle(LETTERS)
    .slice(0, 4)
    .map((l): Question => {
      const ex = l.examples[Math.floor(Math.random() * l.examples.length)];
      const others = shuffle(LETTERS.filter((o) => o !== l))
        .slice(0, 2)
        .map((o) => o.examples[Math.floor(Math.random() * o.examples.length)]);
      const options = shuffle([ex, ...others]);
      return { kind: 'read', prompt: 'Which one says this?', show: ex.roman, options: options.map((o) => o.text), answer: options.indexOf(ex), say: ex.text };
    });
  const out: Question[] = [];
  for (let i = 0; i < 4; i++) out.push(symbolQs[i], readQs[i]);
  return out;
}

type Stage = { kind: 'intro' } | { kind: 'learn'; i: number } | { kind: 'quiz'; q: number } | { kind: 'done' };

export function LetterSounds({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t } = useApp();
  const [stage, setStage] = useState<Stage>({ kind: 'intro' });
  const quiz = useMemo(buildQuiz, []);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const say = (text: string) => {
    if (canSpeak(text)) speak(text);
  };

  const progress =
    stage.kind === 'intro' ? 0 : stage.kind === 'learn' ? (stage.i + 1) / (LETTERS.length + quiz.length) : stage.kind === 'quiz' ? (LETTERS.length + stage.q + (picked === null ? 0 : 1)) / (LETTERS.length + quiz.length) : 1;
  const xp = 5 + score;

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6 }}>
      <IconButton name="close" label="Close" onPress={onClose} />
      <View style={{ flex: 1 }}>
        <ProgressBar value={progress} />
      </View>
      <View style={{ width: 44 }} />
    </View>
  );

  let body: React.ReactNode;
  let footer: React.ReactNode = null;

  if (stage.kind === 'intro') {
    body = (
      <View style={{ gap: 16 }}>
        <Txt variant="title">Letter sounds</Txt>
        <MascotBubble mood="wave" text="Six Arabic sounds have no English letter, so Arabizi uses numbers. Let’s meet them!" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {LETTERS.map((l, i) => (
            <Pressable
              key={l.char}
              accessibilityRole="button"
              accessibilityLabel={`${l.name}, written ${l.arabizi} in Arabizi`}
              onPress={() => {
                haptic('tap');
                setStage({ kind: 'learn', i });
              }}
              style={({ pressed }) => ({
                width: '31%',
                flexGrow: 1,
                alignItems: 'center',
                paddingVertical: 10,
                borderRadius: t.radius,
                backgroundColor: t.colors.surface,
                borderWidth: 2,
                borderBottomWidth: pressed ? 2 : 4,
                borderColor: t.colors.border,
                transform: [{ translateY: pressed ? 2 : 0 }],
              })}
            >
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 40, lineHeight: 64, color: t.colors.text }}>{l.char}</Text>
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 18, color: shade(t.colors.primary, -0.1) }}>{l.arabizi}</Text>
            </Pressable>
          ))}
        </View>
        <TipBox text="Tap a letter to jump to it, or go through all six. A short quiz at the end earns XP." />
      </View>
    );
    footer = <Button title="Let’s go" onPress={() => setStage({ kind: 'learn', i: 0 })} />;
  } else if (stage.kind === 'learn') {
    const l = LETTERS[stage.i];
    const last = stage.i === LETTERS.length - 1;
    body = (
      <View style={{ gap: 16 }} key={l.char}>
        <Txt variant="label" muted>
          Letter {stage.i + 1} of {LETTERS.length}
        </Txt>
        <PopIn>
          <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 96, lineHeight: 150, color: t.colors.text }}>{l.char}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ backgroundColor: t.colors.primary, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, color: t.colors.onPrimary }}>Arabizi: {l.arabizi}</Text>
              </View>
              <SpeakerButton text={l.nameSay} size="sm" />
            </View>
            <Txt variant="small" muted>
              Its name: {l.name}
            </Txt>
          </Card>
        </PopIn>
        <FadeUp delay={100}>
          <TipBox text={l.how} />
        </FadeUp>
        <FadeUp delay={180}>
          <Card style={{ gap: 12 }}>
            <Txt variant="label" muted>
              Hear it in a word
            </Txt>
            {l.examples.map((ex) => (
              <View key={ex.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <SpeakerButton text={ex.text} size="sm" />
                <View style={{ flex: 1 }}>
                  <TargetText text={ex.text} roman={ex.roman} size="md" center={false} showRoman />
                  <Txt variant="small" muted style={{ textAlign: 'right' }}>
                    {ex.meaning}
                  </Txt>
                </View>
              </View>
            ))}
          </Card>
        </FadeUp>
      </View>
    );
    footer = (
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {stage.i > 0 ? <Button title="Back" variant="secondary" onPress={() => setStage({ kind: 'learn', i: stage.i - 1 })} style={{ flex: 1 }} /> : null}
        <Button
          title={last ? 'Start the quiz' : 'Next letter'}
          onPress={() => {
            if (last) {
              setPicked(null);
              setStage({ kind: 'quiz', q: 0 });
            } else setStage({ kind: 'learn', i: stage.i + 1 });
          }}
          style={{ flex: 2 }}
        />
      </View>
    );
  } else if (stage.kind === 'quiz') {
    const q = quiz[stage.q];
    const answered = picked !== null;
    const right = picked === q.answer;
    body = (
      <View style={{ gap: 16 }} key={'q' + stage.q}>
        <Txt variant="label" muted>
          Quick quiz · {stage.q + 1} of {quiz.length}
        </Txt>
        <Txt variant="h1">{q.prompt}</Txt>
        <PopIn>
          <Card style={{ alignItems: 'center', paddingVertical: 18 }}>
            {q.kind === 'symbol' ? (
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 80, lineHeight: 126, color: t.colors.text }}>{q.show}</Text>
            ) : (
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 34, lineHeight: 44, color: t.colors.text }}>{q.show}</Text>
            )}
          </Card>
        </PopIn>
        <View style={{ gap: 10 }}>
          {q.options.map((opt, i) => (
            <OptionCard
              key={opt + i}
              testID={`option-${i}`}
              badge={String(i + 1)}
              accessibilityLabel={opt}
              state={!answered ? 'idle' : i === q.answer ? 'correct' : i === picked ? 'wrong' : 'disabled'}
              onPress={
                answered
                  ? undefined
                  : () => {
                      setPicked(i);
                      const ok = i === q.answer;
                      if (ok) setScore((s) => s + 1);
                      sfx(ok ? 'correct' : 'wrong');
                      haptic(ok ? 'success' : 'error');
                      say(q.say);
                    }
              }
            >
              {q.kind === 'symbol' ? (
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 22, color: t.colors.text }}>{opt}</Text>
              ) : (
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 26, lineHeight: 42, color: t.colors.text, textAlign: 'right', writingDirection: 'rtl' }}>{opt}</Text>
              )}
            </OptionCard>
          ))}
        </View>
        {answered ? (
          <FadeUp>
            <View
              style={{
                borderRadius: 14,
                padding: 12,
                backgroundColor: right ? t.colors.successBg : t.colors.dangerBg,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Txt variant="bodyBold" style={{ flex: 1 }} color={shade(right ? t.colors.success : t.colors.danger, -0.35)}>
                {right ? 'Bravo! ' : 'Not quite: '}
                {q.kind === 'symbol' ? `${q.show} is written “${q.options[q.answer]}”.` : `“${q.show}” is ${q.options[q.answer]}.`}
              </Txt>
              <SpeakerButton text={q.say} size="sm" color={right ? t.colors.success : t.colors.danger} />
            </View>
          </FadeUp>
        ) : null}
      </View>
    );
    footer = answered ? (
      <Button
        title={stage.q === quiz.length - 1 ? 'See my score' : 'Next'}
        variant={right ? 'success' : 'primary'}
        onPress={() => {
          setPicked(null);
          if (stage.q === quiz.length - 1) {
            sfx('complete');
            setStage({ kind: 'done' });
          } else setStage({ kind: 'quiz', q: stage.q + 1 });
        }}
      />
    ) : (
      <Txt variant="small" muted center>
        Tap an answer
      </Txt>
    );
  } else {
    const great = score >= quiz.length - 1;
    body = (
      <View style={{ gap: 18, alignItems: 'center', paddingTop: 12 }}>
        <MascotBubble mood={great ? 'cheer' : 'happy'} size={110} text={great ? 'Ya salam! You can read Arabizi’s secret numbers.' : 'Bravo! Come back any time to practice these sounds.'} style={{ alignSelf: 'stretch' }} />
        <Card style={{ alignSelf: 'stretch', alignItems: 'center', gap: 6 }}>
          <Txt variant="label" muted>
            Your score
          </Txt>
          <Txt variant="display">
            {score} / {quiz.length}
          </Txt>
          <View style={{ backgroundColor: withAlpha(t.colors.accent, 0.2), borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
            <Txt variant="bodyBold">+{xp} XP</Txt>
          </View>
        </Card>
        <Card style={{ alignSelf: 'stretch', gap: 8 }}>
          <Txt variant="label" muted>
            Cheat sheet
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LETTERS.map((l) => (
              <View key={l.char} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.colors.surfaceAlt, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2 }}>
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 22, lineHeight: 36, color: t.colors.text }}>{l.char}</Text>
                <Text style={{ fontFamily: t.fonts.bold, fontSize: 16, color: t.colors.textMuted }}>= {l.arabizi}</Text>
              </View>
            ))}
          </View>
        </Card>
      </View>
    );
    footer = <Button title="Finish" variant="success" onPress={() => onFinish(xp)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>{body}</ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, paddingTop: 8 }}>{footer}</View>
      {stage.kind === 'done' && score >= quiz.length - 1 ? <Confetti /> : null}
    </View>
  );
}
