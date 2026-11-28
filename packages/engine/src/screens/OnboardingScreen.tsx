import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { FadeUp, PopIn, ProgressBar } from '../components/feedback';
import { MascotBubble, OptionCard } from '../components/learning';
import { Button, Card, Chip, IconButton, Txt } from '../components/primitives';
import { fillTemplate } from '../hooks';
import { DAILY_GOALS } from '../logic/progress';
import { formatTime, requestNotificationPermission } from '../notifications/reminders';
import { type Level, useProgress } from '../state/store';
import { shade, withAlpha } from '../theme/theme';

type StepId = 'welcome' | 'who' | 'level' | 'start' | 'goal' | 'reminder' | 'plan';
type Slot = 'morning' | 'lunch' | 'evening';

const SLOTS: Record<Slot, { emoji: string; label: string; hour: number; minute: number }> = {
  morning: { emoji: '🌅', label: 'Morning', hour: 8, minute: 0 },
  lunch: { emoji: '🥪', label: 'Lunch', hour: 12, minute: 30 },
  evening: { emoji: '🌙', label: 'Evening', hour: 19, minute: 0 },
};

/** Big rotating greetings on the welcome screen. */
function Greetings({ words, color }: { words: string[]; color: string }) {
  const { theme: t, config } = useApp();
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (words.length < 2) return;
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
        setI((x) => (x + 1) % words.length);
        Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      });
    }, 1700);
    return () => clearInterval(id);
  }, [words, fade]);
  if (!words.length) return null;
  return (
    <Animated.View style={{ opacity: fade, minHeight: 64, justifyContent: 'center' }}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ fontFamily: t.fonts.heavy, fontSize: 46, lineHeight: config.course.rtl ? 72 : 58, color, textAlign: 'center', writingDirection: config.course.rtl ? 'rtl' : 'ltr' }}
      >
        {words[i]}
      </Text>
    </Animated.View>
  );
}

