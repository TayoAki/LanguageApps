import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  FadeUp,
  IconButton,
  MascotBubble,
  ProgressBar,
  Txt,
  haptic,
  sfx,
  shade,
  useApp,
  useProgress,
  type CustomExercise,
  type PracticeToolProps,
} from '@langapps/engine';

import { course } from '../course';
import { ListenersBoard, type ThreeListenersData } from '../exercises/ListenersBoard';

const ROUNDS = 5;

/** Every "three listeners" set in the course, with the items it practices. */
const SETS: { data: ThreeListenersData; items: string[] }[] = course.units.flatMap((u) =>
  u.lessons.flatMap((l) =>
    (l.exercises ?? [])
      .filter((e): e is CustomExercise => e.type === 'custom' && e.kind === 'three-listeners')
      .map((e) => ({ data: e.data as ThreeListenersData, items: e.items ?? [] })),
  ),
);

function shuffle<T>(arr: T[]): T[] {
  return arr
    .map((v) => ({ v, k: Math.random() }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.v);
}

/** Speech level switch: one sentence, three listeners, five quick rounds. */
export function LevelSwitch({ onClose, onFinish, speak }: PracticeToolProps) {
  const { theme: t } = useApp();
  const srs = useProgress((s) => s.srs);
  const [game, setGame] = useState(0);
  const rounds = useMemo(() => {
    // Prefer sets whose phrases the learner has met; top up with the rest.
    const known = SETS.filter((s) => s.items.length > 0 && s.items.every((id) => srs[id]));
    const rest = SETS.filter((s) => !known.includes(s));
    return [...shuffle(known), ...shuffle(rest)].slice(0, ROUNDS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);
  const [i, setI] = useState(0);
  const [allRight, setAllRight] = useState<boolean | null>(null);
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>('answering');
  const [right, setRight] = useState(0);
  const done = i >= rounds.length;
  const xp = 5 + right;

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 6, gap: 4 }}>
      <IconButton name="close" label="Close speech level switch" onPress={onClose} />
      <Txt variant="h2" style={{ flex: 1 }}>
        Speech level switch
      </Txt>
    </View>
  );

  if (done) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
          <FadeUp>
            <MascotBubble
              mood={right >= rounds.length - 1 ? 'cheer' : 'happy'}
              size={96}
              text={right === rounds.length ? '완벽해요! Every listener got the right Korean.' : `${right} of ${rounds.length} perfect. Each round makes it more automatic!`}
            />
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
              setAllRight(null);
            }}
          />
        </ScrollView>
      </View>
    );
  }

  const set = rounds[i];
  const check = () => {
    if (allRight === null || status !== 'answering') return;
    setStatus(allRight ? 'correct' : 'wrong');
    if (allRight) setRight((r) => r + 1);
    sfx(allRight ? 'correct' : 'wrong');
    haptic(allRight ? 'success' : 'error');
  };
  const next = () => {
    setI((x) => x + 1);
    setStatus('answering');
    setAllRight(null);
  };

  return (
    <View style={{ flex: 1 }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 180, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={(i + (status === 'answering' ? 0 : 1)) / rounds.length} height={12} />
          </View>
          <Txt variant="caption" muted>{`${i + 1} / ${rounds.length}`}</Txt>
        </View>
        <Txt muted>One sentence, three listeners. Give each person the version they should hear.</Txt>
        <ListenersBoard key={`${game}-${i}`} data={set.data} status={status} speak={speak} onChange={setAllRight} />
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 12, gap: 8, backgroundColor: status === 'answering' ? t.colors.background : status === 'correct' ? t.colors.successBg : t.colors.dangerBg, borderTopLeftRadius: status === 'answering' ? 0 : 24, borderTopRightRadius: status === 'answering' ? 0 : 24 }}>
        {status === 'answering' ? (
          <Button title="Check" onPress={check} disabled={allRight === null} />
        ) : (
          <>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, color: status === 'correct' ? shade(t.colors.success, -0.38) : shade(t.colors.danger, -0.32) }}>
              {status === 'correct' ? '맞아요! Perfect levels.' : 'Almost! Check the green answers above.'}
            </Text>
            <Button title={i + 1 >= rounds.length ? 'See results' : 'Next sentence'} variant={status === 'correct' ? 'success' : 'danger'} onPress={next} />
          </>
        )}
      </View>
    </View>
  );
}
