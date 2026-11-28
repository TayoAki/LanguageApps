import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  FadeUp,
  IconButton,
  OptionCard,
  PopIn,
  ProgressBar,
  SpeakerButton,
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

import { ASPECTS, DRILLS, RULES, VERBS, type Aspect, type Verb, type VerbDrill } from './verbs';

type Piece = { text: string; kind: 'affix' | 'redup' | 'root' };

/** "[k]<um>[a]kain" → pieces with their kind. */
function pieces(markup: string): Piece[] {
  const out: Piece[] = [];
  const re = /<([^>]+)>|\[([^\]]+)\]|([^<[]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markup))) {
    if (m[1]) out.push({ text: m[1], kind: 'affix' });
    else if (m[2]) out.push({ text: m[2], kind: 'redup' });
    else if (m[3]) out.push({ text: m[3], kind: 'root' });
  }
  return out;
}

const plain = (markup: string) => markup.replace(/[<>[\]]/g, '');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function useColors() {
  const { theme: t } = useApp();
  return {
    affix: t.colors.primary,
    redup: shade(t.colors.accent, -0.35),
    redupBg: withAlpha(t.colors.accent, 0.35),
    root: t.colors.text,
  };
}

function Built({ markup, size = 24 }: { markup: string; size?: number }) {
  const { theme: t } = useApp();
  const c = useColors();
  return (
    <Text style={{ fontFamily: t.fonts.heavy, fontSize: size, lineHeight: Math.round(size * 1.35) }} accessibilityLabel={plain(markup)}>
      {pieces(markup).map((p, i) => (
        <Text
          key={i}
          style={
            p.kind === 'affix'
              ? { color: c.affix, textDecorationLine: 'underline' }
              : p.kind === 'redup'
                ? { color: c.redup, backgroundColor: c.redupBg }
                : { color: c.root }
          }
        >
          {p.text}
        </Text>
      ))}
    </Text>
  );
}

function Legend() {
  const { theme: t } = useApp();
  const c = useColors();
  const dot = (color: string, label: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      <Txt variant="caption" muted>
        {label}
      </Txt>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
      {dot(c.affix, 'affix')}
      {dot(t.colors.accent, 'repeated syllable')}
      {dot(c.root, 'root')}
    </View>
  );
}

function FormRow({ label, hint, markup, gloss }: { label: string; hint: string; markup: string; gloss: string }) {
  const { theme: t } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 2, borderColor: t.colors.border }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="label" muted>
          {label} · {hint}
        </Txt>
        <Built markup={markup} />
        <Txt variant="small" muted>
          {gloss}
        </Txt>
      </View>
      <SpeakerButton text={plain(markup)} size="sm" />
    </View>
  );
}

