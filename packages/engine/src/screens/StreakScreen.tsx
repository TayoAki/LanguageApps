import React, { useEffect, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../AppContext';
import { haptic, sfx } from '../audio/audio';
import { Header } from '../components/Header';
import { Confetti, CountUp, FadeUp, PopIn, ProgressBar } from '../components/feedback';
import { Button, Card, Txt } from '../components/primitives';
import { MonthCalendar, WeekDots } from '../components/stats';
import { useMotivation, useStreakView, useToday } from '../hooks';
import { weekOf } from '../logic/dates';
import { MAX_SHIELDS, nextMilestone, previousMilestone } from '../logic/streak';
import type { RootScreenProps } from '../navigation/types';
import { useSession } from '../state/session';
import { useProgress } from '../state/store';
import { withAlpha } from '../theme/theme';

export function StreakScreen({ route, navigation }: RootScreenProps<'Streak'>) {
  const { config, theme: t } = useApp();
  const celebrate = !!route.params?.celebrate;
  const last = useSession((s) => s.last);
  const streakState = useProgress((s) => s.streak);
  const xpByDay = useProgress((s) => s.xpByDay);
  const today = useToday();
  const view = useStreakView();
  const motivation = useMotivation();
  const update = celebrate ? last?.summary?.streak : undefined;
  const shieldFromUnit = celebrate ? !!last?.summary?.shieldFromUnit : false;
  const n = view.current;
  const Mascot = config.Mascot;

  const active = useMemo(() => new Set(Object.keys(xpByDay).filter((k) => (xpByDay[k] ?? 0) > 0)), [xpByDay]);
  const shieldDays = useMemo(() => new Set(streakState.shieldDays), [streakState.shieldDays]);
  const weekCount = weekOf(today).filter((d) => active.has(d) || shieldDays.has(d)).length;
  const nextM = nextMilestone(n);
  const prevM = previousMilestone(n);

  useEffect(() => {
    if (celebrate) {
      sfx('streak');
      haptic('success');
    }
  }, [celebrate]);

  let subtitle: string;
  if (celebrate && update?.started && update.lost > 0) subtitle = `Fresh start! Your last streak was ${update.lost} days, and day 1 of the next one starts now.`;
  else if (celebrate && n === 1) subtitle = 'Day 1 done! Come back tomorrow for day 2.';
  else if (celebrate) subtitle = `${n} days in a row${motivation ? ` learning ${motivation.shareLine}` : ''}. See you tomorrow!`;
  else if (view.doneToday) subtitle = 'You practiced today. Nice work!';
  else if (view.broken) subtitle = 'One lesson today starts a new streak.';
  else if (n > 0) subtitle = 'Do a lesson today to keep it going.';
  else subtitle = 'Do one lesson to start your streak.';

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: t.colors.background }}>
      {celebrate && update?.milestone ? <Confetti count={48} /> : null}
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        {!celebrate ? <Header title="Your streak" close /> : null}
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 150 }}>
          <View style={{ alignItems: 'center', gap: 2, marginTop: celebrate ? 24 : 0 }}>
            <PopIn>
              <Text style={{ fontSize: celebrate ? 92 : 72 }}>🔥</Text>
            </PopIn>
            <CountUp
              from={celebrate ? Math.max(0, n - 1) : n}
              to={n}
              duration={celebrate ? 1100 : 1}
              style={{ fontFamily: t.fonts.heavy, fontSize: celebrate ? 76 : 60, lineHeight: celebrate ? 86 : 68, color: t.colors.streak }}
            />
            <Txt variant="h1">day streak</Txt>
            <Txt muted center style={{ marginTop: 4 }}>
              {subtitle}
            </Txt>
          </View>

          {update?.milestone ? (
            <FadeUp>
              <Card color={withAlpha(t.colors.streak, 0.12)} borderColor={t.colors.streak} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Mascot mood="cheer" size={70} />
                <View style={{ flex: 1 }}>
                  <Txt variant="h2">{update.milestone}-day milestone! 🎉</Txt>
                  <Txt variant="small" muted>
                    Worth sharing with the people cheering you on.
                  </Txt>
                </View>
              </Card>
            </FadeUp>
          ) : null}
          {update?.shieldsUsed ? (
            <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Text style={{ fontSize: 30 }}>🛡️</Text>
              <View style={{ flex: 1 }}>
                <Txt variant="bodyBold">Your shield saved your streak</Txt>
                <Txt variant="small" muted>
                  It covered {update.shieldsUsed} missed {update.shieldsUsed === 1 ? 'day' : 'days'}. Life happens!
                </Txt>
              </View>
            </Card>
          ) : null}
          {update?.shieldEarned || shieldFromUnit ? (
            <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }} color={withAlpha(t.colors.secondary, 0.1)} borderColor={t.colors.secondary}>
              <Text style={{ fontSize: 30 }}>🛡️</Text>
              <View style={{ flex: 1 }}>
                <Txt variant="bodyBold">You earned a streak shield!</Txt>
                <Txt variant="small" muted>
                  If you miss a day, it protects your streak automatically.
                </Txt>
              </View>
            </Card>
          ) : null}

          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt variant="bodyBold" style={{ flex: 1 }}>
                This week
              </Txt>
              <Txt variant="small" muted>
                {weekCount} of 7 days
              </Txt>
            </View>
            <WeekDots activeDays={active} shieldDays={shieldDays} today={today} />
          </Card>

          <Card style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt variant="bodyBold" style={{ flex: 1 }}>
                Next milestone: {nextM} days
              </Txt>
              <Txt variant="small" muted>
                {nextM - n} to go
              </Txt>
            </View>
            <ProgressBar value={(n - prevM) / Math.max(1, nextM - prevM)} color={t.colors.streak} height={12} />
          </Card>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Card style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 22 }}>🛡️</Text>
              <Txt variant="h2">
                {streakState.shields}/{MAX_SHIELDS}
              </Txt>
              <Txt variant="caption" muted>
                Shields. Earn one every 7 days or each finished stop.
              </Txt>
            </Card>
            <Card style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 22 }}>🏆</Text>
              <Txt variant="h2">{streakState.longest}</Txt>
              <Txt variant="caption" muted>
                Longest streak (days)
              </Txt>
            </Card>
          </View>

          {!celebrate ? (
            <Card>
              <MonthCalendar activeDays={active} shieldDays={shieldDays} today={today} />
            </Card>
          ) : null}
        </ScrollView>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 22, gap: 4, backgroundColor: t.colors.background }}>
          {celebrate ? <Button title="Continue" onPress={() => navigation.navigate('Tabs')} testID="streak-continue" /> : null}
          {n > 0 ? (
            <Button
              title="Share my streak"
              variant={celebrate ? 'ghost' : 'primary'}
              small={celebrate}
              icon="share-outline"
              onPress={() => navigation.navigate('Share', { kind: 'streak' })}
            />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
