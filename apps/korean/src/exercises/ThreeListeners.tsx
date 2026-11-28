import React, { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { Txt, type CustomExerciseProps } from '@langapps/engine';

import { ListenersBoard, type ThreeListenersData } from './ListenersBoard';

export type { ListenerRow, ThreeListenersData } from './ListenersBoard';

/** "One sentence, three listeners": match each listener with the right speech level. */
export function ThreeListeners({ data, status, setCheck, complete, speak }: CustomExerciseProps<ThreeListenersData>) {
  const valid = Array.isArray(data?.rows) && data.rows.length >= 2 && !!data.meaning;

  // Broken data should never block a lesson: skip the step.
  useEffect(() => {
    if (!valid) complete({ correct: true, ungraded: true });
  }, [valid, complete]);

  const onChange = useCallback(
    (allRight: boolean | null) => {
      setCheck(allRight === null ? null : () => ({ correct: allRight, answer: data.rows.map((r) => `${r.emoji} ${r.text}`).join('   ') }));
    },
    [data, setCheck],
  );

  if (!valid) return null;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 2 }}>
        <Txt variant="h1">{data.rows.length === 3 ? 'One sentence, three listeners' : 'One sentence, two listeners'}</Txt>
        <Txt muted>Give each person the version they should hear.</Txt>
      </View>
      <ListenersBoard data={data} status={status} speak={speak} onChange={onChange} />
    </View>
  );
}
