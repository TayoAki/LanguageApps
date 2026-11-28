import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  Confetti,
  MascotBubble,
  OptionCard,
  PopIn,
  ProgressBar,
  Txt,
  haptic,
  sfx,
  useApp,
  withAlpha,
  type PracticeToolProps,
} from '@langapps/engine';

import { FingerspellStrip, LetterFlash } from '../sign/Fingerspelling';
import { spelled } from '../sign/letters';
import { ToolHeader } from './ToolHeader';
import { ROUND_LENGTH, SPEED_LEVELS, choicesFor, pickRound, type SpeedLevel } from './words';

function lettersPerSecond(ms: number) {
  const v = 1000 / ms;
  return v >= 2 ? `${v.toFixed(0)} letters a second` : v > 1.05 ? `${v.toFixed(1)} letters a second` : '1 letter a second';
}

function LevelMenu({ onPick, onClose }: { onPick: (l: SpeedLevel) => void; onClose: () => void }) {
  const { theme: t } = useApp();
  return (
    <View style={{ flex: 1 }}>
      <ToolHeader title="Fingerspelling speed reader" onClose={onClose} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
        <MascotBubble mood="happy" size={72} text="Pick a speed. Start slow: real conversations get quick!" />
        {SPEED_LEVELS.map((l) => (
          <Card key={l.id} onPress={() => onPick(l)} accessibilityLabel={`Level ${l.id}: ${l.title}`} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: withAlpha(t.colors.primary, 0.12),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontFamily: t.fonts.heavy, fontSize: 18, color: t.colors.primary }}>{l.id}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="h3">{l.title}</Txt>
                <Txt variant="small" muted>
                  {l.subtitle} · {lettersPerSecond(l.ms)}
                </Txt>
              </View>
            </View>
            <ProgressBar value={l.id / SPEED_LEVELS.length} height={8} color={t.colors.accent} />
          </Card>
        ))}
        <Txt variant="small" muted center style={{ marginTop: 4 }}>
          Tip: read the shape of the whole word. Fluent signers rarely read one letter at a time.
        </Txt>
      </ScrollView>
    </View>
  );
}

function Round({ level, onBack, onClose, onFinish }: { level: SpeedLevel; onBack: () => void; onClose: () => void; onFinish: (xp: number) => void }) {
  const { theme: t } = useApp();
  const [seed, setSeed] = useState(0);
  const words = useMemo(() => pickRound(level), [level, seed]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [playKey, setPlayKey] = useState(0);
  const [slow, setSlow] = useState(false);
  const word = words[idx];
  const choices = useMemo(() => (word ? choicesFor(word, level) : []), [word, level]);
  const done = idx >= words.length;

  useEffect(() => {
    if (done) return;
    setSlow(false);
    const id = setTimeout(() => setPlayKey((k) => k + 1), 400);
    return () => clearTimeout(id);
  }, [idx, done, seed]);

  const pick = (w: string) => {
    if (picked) return;
    setPicked(w);
    const ok = w === word;
    if (ok) setScore((s) => s + 1);
    sfx(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
  };

  // Reset playback with the word, so the next word starts once, after a short pause.
  const next = () => {
    setPicked(null);
    setPlayKey(0);
    setIdx((i) => i + 1);
  };

  const restart = () => {
    setPicked(null);
    setPlayKey(0);
    setScore(0);
    setIdx(0);
    setSeed((s) => s + 1);
  };

  if (done) {
    const xp = Math.min(15, 5 + level.id + Math.floor(score / 2));
    const perfect = score === words.length;
    return (
      <View style={{ flex: 1 }}>
        {perfect ? <Confetti /> : null}
        <ToolHeader title={level.title} onClose={onClose} onBack={onBack} />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, alignItems: 'stretch', paddingBottom: 40 }}>
          <PopIn style={{ alignItems: 'center' }}>
            <MascotBubble
              mood={score >= words.length - 2 ? 'cheer' : 'happy'}
              size={96}
              text={perfect ? 'Every single one! Your eyes are getting fast.' : score >= words.length / 2 ? 'Nice reading! Try the next speed when this feels easy.' : 'Good practice. Slow speeds build fast eyes.'}
            />
          </PopIn>
          <Card style={{ alignItems: 'center', gap: 6 }}>
            <Txt variant="label" muted>
              You read
            </Txt>
            <Txt variant="display">
              {score}/{words.length}
            </Txt>
            <Txt muted>{lettersPerSecond(level.ms)}</Txt>
          </Card>
          <Button title={`Collect +${xp} XP`} icon="star" onPress={() => onFinish(xp)} testID="speed-reader-finish" />
          <Button title="Play this speed again" variant="secondary" onPress={restart} />
          <Button title="Pick another speed" variant="ghost" onPress={onBack} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ToolHeader title={level.title} onClose={onClose} onBack={onBack} />
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <ProgressBar value={(idx + (picked ? 1 : 0)) / ROUND_LENGTH} height={10} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <LetterFlash word={word} ms={slow ? Math.round(level.ms * 1.6) : level.ms} size={190} playKey={playKey} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip
              label="Replay"
              emoji="🔁"
              onPress={() => {
                setSlow(false);
                setPlayKey((k) => k + 1);
              }}
            />
            <Chip
              label="Slower"
              emoji="🐢"
              onPress={() => {
                setSlow(true);
                setPlayKey((k) => k + 1);
              }}
            />
          </View>
        </View>
        {picked ? (
          <PopIn>
            <Card style={{ gap: 10, backgroundColor: picked === word ? t.colors.successBg : t.colors.dangerBg, borderColor: picked === word ? t.colors.success : t.colors.danger }}>
              <Txt variant="h3" center>
                {picked === word ? 'Yes! ' : 'It was '}
                {spelled(word)}
              </Txt>
              <FingerspellStrip word={word} size={word.length > 6 ? 34 : 40} captions />
            </Card>
          </PopIn>
        ) : null}
        <View style={{ gap: 10 }}>
          {choices.map((c, i) => (
            <OptionCard
              key={c}
              badge={String(i + 1)}
              accessibilityLabel={c}
              state={!picked ? 'idle' : c === word ? 'correct' : c === picked ? 'wrong' : 'disabled'}
              onPress={picked ? undefined : () => pick(c)}
            >
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, letterSpacing: 1.5, color: t.colors.text }}>{c}</Text>
            </OptionCard>
          ))}
        </View>
        {picked ? <Button title={idx + 1 >= words.length ? 'See results' : 'Next word'} onPress={next} testID="speed-reader-next" /> : null}
      </ScrollView>
    </View>
  );
}

/** Practice tool: read fingerspelled names and words at five speeds, from slow to conversational. */
export function SpeedReader({ onClose, onFinish }: PracticeToolProps) {
  const [level, setLevel] = useState<SpeedLevel | null>(null);
  if (!level) return <LevelMenu onPick={setLevel} onClose={onClose} />;
  return <Round key={level.id} level={level} onBack={() => setLevel(null)} onClose={onClose} onFinish={onFinish} />;
}
