import React, { useEffect, useMemo } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as StoreReview from 'expo-store-review';

import { useApp } from '../AppContext';
import { haptic, sfx } from '../audio/audio';
import { Confetti, CountUp, FadeUp, PopIn, ProgressBar } from '../components/feedback';
import { SpeakerButton, TargetText } from '../components/learning';
import { Button, Card, Txt } from '../components/primitives';
import { fillTemplate, pickLine, useDailyXp, useMotivation } from '../hooks';
import { dayKey, daysBetween } from '../logic/dates';
import { sayOf } from '../logic/generator';
import type { RootScreenProps } from '../navigation/types';
import { useSession } from '../state/session';
import { useProgress } from '../state/store';
import { shade, withAlpha } from '../theme/theme';

function StatPill({ emoji, label, value, color }: { emoji: string; label: string; value: React.ReactNode; color: string }) {
  const { theme: t } = useApp();
  return (
    <View style={{ flex: 1, borderRadius: 18, borderWidth: 2, borderColor: color, backgroundColor: withAlpha(color, 0.1), overflow: 'hidden' }}>
      <View style={{ backgroundColor: color, paddingVertical: 4, alignItems: 'center' }}>
        <Text style={{ fontFamily: t.fonts.heavy, fontSize: 12, letterSpacing: 1, color: '#FFFFFF' }}>{label.toUpperCase()}</Text>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: 10, gap: 2 }}>
        <Text style={{ fontSize: 18 }}>{emoji}</Text>
        {value}
      </View>
    </View>
  );
}

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function LessonCompleteScreen({ navigation }: RootScreenProps<'LessonComplete'>) {
  const { config, theme: t, index } = useApp();
  const last = useSession((s) => s.last);
  const daily = useDailyXp();
  const motivation = useMotivation();
  const reviewAskedAt = useProgress((s) => s.reviewAskedAt);
  const markReviewAsked = useProgress((s) => s.markReviewAsked);
  const lessonsDone = useProgress((s) => s.stats.lessons);
  const Mascot = config.Mascot;
  const title = useMemo(() => pickLine(config.copy.lessonComplete, 'Lesson complete!'), [config]);

  useEffect(() => {
    sfx('complete');
    haptic('success');
  }, []);

  const home = () => navigation.navigate('Tabs');

  if (!last) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Button title="Continue" onPress={home} style={{ alignSelf: 'stretch' }} />
      </SafeAreaView>
    );
  }

  const valueStyle = { fontFamily: t.fonts.heavy, fontSize: 22, color: t.colors.text };

  // Placement and jump checks get a simple result screen.
  if (last.mode === 'placement' || (last.mode === 'jump' && last.unit !== undefined)) {
    const units = config.course.units;
    const placement = last.mode === 'placement';
    const unitIdx = last.unit ?? 0;
    const unit = units[unitIdx];
    const passed = placement || !!last.passed;
    const heading = placement
      ? unitIdx > 0
        ? `You start at Stop ${unitIdx + 1}!`
        : 'Let’s start at the beginning'
      : passed
        ? `Stop ${unitIdx + 1} is open!`
        : 'Not quite yet';
    const body = placement
      ? unitIdx > 0
        ? `You already know the first ${unitIdx === 1 ? 'stop' : `${unitIdx} stops`}. They stay open if you want a refresher. Next up: ${unit.title}.`
        : 'You’ll fly through the first lessons, and they get you talking fast.'
      : passed
        ? `Nice! “${unit.title}” is unlocked.`
        : 'Finish the lessons before it, or try the check again later. Every mistake teaches you something.';
    return (
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
        {passed ? <Confetti /> : null}
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <PopIn>
            <Mascot mood={passed ? 'cheer' : 'think'} size={170} />
          </PopIn>
          <Txt variant="title" center>
            {heading}
          </Txt>
          <Txt muted center>
            {body}
          </Txt>
        </View>
        <View style={{ padding: 20, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          <Button title={passed ? 'Let’s go' : 'Back to my journey'} onPress={home} />
        </View>
      </SafeAreaView>
    );
  }

  const s = last.summary;
  if (!s) return null;
  const lessonRef = last.lessonId ? index.lessons[last.lessonId] : undefined;
  const learned = last.items.map((id) => index.items[id]).filter(Boolean).slice(0, 3);
  const heading = last.mode === 'practice' ? 'Practice complete!' : last.mode === 'tool' ? 'Nice work!' : title;
  const mission = lessonRef?.lesson.mission;
  const missionItem = mission ? index.items[mission.item] : undefined;
  const person = motivation?.person ?? 'someone you love';

  const onContinue = async () => {
    const today = dayKey();
    if (
      Platform.OS !== 'web' &&
      lessonsDone >= 3 &&
      s.accuracy >= 0.8 &&
      (!reviewAskedAt || daysBetween(reviewAskedAt, today) > 60)
    ) {
      markReviewAsked();
      try {
        if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
      } catch {
        // ignore
      }
    }
    if (s.streak.extended) navigation.replace('Streak', { celebrate: true });
    else home();
  };

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <Confetti />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 170, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <View style={{ alignItems: 'center', gap: 6, marginTop: 6 }}>
          <PopIn>
            <Mascot mood="cheer" size={140} />
          </PopIn>
          <Txt variant="title" center>
            {heading}
          </Txt>
          {lessonRef ? (
            <Txt muted center>
              {lessonRef.unit.place} · {lessonRef.lesson.title}
            </Txt>
          ) : null}
        </View>
        <FadeUp delay={150}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <StatPill emoji="⚡" label="XP" color={t.colors.accent} value={<CountUp to={s.xp.total} prefix="+" style={valueStyle} />} />
            <StatPill emoji="🎯" label="Accuracy" color={t.colors.success} value={<CountUp to={Math.round(s.accuracy * 100)} suffix="%" style={valueStyle} />} />
            <StatPill emoji="⏱️" label="Time" color={t.colors.secondary} value={<Text style={valueStyle}>{fmtTime(last.durationSec)}</Text>} />
          </View>
        </FadeUp>
        {s.xp.perfect || s.xp.combo ? (
          <Txt variant="small" muted center>
            {[s.xp.perfect ? `Perfect lesson +${s.xp.perfect}` : '', s.xp.combo ? `Combo bonus +${s.xp.combo}` : ''].filter(Boolean).join(' · ')}
          </Txt>
        ) : null}

        {lessonRef ? (
          <FadeUp delay={250}>
            <Card style={{ gap: 8 }}>
              <Txt variant="label" muted>
                I can now
              </Txt>
              <Txt variant="h2">{lessonRef.lesson.goal}</Txt>
              {learned.map((it) => (
                <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4 }}>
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
          </FadeUp>
        ) : null}

        {mission && missionItem ? (
          <FadeUp delay={320}>
            <Card style={{ gap: 8, borderColor: withAlpha(t.colors.accent, 0.7), backgroundColor: withAlpha(t.colors.accent, 0.1) }}>
              <Txt variant="label">💬 Today’s mission</Txt>
              <Txt variant="h3">{fillTemplate(mission.prompt, { person, title: motivation?.title ?? person })}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <TargetText text={missionItem.text} roman={missionItem.roman} size="md" center={false} />
                </View>
                <SpeakerButton text={sayOf(missionItem)} size="sm" />
              </View>
              <Txt variant="small" muted>
                Tomorrow I’ll ask how it went.
              </Txt>
            </Card>
          </FadeUp>
        ) : null}

        <FadeUp delay={380}>
          <Card style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt variant="bodyBold" style={{ flex: 1 }}>
                {s.goalReachedNow ? 'Daily goal reached! 🎉' : 'Daily goal'}
              </Txt>
              <Txt variant="small" muted>
                {daily.xp}/{daily.goal} XP
              </Txt>
            </View>
            <ProgressBar value={daily.progress} color={daily.done ? t.colors.success : t.colors.accent} height={12} />
          </Card>
        </FadeUp>

        {s.unitCompleted ? (
          <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }} color={withAlpha(s.unitCompleted.color, 0.12)} borderColor={s.unitCompleted.color}>
            <Text style={{ fontSize: 30 }}>🏅</Text>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyBold">Stop complete: {s.unitCompleted.title}</Txt>
              {s.shieldFromUnit ? (
                <Txt variant="small" muted>
                  You earned a streak shield 🛡️
                </Txt>
              ) : null}
            </View>
          </Card>
        ) : null}
        {s.achievementsNow.map((a) => (
          <Card key={a.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }} color={withAlpha(t.colors.accent, 0.12)} borderColor={shade(t.colors.accent, -0.1)}>
            <Text style={{ fontSize: 30 }}>{a.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Txt variant="label" muted>
                Achievement unlocked
              </Txt>
              <Txt variant="bodyBold">{a.title}</Txt>
            </View>
          </Card>
        ))}
        {s.questsCompletedNow.map((q) => (
          <Card key={q.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12 }} lip={2}>
            <Text style={{ fontSize: 22 }}>{q.emoji}</Text>
            <Txt variant="small" style={{ flex: 1 }}>
              Quest complete: {q.title}
            </Txt>
            <Text style={{ fontSize: 18 }}>✅</Text>
          </Card>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 26, gap: 4, backgroundColor: t.colors.background, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Button title="Continue" onPress={onContinue} testID="complete-continue" />
        <Button
          title={lessonRef ? 'Share what I learned' : 'Share my progress'}
          variant="ghost"
          icon="share-outline"
          small
          onPress={() => navigation.navigate('Share', { kind: lessonRef ? 'lesson' : 'streak', lessonId: last.lessonId })}
        />
      </View>
    </SafeAreaView>
  );
}