export function OnboardingScreen() {
  const { config, theme: t, index } = useApp();
  const finishOnboarding = useProgress((s) => s.finishOnboarding);
  const Mascot = config.Mascot;
  const course = config.course;
  const sign = !course.speechLocale;

  const [step, setStep] = useState<StepId>('welcome');
  const [motivation, setMotivation] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [start, setStart] = useState<'first-lesson' | 'placement'>('first-lesson');
  const [goal, setGoal] = useState<number>(DAILY_GOALS[0].xp);
  const [slot, setSlot] = useState<Slot>('evening');
  const [time, setTime] = useState({ hour: 19, minute: 0 });
  const [reminderOn, setReminderOn] = useState(false);

  const order: StepId[] = useMemo(
    () => (level && level !== 'new' ? ['welcome', 'who', 'level', 'start', 'goal', 'reminder', 'plan'] : ['welcome', 'who', 'level', 'goal', 'reminder', 'plan']),
    [level],
  );
  const pos = order.indexOf(step);
  const go = (dir: 1 | -1) => setStep(order[Math.max(0, Math.min(order.length - 1, pos + dir))]);

  const first = index.lessonOrder[0];
  const motivationObj = config.copy.motivations.find((m) => m.id === motivation);
  const previewBody = fillTemplate(config.copy.reminders[0] ?? 'Time for a 3-minute lesson!', { streak: 1, name: '' }).replace(/\s+/g, ' ').trim();

  const levels: { id: Level; emoji: string; title: string; sub: string }[] = [
    { id: 'new', emoji: '🌱', title: 'I’m brand new', sub: `Start with the basics of ${course.language}` },
    { id: 'heritage', emoji: '👂', title: sign ? 'I understand some, but can’t really sign' : 'I understand some, but can’t really speak', sub: 'Common for family learners: we’ll get you talking' },
    { id: 'some', emoji: '🌿', title: 'I know some words and phrases', sub: 'You can skip what you know' },
    { id: 'conversational', emoji: '🌳', title: 'I can have a simple conversation', sub: 'Jump ahead with a quick check' },
  ];

  const finish = () => {
    finishOnboarding({
      motivation,
      level: level ?? 'new',
      dailyGoalXp: goal,
      reminder: { enabled: reminderOn, hour: time.hour, minute: time.minute },
      start: level && level !== 'new' ? start : 'first-lesson',
    });
  };

  const adjustTime = (delta: number) => {
    const total = Math.max(7 * 60, Math.min(21 * 60, time.hour * 60 + time.minute + delta));
    setTime({ hour: Math.floor(total / 60), minute: total % 60 });
  };

  // ---------------------------------------------------------------------------
  // Welcome
  // ---------------------------------------------------------------------------
  if (step === 'welcome') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.primary, overflow: 'hidden' }}>
        <View pointerEvents="none" style={{ position: 'absolute', width: 420, height: 420, borderRadius: 210, backgroundColor: withAlpha('#FFFFFF', 0.08), top: -160, right: -140 }} />
        <View pointerEvents="none" style={{ position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: withAlpha('#FFFFFF', 0.06), bottom: 120, left: -150 }} />
        <View pointerEvents="none" style={{ position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: withAlpha(t.colors.accent, 0.25), top: 210, right: -40 }} />
        <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: 24, justifyContent: 'space-between' }}>
          <View style={{ alignItems: 'center', gap: 6, marginTop: 24 }}>
            <Greetings words={config.copy.greetings} color={t.colors.onPrimary} />
          </View>
          <View style={{ alignItems: 'center', gap: 14 }}>
            <PopIn>
              <Mascot mood="wave" size={200} />
            </PopIn>
            <FadeUp delay={150}>
              <Text style={{ fontFamily: t.fonts.heavy, fontSize: 44, color: t.colors.onPrimary, textAlign: 'center' }}>{config.appName}</Text>
              <Text style={{ fontFamily: t.fonts.bold, fontSize: 18, color: withAlpha(t.colors.onPrimary, 0.92), textAlign: 'center', marginTop: 4 }}>{config.tagline}</Text>
            </FadeUp>
            {course.variantLabel ? (
              <FadeUp delay={250}>
                <Chip label={course.variantLabel} color={t.colors.onPrimary} bg={withAlpha('#000000', 0.14)} />
              </FadeUp>
            ) : null}
          </View>
          <View style={{ gap: 12 }}>
            <Button title="Let’s go" variant="white" onPress={() => go(1)} testID="onboarding-start" />
            <Text style={{ fontFamily: t.fonts.bold, fontSize: 13, color: withAlpha(t.colors.onPrimary, 0.85), textAlign: 'center' }}>
              Free · No ads · No account · No energy limits
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ---------------------------------------------------------------------------
  // Question steps
  // ---------------------------------------------------------------------------
  let bubble = '';
  let body: React.ReactNode = null;
  let cta: { title: string; disabled?: boolean; onPress: () => void } = { title: 'Continue', onPress: () => go(1) };
  let secondary: { title: string; onPress: () => void } | null = null;

  if (step === 'who') {
    bubble = `Who are you learning ${course.language} for?`;
    body = (
      <View style={{ gap: 10 }}>
        {config.copy.motivations.map((m) => (
          <OptionCard key={m.id} testID={`who-${m.id}`} state={motivation === m.id ? 'selected' : 'idle'} onPress={() => setMotivation(m.id)} accessibilityLabel={m.label}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={{ fontSize: 26 }}>{m.emoji}</Text>
              <Txt variant="bodyBold" style={{ flex: 1 }}>
                {m.label}
              </Txt>
            </View>
          </OptionCard>
        ))}
      </View>
    );
    cta = { title: 'Continue', disabled: !motivation, onPress: () => go(1) };
  } else if (step === 'level') {
    bubble = `How much ${course.language} do you know?`;
    body = (
      <View style={{ gap: 10 }}>
        {levels.map((l) => (
          <OptionCard
            key={l.id}
            testID={`level-${l.id}`}
            state={level === l.id ? 'selected' : 'idle'}
            onPress={() => {
              setLevel(l.id);
              setStart(l.id === 'new' ? 'first-lesson' : 'placement');
            }}
            accessibilityLabel={l.title}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={{ fontSize: 28 }}>{l.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Txt variant="bodyBold">{l.title}</Txt>
                <Txt variant="small" muted>
                  {l.sub}
                </Txt>
              </View>
            </View>
          </OptionCard>
        ))}
      </View>
    );
    cta = { title: 'Continue', disabled: !level, onPress: () => go(1) };
  } else if (step === 'start') {
    bubble = 'Where do you want to start?';
    body = (
      <View style={{ gap: 10 }}>
        {[
          { id: 'placement' as const, emoji: '🧭', title: 'Find my level', sub: 'A 2-minute check that skips what you already know', tag: 'Recommended' },
          { id: 'first-lesson' as const, emoji: '🚀', title: 'Start from the beginning', sub: `First stop: ${first?.unit.place ?? 'lesson 1'}` },
        ].map((o) => (
          <OptionCard key={o.id} testID={`start-${o.id}`} state={start === o.id ? 'selected' : 'idle'} onPress={() => setStart(o.id)} accessibilityLabel={o.title}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={{ fontSize: 28 }}>{o.emoji}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Txt variant="bodyBold">{o.title}</Txt>
                  {o.tag ? <Chip label={o.tag} color={shade(t.colors.success, -0.3)} bg={t.colors.successBg} style={{ height: 24 }} /> : null}
                </View>
                <Txt variant="small" muted>
                  {o.sub}
                </Txt>
              </View>
            </View>
          </OptionCard>
        ))}
      </View>
    );
  } else if (step === 'goal') {
    bubble = 'Pick a daily goal. Small and steady wins.';
    body = (
      <View style={{ gap: 10 }}>
        {DAILY_GOALS.map((g) => (
          <OptionCard key={g.xp} testID={`goal-${g.xp}`} state={goal === g.xp ? 'selected' : 'idle'} onPress={() => setGoal(g.xp)} accessibilityLabel={`${g.minutes} minutes a day, ${g.label}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt variant="bodyBold" style={{ flex: 1 }}>
                {g.minutes} min / day
              </Txt>
              <Txt variant="small" muted>
                {g.label}
              </Txt>
            </View>
          </OptionCard>
        ))}
      </View>
    );
    cta = { title: 'I’m in', onPress: () => go(1) };
  } else if (step === 'reminder') {
    bubble = 'When should I give you a little nudge?';
    body = (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {(Object.keys(SLOTS) as Slot[]).map((k) => {
            const s = SLOTS[k];
            const sel = slot === k;
            return (
              <OptionCard
                key={k}
                state={sel ? 'selected' : 'idle'}
                onPress={() => {
                  setSlot(k);
                  setTime({ hour: s.hour, minute: s.minute });
                }}
                style={{ flex: 1, paddingHorizontal: 8 }}
                accessibilityLabel={s.label}
              >
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 28 }}>{s.emoji}</Text>
                  <Txt variant="bodyBold" center>
                    {s.label}
                  </Txt>
                </View>
              </OptionCard>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <IconButton name="remove-circle-outline" label="Earlier" onPress={() => adjustTime(-15)} color={t.colors.primary} />
          <View style={{ backgroundColor: t.colors.surface, borderRadius: 14, borderWidth: 2, borderColor: t.colors.border, paddingVertical: 8, paddingHorizontal: 18 }}>
            <Txt variant="h2">{formatTime(time.hour, time.minute)}</Txt>
          </View>
          <IconButton name="add-circle-outline" label="Later" onPress={() => adjustTime(15)} color={t.colors.primary} />
        </View>
        <Txt variant="caption" muted center>
          One reminder a day, never late at night. Skipped on days you’ve already practiced.
        </Txt>
        <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12 }} lip={2}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: t.colors.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <Mascot mood="happy" size={34} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt variant="caption">{config.appName.toUpperCase()}</Txt>
              <Txt variant="caption" muted>
                {formatTime(time.hour, time.minute)}
              </Txt>
            </View>
            <Txt variant="small" numberOfLines={2}>
              {previewBody}
            </Txt>
          </View>
        </Card>
      </View>
    );
    cta = {
      title: Platform.OS === 'web' ? 'Continue' : 'Turn on reminders',
      onPress: async () => {
        if (Platform.OS !== 'web') {
          const granted = await requestNotificationPermission();
          setReminderOn(granted);
        }
        go(1);
      },
    };
    secondary = Platform.OS === 'web' ? null : { title: 'Not now', onPress: () => { setReminderOn(false); go(1); } };
  } else if (step === 'plan') {
    bubble = motivationObj ? `Here’s your plan for talking with ${motivationObj.person}!` : 'Here’s your plan!';
    const g = DAILY_GOALS.find((x) => x.xp === goal) ?? DAILY_GOALS[0];
    const rows = [
      { e: '🎯', t: `${g.minutes} minutes a day`, s: `${g.label} goal: you can change it any time` },
      { e: '🔔', t: reminderOn ? `Reminder at ${formatTime(time.hour, time.minute)}` : 'No reminders for now', s: reminderOn ? 'One friendly nudge, never at night' : 'Turn them on in Settings whenever you like' },
      level && level !== 'new' && start === 'placement'
        ? { e: '🧭', t: 'A quick level check first', s: 'About 2 minutes. Skips what you already know.' }
        : { e: '🗺️', t: `First stop: ${first?.unit.place ?? ''}`, s: first ? `${first.lesson.title}: about 3 minutes` : '' },
      { e: '💬', t: 'A real-life mission after each lesson', s: motivationObj ? `Use it with ${motivationObj.person} the same day` : 'Use what you learn the same day' },
      { e: '🛡️', t: 'No hearts. No energy. No paywall.', s: 'Mistakes are how you learn.' },
    ];
    body = (
      <View style={{ gap: 10 }}>
        {rows.map((r, i) => (
          <FadeUp key={i} delay={i * 90}>
            <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14 }} lip={2}>
              <Text style={{ fontSize: 26 }}>{r.e}</Text>
              <View style={{ flex: 1 }}>
                <Txt variant="bodyBold">{r.t}</Txt>
                {r.s ? (
                  <Txt variant="small" muted>
                    {r.s}
                  </Txt>
                ) : null}
              </View>
            </Card>
          </FadeUp>
        ))}
      </View>
    );
    cta = { title: level && level !== 'new' && start === 'placement' ? 'Start the level check' : 'Start my first lesson', onPress: finish };
  }

  const questionSteps = order.length - 1;
  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 4, gap: 6 }}>
          <IconButton name="chevron-back" label="Back" onPress={() => go(-1)} />
          <View style={{ flex: 1, paddingRight: 16 }}>
            <ProgressBar value={pos / questionSteps} height={12} />
          </View>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 140 }}>
          <MascotBubble key={step} text={bubble} mood={step === 'plan' ? 'cheer' : step === 'reminder' ? 'wave' : 'happy'} size={88} />
          {body}
        </ScrollView>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 12, gap: 4, backgroundColor: t.colors.background }}>
          <Button title={cta.title} disabled={cta.disabled} onPress={cta.onPress} testID="onboarding-continue" />
          {secondary ? <Button title={secondary.title} variant="ghost" small onPress={secondary.onPress} /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
