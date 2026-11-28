import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../AppContext';
import { haptic } from '../audio/audio';
import { Button, Card, ListRow, Screen, Txt } from '../components/primitives';
import { useToday } from '../hooks';
import { dueItems } from '../logic/progress';
import type { RootStackParamList } from '../navigation/types';
import { useProgress } from '../state/store';
import { shade, withAlpha } from '../theme/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function PracticeScreen() {
  const { config, theme: t } = useApp();
  const nav = useNavigation<Nav>();
  const srs = useProgress((s) => s.srs);
  const saved = useProgress((s) => s.saved);
  const today = useToday();
  const learned = Object.keys(srs).length;
  const due = dueItems(srs, today, 99).length;
  const weak = Object.values(srs).filter((e) => e.wrong > 0).length;
  const canPractice = learned >= 4;
  const tools = config.practiceTools ?? [];
  const Mascot = config.Mascot;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <Txt variant="title">Practice</Txt>
        <Card style={{ gap: 12, backgroundColor: withAlpha(t.colors.secondary, 0.1), borderColor: shade(t.colors.secondary, 0.3) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Mascot mood={canPractice ? 'happy' : 'think'} size={72} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="h2">{canPractice ? (due > 0 ? `${due} words ready for review` : 'Keep your words fresh') : 'Practice unlocks soon'}</Txt>
              <Txt variant="small" muted>
                {canPractice
                  ? `Spaced review picks what you’re about to forget${weak ? `, plus ${weak} you’ve missed before` : ''}.`
                  : 'Finish your first lesson and your words will show up here.'}
              </Txt>
            </View>
          </View>
          <Button title="Start review" icon="refresh" disabled={!canPractice} onPress={() => nav.navigate('Lesson', { mode: 'practice' })} testID="practice-start" />
        </Card>

        {tools.length ? (
          <>
            <Txt variant="h2" style={{ marginTop: 4 }}>
              {config.course.language} tools
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {tools.map((tool) => (
                <Pressable
                  key={tool.id}
                  accessibilityRole="button"
                  accessibilityLabel={tool.title}
                  onPress={() => {
                    haptic('tap');
                    nav.navigate('Tool', { toolId: tool.id });
                  }}
                  style={({ pressed }) => ({
                    width: '47.5%',
                    minHeight: 150,
                    backgroundColor: t.colors.surface,
                    borderRadius: t.radius,
                    borderWidth: 2,
                    borderBottomWidth: pressed ? 2 : 5,
                    transform: [{ translateY: pressed ? 3 : 0 }],
                    borderColor: t.colors.border,
                    padding: 14,
                    gap: 6,
                  })}
                >
                  <Text style={{ fontSize: 34 }}>{tool.emoji}</Text>
                  <Txt variant="h3">{tool.title}</Txt>
                  <Txt variant="small" muted numberOfLines={3}>
                    {tool.subtitle}
                  </Txt>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <Card style={{ paddingVertical: 4 }}>
          <ListRow emoji="📖" title="My phrasebook" subtitle={`${learned} learned · ${Object.keys(saved).length} saved`} onPress={() => nav.navigate('Phrasebook')} />
          <ListRow emoji="🧭" title="Find my level" subtitle="A 2-minute check that opens stops you already know" onPress={() => nav.navigate('Lesson', { mode: 'placement' })} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