function Learn({ onQuiz }: { onQuiz: () => void }) {
  const { theme: t } = useApp();
  const [family, setFamily] = useState<'um' | 'mag'>('um');
  const list = VERBS.filter((v) => v.affix === family);
  const [root, setRoot] = useState(list[0].root);
  const verb = list.find((v) => v.root === root) ?? list[0];

  return (
    <View style={{ gap: 16 }}>
      <Txt variant="body" muted>
        Tagalog verbs change for whether something happened, is happening, or will happen. Pick a verb and watch it build.
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['um', 'mag'] as const).map((f) => (
          <Chip
            key={f}
            label={f === 'um' ? '-um- verbs' : 'mag- verbs'}
            color={family === f ? t.colors.onPrimary : t.colors.text}
            bg={family === f ? t.colors.primary : t.colors.surfaceAlt}
            onPress={() => {
              setFamily(f);
              setRoot(VERBS.filter((v) => v.affix === f)[0].root);
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((v) => (
          <Chip
            key={v.root}
            label={`${v.root} · ${v.meaning}`}
            color={v.root === verb.root ? t.colors.onPrimary : t.colors.text}
            bg={v.root === verb.root ? t.colors.secondary : t.colors.surface}
            style={{ borderWidth: 2, borderColor: v.root === verb.root ? t.colors.secondary : t.colors.border }}
            onPress={() => setRoot(v.root)}
          />
        ))}
      </View>

      <PopIn key={verb.root}>
        <Card style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
            <Txt variant="h2" style={{ flex: 1 }}>
              {verb.root}: {verb.meaning}
            </Txt>
            {verb.taglish ? <Chip label="Taglish" bg={withAlpha(t.colors.accent, 0.3)} /> : null}
          </View>
          {verb.basic && verb.gloss.basic ? <FormRow label="Basic" hint="to do / do it!" markup={verb.basic} gloss={verb.gloss.basic} /> : null}
          {ASPECTS.map((a) => (
            <FormRow key={a.key} label={a.label} hint={a.plain} markup={verb[a.key]} gloss={verb.gloss[a.key]} />
          ))}
          {verb.affix === 'um' ? (
            <Txt variant="small" muted style={{ paddingTop: 6 }}>
              “To {verb.meaning}” and commands use the completed form: {cap(plain(verb.completed))} ka!
            </Txt>
          ) : null}
        </Card>
      </PopIn>

      <Legend />

      <Card style={{ gap: 8 }}>
        <Txt variant="h3">How {family === 'um' ? '-um-' : 'mag-'} verbs work</Txt>
        {RULES[family].map((r, i) => (
          <Txt key={i} variant="small">
            • {r}
          </Txt>
        ))}
      </Card>

      <Button title="Quiz me" icon="flash" onPress={onQuiz} />
    </View>
  );
}

const ROUNDS = 8;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Round {
  drill: VerbDrill;
  verb: Verb;
  options: { aspect: Aspect; text: string }[];
}

function makeRounds(): Round[] {
  return shuffle(DRILLS)
    .map((drill) => ({ drill, verb: VERBS.find((v) => v.root === drill.root) }))
    .filter((r): r is { drill: VerbDrill; verb: Verb } => !!r.verb)
    .slice(0, ROUNDS)
    .map(({ drill, verb }) => ({
      drill,
      verb,
      options: shuffle(ASPECTS.map((a) => ({ aspect: a.key, text: drill.before ? plain(verb[a.key]) : cap(plain(verb[a.key])) }))),
    }));
}

function Quiz({ onFinish, speak }: { onFinish: (xp: number) => void; speak: (text: string) => void }) {
  const { theme: t, config } = useApp();
  const Mascot = config.Mascot;
  const [rounds] = useState(makeRounds);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= rounds.length;
  const xp = Math.max(5, Math.min(15, 5 + score));

  const round = rounds[Math.min(i, rounds.length - 1)];
  const answerIndex = useMemo(() => round.options.findIndex((o) => o.aspect === round.drill.aspect), [round]);
  const aspectLabel = ASPECTS.find((a) => a.key === round.drill.aspect)?.label ?? '';

  if (done) {
    return (
      <FadeUp>
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 20 }}>
          <Mascot mood={score >= rounds.length - 1 ? 'cheer' : 'happy'} size={150} />
          <Txt variant="title" center>
            {score} / {rounds.length}
          </Txt>
          <Txt center muted>
            {score >= rounds.length - 1 ? 'Ang galing! You can hear time in Tagalog verbs now.' : 'Kaya mo ’yan! The time words (na, ngayon, bukas) are your best clues.'}
          </Txt>
          <Button title={`Finish  +${xp} XP`} variant="success" onPress={() => onFinish(xp)} style={{ alignSelf: 'stretch' }} />
        </View>
      </FadeUp>
    );
  }

  const answered = picked !== null;
  const correctText = round.options[answerIndex].text;
  const sentence = `${round.drill.before}${correctText}${round.drill.after}`;

  return (
    <View style={{ gap: 16 }}>
      <ProgressBar value={(i + (answered ? 1 : 0)) / rounds.length} />
      <Txt variant="h1">Which form fits?</Txt>
      <Card style={{ gap: 8 }}>
        <Chip label={`${round.verb.root} · ${round.verb.meaning}`} bg={withAlpha(t.colors.secondary, 0.14)} style={{ alignSelf: 'flex-start' }} />
        <Text style={{ fontFamily: t.fonts.bold, fontSize: 22, lineHeight: 32, color: t.colors.text }}>
          {round.drill.before}
          <Text style={{ color: answered ? shade(t.colors.success, -0.2) : t.colors.textMuted }}>{answered ? correctText : '_____'}</Text>
          {round.drill.after}
        </Text>
        <Txt variant="small" muted>
          {round.drill.translation}
        </Txt>
      </Card>
      <View style={{ gap: 10 }}>
        {round.options.map((o, k) => (
          <OptionCard
            key={o.aspect}
            badge={String(k + 1)}
            state={!answered ? 'idle' : k === answerIndex ? 'correct' : k === picked ? 'wrong' : 'disabled'}
            accessibilityLabel={o.text}
            onPress={
              answered
                ? undefined
                : () => {
                    const ok = k === answerIndex;
                    setPicked(k);
                    if (ok) setScore((s) => s + 1);
                    sfx(ok ? 'correct' : 'wrong');
                    haptic(ok ? 'success' : 'error');
                    if (canSpeak(sentence)) speak(sentence);
                  }
            }
          >
            <Txt variant="h3">{o.text}</Txt>
          </OptionCard>
        ))}
      </View>
      {answered ? (
        <FadeUp>
          <View style={{ gap: 12 }}>
            <TipBox text={`${correctText} is ${aspectLabel.toLowerCase()}: ${round.verb.gloss[round.drill.aspect]}. Clue: ${round.drill.cue}.`} />
            <Button
              title={i + 1 >= rounds.length ? 'See my score' : 'Next'}
              onPress={() => {
                setPicked(null);
                setI((n) => n + 1);
              }}
            />
          </View>
        </FadeUp>
      ) : null}
    </View>
  );
}

/** Practice tool: build -um- and mag- verbs in three aspects, then a quick quiz. */
export function VerbBuilder({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t } = useApp();
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 6, gap: 8 }}>
        <IconButton name="close" label="Close Verb builder" onPress={onClose} />
        <Txt variant="h2" style={{ flex: 1 }}>
          Verb builder
        </Txt>
        <Chip
          label={mode === 'learn' ? 'Quiz' : 'Learn'}
          icon={mode === 'learn' ? 'flash' : 'book'}
          color={t.colors.primary}
          bg={withAlpha(t.colors.primary, 0.12)}
          onPress={() => setMode(mode === 'learn' ? 'quiz' : 'learn')}
        />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
        {mode === 'learn' ? <Learn onQuiz={() => setMode('quiz')} /> : <Quiz key="quiz" onFinish={onFinish} speak={speak} />}
      </ScrollView>
    </View>
  );
}
