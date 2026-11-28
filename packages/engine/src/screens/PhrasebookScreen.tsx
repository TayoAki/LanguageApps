import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../AppContext';
import { haptic } from '../audio/audio';
import { Header } from '../components/Header';
import { SpeakerButton, TargetText } from '../components/learning';
import { Card, Chip, Screen, Txt } from '../components/primitives';
import { sayOf } from '../logic/generator';
import { useProgress } from '../state/store';

export function PhrasebookScreen() {
  const { config, theme: t, index } = useApp();
  const srs = useProgress((s) => s.srs);
  const saved = useProgress((s) => s.saved);
  const toggleSaved = useProgress((s) => s.toggleSaved);
  const [q, setQ] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return config.course.units
      .map((u) => ({
        unit: u,
        items: u.lessons
          .flatMap((l) => l.items)
          .filter((it) => srs[it.id])
          .filter((it) => !onlySaved || saved[it.id])
          .filter((it) => !needle || [it.text, it.meaning, it.roman ?? ''].some((s) => s.toLowerCase().includes(needle))),
      }))
      .filter((g) => g.items.length);
  }, [config, srs, saved, q, onlySaved]);

  const learned = Object.keys(srs).filter((id) => index.items[id]).length;

  return (
    <Screen>
      <Header title="My phrasebook" />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.colors.surface, borderWidth: 2, borderColor: t.colors.border, borderRadius: 14, paddingHorizontal: 12 }}>
          <Ionicons name="search" size={18} color={t.colors.textMuted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search words and phrases"
            placeholderTextColor={t.colors.textMuted}
            style={{ flex: 1, fontFamily: t.fonts.medium, fontSize: 16, color: t.colors.text, paddingVertical: 10 }}
          />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label={`All (${learned})`} onPress={() => setOnlySaved(false)} bg={!onlySaved ? t.colors.primary : t.colors.surfaceAlt} color={!onlySaved ? t.colors.onPrimary : t.colors.text} />
          <Chip label={`Saved (${Object.keys(saved).length})`} emoji="⭐" onPress={() => setOnlySaved(true)} bg={onlySaved ? t.colors.primary : t.colors.surfaceAlt} color={onlySaved ? t.colors.onPrimary : t.colors.text} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {groups.length === 0 ? (
          <Txt muted center style={{ marginTop: 30 }}>
            {learned === 0 ? 'Words you learn show up here.' : 'Nothing matches yet.'}
          </Txt>
        ) : null}
        {groups.map((g) => (
          <View key={g.unit.id} style={{ gap: 8 }}>
            <Txt variant="label" muted>
              {g.unit.emoji} {g.unit.title}
            </Txt>
            <Card style={{ gap: 12 }}>
              {g.items.map((it) => (
                <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <TargetText text={it.text} roman={it.roman} size="sm" center={false} />
                    <Txt variant="small" muted>
                      {it.meaning}
                    </Txt>
                  </View>
                  <SpeakerButton text={sayOf(it)} size="sm" />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={saved[it.id] ? 'Remove from saved' : 'Save'}
                    hitSlop={8}
                    onPress={() => {
                      haptic('tap');
                      toggleSaved(it.id);
                    }}
                  >
                    <Ionicons name={saved[it.id] ? 'star' : 'star-outline'} size={24} color={saved[it.id] ? t.colors.accent : t.colors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </Card>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
