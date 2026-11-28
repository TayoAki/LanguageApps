import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { SpeakerButton, TargetText } from '../components/learning';
import { Card, Txt } from '../components/primitives';
import { sayOf } from '../logic/generator';
import type { RootScreenProps } from '../navigation/types';
import { readableOn, shade, withAlpha } from '../theme/theme';

export function UnitGuideScreen({ route }: RootScreenProps<'UnitGuide'>) {
  const { config, theme: t } = useApp();
  const unit = config.course.units.find((u) => u.id === route.params.unitId);
  if (!unit) return null;
  const items = unit.lessons.flatMap((l) => l.items);
  const fg = readableOn(unit.color);
  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Header title="Guidebook" close />
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
          <View style={{ backgroundColor: unit.color, borderRadius: 24, padding: 20, gap: 6, borderBottomWidth: 5, borderBottomColor: shade(unit.color, -0.25) }}>
            <Text style={{ fontSize: 40 }}>{unit.emoji}</Text>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, letterSpacing: 1.2, color: withAlpha(fg, 0.85) }}>{unit.place.toUpperCase()}</Text>
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 26, color: fg }}>{unit.title}</Text>
            <Text style={{ fontFamily: t.fonts.medium, fontSize: 16, lineHeight: 23, color: withAlpha(fg, 0.95) }}>{unit.guide.intro}</Text>
          </View>
          {unit.guide.tips.map((tip) => (
            <Card key={tip.title} style={{ gap: 8 }}>
              <Txt variant="h3">💡 {tip.title}</Txt>
              <Txt>{tip.body}</Txt>
              {tip.examples?.map((ex, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: withAlpha(unit.color, 0.08), borderRadius: 12, padding: 10 }}>
                  <View style={{ flex: 1 }}>
                    <TargetText text={ex.text} roman={ex.roman} size="sm" center={false} />
                    <Txt variant="small" muted>
                      {ex.meaning}
                    </Txt>
                  </View>
                  {config.course.speechLocale ? <SpeakerButton text={ex.text} size="sm" /> : null}
                </View>
              ))}
            </Card>
          ))}
          <Txt variant="h2" style={{ marginTop: 4 }}>
            Key phrases
          </Txt>
          <Card style={{ gap: 12 }}>
            {items.map((it) => (
              <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ fontSize: 22, width: 30, textAlign: 'center' }}>{it.emoji ?? '•'}</Text>
                <View style={{ flex: 1 }}>
                  <TargetText text={it.text} roman={it.roman} size="sm" center={false} />
                  <Txt variant="small" muted>
                    {it.meaning}
                  </Txt>
                </View>
                <SpeakerButton text={sayOf(it)} size="sm" />
              </View>
            ))}
          </Card>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
