import React, { useCallback } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { speak, stopSpeaking } from '../audio/audio';
import { Button, Txt } from '../components/primitives';
import type { RootScreenProps } from '../navigation/types';
import { useSession } from '../state/session';
import { useProgress } from '../state/store';

/** Hosts an app-specific practice tool full screen. */
export function ToolScreen({ route, navigation }: RootScreenProps<'Tool'>) {
  const { config, theme: t, index } = useApp();
  const recordSession = useProgress((s) => s.recordSession);
  const setLast = useSession((s) => s.setLast);
  const tool = (config.practiceTools ?? []).find((x) => x.id === route.params.toolId);

  const onClose = useCallback(() => {
    stopSpeaking();
    navigation.goBack();
  }, [navigation]);

  const onFinish = useCallback(
    (xp: number) => {
      stopSpeaking();
      const amount = Math.max(0, Math.min(30, Math.round(xp)));
      const summary = recordSession(
        { mode: 'tool', graded: 0, firstTryCorrect: 0, mistakes: 0, bestCombo: 0, itemOutcomes: {}, introduced: [], durationSec: 60, retriesFixed: 0, xpOverride: amount },
        index,
      );
      setLast({ mode: 'tool', summary, durationSec: 60, items: [] });
      navigation.replace('LessonComplete');
    },
    [index, navigation, recordSession, setLast],
  );

  if (!tool) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
        <Txt variant="h2">This tool isn’t available.</Txt>
        <Button title="Back" onPress={onClose} />
      </SafeAreaView>
    );
  }
  const Comp = tool.component;
  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Comp onClose={onClose} onFinish={onFinish} speak={speak} />
      </View>
    </SafeAreaView>
  );
}
