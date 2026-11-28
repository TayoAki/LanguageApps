import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../AppContext';
import { haptic, sfx } from '../audio/audio';
import { ConfirmModal } from '../components/ConfirmModal';
import { FadeUp, ProgressBar, Pulse, Ring } from '../components/feedback';
import { SpeakerButton, TargetText } from '../components/learning';
import { Button, Card, Chip, IconButton, Screen, Txt } from '../components/primitives';
import { fillTemplate, useDailyXp, useMotivation, useNextLesson, usePhraseOfTheDay, useStreakView, useToday } from '../hooks';
import { isLessonUnlocked, unitProgress } from '../logic/course';
import { sayOf } from '../logic/generator';
import type { RootStackParamList } from '../navigation/types';
import { useProgress } from '../state/store';
import type { Unit } from '../types';
import { readableOn, shade, withAlpha } from '../theme/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const REACTIONS = [
  { emoji: '😍', text: 'They loved it' },
  { emoji: '😂', text: 'We laughed together' },
  { emoji: '😮', text: 'They were so surprised' },
  { emoji: '🗣️', text: 'They answered me back' },
];

function TopBar() {
  const { config, theme: t } = useApp();
  const nav = useNavigation<Nav>();
  const streak = useStreakView();
  const daily = useDailyXp();
  const Mascot = config.Mascot;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
        <Mascot mood="happy" size={40} />
        <View style={{ flexShrink: 1 }}>
          <Txt variant="caption" muted numberOfLines={1}>
            {config.course.nativeName}
          </Txt>
          <Txt variant="h3" numberOfLines={1}>
            {config.appName}
          </Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Chip
          emoji="🔥"
          label={String(streak.current)}
          color={streak.doneToday ? t.colors.streak : t.colors.textMuted}
          bg={streak.doneToday ? withAlpha(t.colors.streak, 0.14) : t.colors.surfaceAlt}
          onPress={() => nav.navigate('Streak')}
          accessibilityLabel={`${streak.current} day streak`}
        />
        <Chip
          emoji="🛡️"
          label={String(streak.shields)}
          color={t.colors.secondary}
          bg={withAlpha(t.colors.secondary, 0.12)}
          onPress={() => nav.navigate('Streak')}
          accessibilityLabel={`${streak.shields} streak shields`}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={`Daily goal ${daily.xp} of ${daily.goal} XP`} onPress={() => nav.navigate('Tabs', { screen: 'Quests' })}>
          <Ring value={daily.progress} size={38} stroke={5} color={daily.done ? t.colors.success : t.colors.accent}>
            <Text style={{ fontSize: 14 }}>{daily.done ? '✅' : '⚡'}</Text>
          </Ring>
        </Pressable>
      </View>
    </View>
  );
}

function UpNext() {
  const { config, theme: t, index } = useApp();
  const nav = useNavigation<Nav>();
  const next = useNextLesson();
  const Mascot = config.Mascot;
  if (!next) {
    const allDone = index.lessonOrder.length > 0;
    return (
      <LinearGradient colors={[t.colors.primary, shade(t.colors.primary, -0.25)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 20, overflow: 'hidden' }}>
        <Txt variant="label" color={withAlpha(t.colors.onPrimary, 0.85)}>
          {allDone ? 'Journey complete' : 'Up next'}
        </Txt>
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 26, color: t.colors.onPrimary, marginTop: 4, maxWidth: '70%' }}>You finished every stop! 🏆</Text>
        <Text style={{ fontFamily: t.fonts.bold, fontSize: 15, color: withAlpha(t.colors.onPrimary, 0.9), marginTop: 4, maxWidth: '68%' }}>Keep it fresh with a quick practice.</Text>
        <Button title="Practice" variant="white" icon="refresh" onPress={() => nav.navigate('Lesson', { mode: 'practice' })} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
        <View style={{ position: 'absolute', right: -4, bottom: -6 }} pointerEvents="none">
          <Mascot mood="cheer" size={120} />
        </View>
      </LinearGradient>
    );
  }
  const color = next.unit.color;
  const fg = readableOn(color);
  return (
    <LinearGradient colors={[color, shade(color, -0.22)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 20, overflow: 'hidden' }}>
      <Txt variant="label" color={withAlpha(fg, 0.85)}>
        Up next · Stop {next.unitIndex + 1} · Lesson {next.lessonIndex + 1} of {next.unit.lessons.length}
      </Txt>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 27, lineHeight: 33, color: fg, marginTop: 6, maxWidth: '72%' }}>{next.lesson.title}</Text>
      <Text style={{ fontFamily: t.fonts.bold, fontSize: 15, lineHeight: 21, color: withAlpha(fg, 0.92), marginTop: 4, maxWidth: '66%' }}>🎯 {next.lesson.goal}</Text>
      <Button
        title="Start"
        variant="white"
        color={shade(color, -0.1)}
        icon="play"
        onPress={() => nav.navigate('Lesson', { mode: 'lesson', lessonId: next.lesson.id })}
        style={{ marginTop: 16, alignSelf: 'flex-start', paddingHorizontal: 30 }}
        testID="home-start"
      />
      <View style={{ position: 'absolute', right: -6, bottom: -8 }} pointerEvents="none">
        <Mascot mood="cheer" size={124} />
      </View>
    </LinearGradient>
  );
}

