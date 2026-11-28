import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useApp } from '../AppContext';
import { Button, Card, IconButton, Screen, Txt } from '../components/primitives';
import { MonthCalendar, StatTile, WeeklyBars } from '../components/stats';
import { useMotivation, useStreakView, useToday } from '../hooks';
import { parseDay } from '../logic/dates';
import type { RootStackParamList } from '../navigation/types';
import { shareText } from '../share/shareActions';
import { useProgress } from '../state/store';
import { withAlpha } from '../theme/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const { config, theme: t, index } = useApp();
  const nav = useNavigation<Nav>();
  const profile = useProgress((s) => s.profile);
  const setName = useProgress((s) => s.setName);
  const totalXp = useProgress((s) => s.totalXp);
  const xpByDay = useProgress((s) => s.xpByDay);
  const goal = useProgress((s) => s.dailyGoalXp);
  const words = useProgress((s) => Object.keys(s.srs).length);
  const wins = useProgress((s) => s.wins);
  const shieldDaysArr = useProgress((s) => s.streak.shieldDays);
  const recordShare = useProgress((s) => s.recordShare);
  const streak = useStreakView();
  const motivation = useMotivation();
  const today = useToday();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile.name);
  const Mascot = config.Mascot;

  const active = useMemo(() => new Set(Object.keys(xpByDay).filter((k) => (xpByDay[k] ?? 0) > 0)), [xpByDay]);
  const shieldDays = useMemo(() => new Set(shieldDaysArr), [shieldDaysArr]);
  const joined = parseDay(profile.joined || today).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const invite = async () => {
    const link = config.links.appStoreUrl ? ` ${config.links.appStoreUrl}` : '';
    const ok = await shareText(`I’m learning ${config.course.language} with ${config.appName}: 3 minutes a day, free, no ads. Learn with me!${link}`);
    if (ok) recordShare();
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 8 }}>
        <IconButton name="settings-outline" label="Settings" onPress={() => nav.navigate('Settings')} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 14, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: withAlpha(t.colors.primary, 0.14), alignItems: 'center', justifyContent: 'center' }}>
            <Mascot mood="happy" size={96} />
          </View>
          <Txt variant="title" center onPress={() => setEditing(true)}>
            {profile.name || 'Add your name ✏️'}
          </Txt>
          <Txt muted center>
            Learning {config.course.language}
            {motivation ? ` ${motivation.shareLine}` : ''}
          </Txt>
          <Txt variant="caption" muted>
            Since {joined}
          </Txt>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatTile emoji="🔥" value={streak.current} label="Day streak" color={t.colors.streak} />
          <StatTile emoji="🏆" value={streak.longest} label="Longest streak" />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatTile emoji="⚡" value={totalXp} label="Total XP" />
          <StatTile emoji="🧺" value={words} label="Words learned" />
        </View>

        <Card style={{ gap: 12 }}>
          <Txt variant="h3">This week</Txt>
          <WeeklyBars xpByDay={xpByDay} today={today} goal={goal} />
        </Card>

        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Txt variant="h3" style={{ flex: 1 }}>
              Real conversations
            </Txt>
            <Txt variant="caption" muted>
              {wins.length}
            </Txt>
          </View>
          {wins.length ? (
            wins.slice(0, 5).map((w) => {
              const it = index.items[w.itemId];
              return (
                <View key={w.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Text style={{ fontSize: 24 }}>{w.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Txt variant="bodyBold" numberOfLines={1}>
                      “{it?.text ?? ''}”
                    </Txt>
                    <Txt variant="small" muted numberOfLines={2}>
                      {w.text} · {parseDay(w.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Txt>
                  </View>
                </View>
              );
            })
          ) : (
            <Txt variant="small" muted>
              After a lesson you get a mission: one phrase to use with {motivation?.person ?? 'someone you love'}. Log how it went and it shows up here.
            </Txt>
          )}
        </Card>

        <Card>
          <MonthCalendar activeDays={active} shieldDays={shieldDays} today={today} />
        </Card>

        <Button title="Share my progress" icon="share-outline" onPress={() => nav.navigate('Share', { kind: 'streak' })} />
        <Button title="Invite a friend to learn with you" variant="secondary" icon="people-outline" onPress={invite} />
      </ScrollView>

      <Modal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: t.colors.surface, borderRadius: 24, padding: 20, gap: 14, width: '100%', maxWidth: 420, alignSelf: 'center' }}>
            <Txt variant="h2">What should we call you?</Txt>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              autoFocus
              maxLength={30}
              placeholder="Your first name"
              placeholderTextColor={t.colors.textMuted}
              style={{ fontFamily: t.fonts.bold, fontSize: 18, color: t.colors.text, borderWidth: 2, borderColor: t.colors.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }}
            />
            <Txt variant="caption" muted>
              Stays on this device. Used in your reminders.
            </Txt>
            <Button
              title="Save"
              onPress={() => {
                setName(draft.trim());
                setEditing(false);
              }}
            />
            <Button title="Cancel" variant="ghost" small onPress={() => setEditing(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