function MissionCard({ onDidIt }: { onDidIt: () => void }) {
  const { theme: t, index } = useApp();
  const mission = useProgress((s) => s.mission);
  const dismiss = useProgress((s) => s.dismissMission);
  const motivation = useMotivation();
  const today = useToday();
  if (!mission) return null;
  const item = index.items[mission.itemId];
  if (!item) return null;
  const isToday = mission.day === today;
  const person = motivation?.person ?? 'someone you love';
  return (
    <FadeUp>
      <Card style={{ gap: 10, borderColor: withAlpha(t.colors.accent, 0.7), backgroundColor: withAlpha(t.colors.accent, 0.1) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 20 }}>💬</Text>
          <Txt variant="label" style={{ flex: 1 }}>
            {isToday ? 'Today’s mission' : 'Mission check-in'}
          </Txt>
        </View>
        <Txt variant="h3">{isToday ? fillTemplate(mission.prompt, { person, title: motivation?.title ?? person }) : `Did you get to use this with ${person}?`}</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <TargetText text={item.text} roman={item.roman} size="md" center={false} />
            <Txt variant="small" muted>
              {item.meaning}
            </Txt>
          </View>
          <SpeakerButton text={sayOf(item)} size="sm" />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Button title="I used it!" variant="success" small icon="checkmark-circle" onPress={onDidIt} style={{ flex: 1 }} />
          <Button title="Skip" variant="ghost" small onPress={dismiss} />
        </View>
      </Card>
    </FadeUp>
  );
}

function WinModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { theme: t, config } = useApp();
  const nav = useNavigation<Nav>();
  const mission = useProgress((s) => s.mission);
  const logWin = useProgress((s) => s.logWin);
  const [pick, setPick] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const Mascot = config.Mascot;
  const save = () => {
    if (!mission) return onClose();
    const r = pick !== null ? REACTIONS[pick] : null;
    logWin({ itemId: mission.itemId, text: custom.trim() || r?.text || 'I used it for real', emoji: r?.emoji ?? '💬' });
    sfx('streak');
    haptic('success');
    onClose();
    setPick(null);
    setCustom('');
    setTimeout(() => nav.navigate('Share', { kind: 'win' }), 250);
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' }}>
        <View style={{ backgroundColor: t.colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 34, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Mascot mood="cheer" size={92} />
            <Txt variant="h1" center>
              You said it for real! 🎉
            </Txt>
            <Txt muted center>
              How did it go?
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {REACTIONS.map((r, i) => (
              <Pressable
                key={r.text}
                accessibilityRole="button"
                accessibilityLabel={r.text}
                onPress={() => {
                  haptic('tap');
                  setPick(i);
                }}
                style={{
                  width: '48%',
                  borderRadius: 16,
                  borderWidth: 2,
                  borderBottomWidth: 4,
                  borderColor: pick === i ? t.colors.secondary : t.colors.border,
                  backgroundColor: pick === i ? withAlpha(t.colors.secondary, 0.12) : t.colors.surface,
                  padding: 12,
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Text style={{ fontSize: 28 }}>{r.emoji}</Text>
                <Txt variant="small" center>
                  {r.text}
                </Txt>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={custom}
            onChangeText={setCustom}
            placeholder="Or tell it in your own words…"
            placeholderTextColor={t.colors.textMuted}
            maxLength={140}
            style={{ fontFamily: t.fonts.medium, fontSize: 16, color: t.colors.text, backgroundColor: t.colors.surface, borderRadius: 14, borderWidth: 2, borderColor: t.colors.border, paddingHorizontal: 14, paddingVertical: 12 }}
          />
          <Button title="Save my win" onPress={save} disabled={pick === null && !custom.trim()} />
          <Button title="Cancel" variant="ghost" small onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function PhraseOfTheDay() {
  const nav = useNavigation<Nav>();
  const item = usePhraseOfTheDay();
  if (!item) return null;
  return (
    <Card style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Txt variant="label" muted style={{ flex: 1 }}>
          ✨ Phrase of the day
        </Txt>
        <IconButton name="share-outline" label="Share this phrase" size={22} onPress={() => nav.navigate('Share', { kind: 'phrase', text: item.text, meaning: item.meaning, itemId: item.id })} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <TargetText text={item.text} roman={item.roman} size="md" center={false} />
        </View>
        <SpeakerButton text={sayOf(item)} size="sm" />
      </View>
      <Txt muted>{item.meaning}</Txt>
    </Card>
  );
}

function Stamp({ unit, lessonIndex, onLocked }: { unit: Unit; lessonIndex: number; onLocked: () => void }) {
  const { theme: t, index } = useApp();
  const nav = useNavigation<Nav>();
  const completed = useProgress((s) => s.completed);
  const placementUnit = useProgress((s) => s.placementUnit);
  const next = useNextLesson();
  const lesson = unit.lessons[lessonIndex];
  const done = !!completed[lesson.id];
  const unlocked = isLessonUnlocked(index, lesson.id, { completed, placementUnit });
  const isNext = next?.lesson.id === lesson.id;
  const color = unit.color;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}${done ? ', completed' : unlocked ? '' : ', locked'}`}
      onPress={() => {
        haptic('tap');
        if (unlocked) nav.navigate('Lesson', { mode: 'lesson', lessonId: lesson.id });
        else onLocked();
      }}
      style={({ pressed }) => ({ width: 78, alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}
    >
      <Pulse active={isNext}>
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? color : unlocked ? t.colors.surface : t.colors.surfaceAlt,
            borderWidth: 3,
            borderBottomWidth: 6,
            borderColor: done ? shade(color, -0.25) : isNext ? color : t.colors.border,
            transform: [{ rotate: done ? `${lessonIndex % 2 ? 7 : -7}deg` : '0deg' }],
          }}
        >
          {done ? (
            <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderStyle: 'dashed', borderColor: withAlpha('#FFFFFF', 0.7), alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="checkmark" size={24} color={readableOn(color)} />
            </View>
          ) : unlocked ? (
            <Text style={{ fontFamily: t.fonts.heavy, fontSize: 20, color: isNext ? color : t.colors.text }}>{lessonIndex + 1}</Text>
          ) : (
            <Ionicons name="lock-closed" size={20} color={t.colors.textMuted} />
          )}
        </View>
      </Pulse>
      <Text numberOfLines={2} style={{ fontFamily: t.fonts.bold, fontSize: 11, lineHeight: 14, textAlign: 'center', color: unlocked ? t.colors.text : t.colors.textMuted }}>
        {lesson.title}
      </Text>
    </Pressable>
  );
}

function UnitStop({ unit, unitIndex, last, onLocked }: { unit: Unit; unitIndex: number; last: boolean; onLocked: (u: number) => void }) {
  const { theme: t, index } = useApp();
  const nav = useNavigation<Nav>();
  const completed = useProgress((s) => s.completed);
  const placementUnit = useProgress((s) => s.placementUnit);
  const prog = unitProgress(unit, completed);
  const open = isLessonUnlocked(index, unit.lessons[0].id, { completed, placementUnit });
  const doneAll = prog.done === prog.total;
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 46, alignItems: 'center' }}>
        <View
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            backgroundColor: open ? unit.color : t.colors.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 3,
            borderColor: open ? shade(unit.color, -0.2) : t.colors.border,
          }}
        >
          <Text style={{ fontSize: 22 }}>{doneAll ? '🏅' : unit.emoji}</Text>
        </View>
        {!last ? <View style={{ flex: 1, width: 0, borderLeftWidth: 3, borderStyle: 'dashed', borderColor: open ? withAlpha(unit.color, 0.5) : t.colors.border, marginVertical: 4 }} /> : null}
      </View>
      <Card style={{ flex: 1, marginBottom: 18, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
          <View style={{ flex: 1 }}>
            <Txt variant="label" color={open ? shade(unit.color, -0.15) : t.colors.textMuted}>
              Stop {unitIndex + 1} · {unit.place}
            </Txt>
            <Txt variant="h2">{unit.title}</Txt>
          </View>
          <IconButton name="book-outline" label={`${unit.title} guide`} color={shade(unit.color, -0.1)} size={22} onPress={() => nav.navigate('UnitGuide', { unitId: unit.id })} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={prog.done / Math.max(1, prog.total)} color={unit.color} height={10} />
          </View>
          <Txt variant="caption" muted>
            {prog.done}/{prog.total}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {unit.lessons.map((l, li) => (
            <Stamp key={l.id} unit={unit} lessonIndex={li} onLocked={() => onLocked(unitIndex)} />
          ))}
        </View>
        {!open ? <Button title="Jump ahead" small variant="secondary" icon="flash-outline" onPress={() => onLocked(unitIndex)} accessibilityHint="Take a quick check to open this stop" /> : null}
      </Card>
    </View>
  );
}

export function HomeScreen() {
  const { config, index, theme: t } = useApp();
  const nav = useNavigation<Nav>();
  const pendingStart = useProgress((s) => s.pendingStart);
  const clearPendingStart = useProgress((s) => s.clearPendingStart);
  const streak = useStreakView();
  const [jumpUnit, setJumpUnit] = useState<number | null>(null);
  const [winOpen, setWinOpen] = useState(false);

  useEffect(() => {
    if (!pendingStart) return;
    const start = pendingStart;
    const first = index.lessonOrder[0];
    // Clear the flag inside the timer: clearing it first would re-run this effect and cancel the timer.
    const id = setTimeout(() => {
      clearPendingStart();
      if (start === 'placement') nav.navigate('Lesson', { mode: 'placement' });
      else if (first) nav.navigate('Lesson', { mode: 'lesson', lessonId: first.lesson.id });
    }, 400);
    return () => clearTimeout(id);
  }, [pendingStart, clearPendingStart, index, nav]);

  const units = config.course.units;
  const jumpTarget = jumpUnit !== null ? units[jumpUnit] : null;

  return (
    <Screen>
      <TopBar />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14, paddingBottom: 40 }}>
        {streak.broken && streak.longest > 0 ? (
          <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 12 }} lip={2}>
            <Text style={{ fontSize: 22 }}>🌱</Text>
            <Txt variant="small" style={{ flex: 1 }}>
              Fresh start! One lesson today begins a new streak.
            </Txt>
          </Card>
        ) : streak.atRisk && streak.current > 0 ? (
          <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 12 }} lip={2}>
            <Text style={{ fontSize: 22 }}>🔥</Text>
            <Txt variant="small" style={{ flex: 1 }}>
              One lesson today makes it {streak.current + 1} days{streak.coveredByShields ? '. Your shield has your back.' : '.'}
            </Txt>
          </Card>
        ) : null}
        <UpNext />
        <MissionCard onDidIt={() => setWinOpen(true)} />
        <PhraseOfTheDay />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
          <Txt variant="h1" style={{ flex: 1 }}>
            Your journey
          </Txt>
          <Txt variant="caption" muted>
            {units.length} stops
          </Txt>
        </View>
        <View>
          {units.map((u, ui) => (
            <UnitStop key={u.id} unit={u} unitIndex={ui} last={ui === units.length - 1} onLocked={setJumpUnit} />
          ))}
        </View>
      </ScrollView>
      <ConfirmModal
        visible={jumpTarget !== null}
        title={jumpTarget ? `Jump to “${jumpTarget.title}”?` : ''}
        body="Pass a quick check (about 8 questions) to open this stop, or finish the lessons before it."
        confirmLabel="Take the check"
        cancelLabel="Not now"
        confirmPrimary
        mood="think"
        onCancel={() => setJumpUnit(null)}
        onConfirm={() => {
          const u = jumpUnit;
          setJumpUnit(null);
          if (u !== null) nav.navigate('Lesson', { mode: 'jump', unitIndex: u });
        }}
      />
      <WinModal visible={winOpen} onClose={() => setWinOpen(false)} />
    </Screen>
  );
}
