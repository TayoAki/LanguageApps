import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useApp } from '../AppContext';
import { haptic, sfx } from '../audio/audio';
import { Confetti, PopIn, ProgressBar } from '../components/feedback';
import { Button, Card, Screen, Txt } from '../components/primitives';
import { msUntilMidnight } from '../logic/dates';
import { achievementDefs, achievementValue, questValue } from '../logic/progress';
import { useProgress, useTodayQuests } from '../state/store';
import { withAlpha } from '../theme/theme';

function useCountdown() {
  const [ms, setMs] = useState(msUntilMidnight());
  useEffect(() => {
    const id = setInterval(() => setMs(msUntilMidnight()), 30_000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

export function QuestsScreen() {
  const { config, theme: t } = useApp();
  const { quests, metrics, allDone, chestClaimed } = useTodayQuests();
  const claimChest = useProgress((s) => s.claimChest);
  const stats = useProgress((s) => s.stats);
  const unlocked = useProgress((s) => s.achievements);
  const countdown = useCountdown();
  const [burst, setBurst] = useState(0);
  const [bonus, setBonus] = useState(0);
  const defs = achievementDefs(config.course.units.length);
  const Mascot = config.Mascot;

  const open = () => {
    const xp = claimChest();
    if (xp > 0) {
      setBonus(xp);
      setBurst((b) => b + 1);
      sfx('streak');
      haptic('success');
    }
  };

  return (
    <Screen>
      {burst ? <Confetti key={burst} /> : null}
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          <Txt variant="title" style={{ flex: 1 }}>
            Daily quests
          </Txt>
          <Txt variant="small" muted>
            ⏳ New in {countdown}
          </Txt>
        </View>

        <Card style={{ gap: 14 }}>
          {quests.map((q) => {
            const v = questValue(q, metrics);
            const done = v >= q.target;
            return (
              <View key={q.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    backgroundColor: done ? t.colors.successBg : withAlpha(t.colors.accent, 0.15),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{done ? '✅' : q.emoji}</Text>
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Txt variant="bodyBold" style={{ textDecorationLine: done ? 'line-through' : 'none', color: done ? t.colors.textMuted : t.colors.text }}>
                    {q.title}
                  </Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <ProgressBar value={v / q.target} color={done ? t.colors.success : t.colors.accent} height={12} />
                    </View>
                    <Txt variant="caption" muted>
                      {v}/{q.target}
                    </Txt>
                  </View>
                </View>
              </View>
            );
          })}
        </Card>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }} color={allDone && !chestClaimed ? withAlpha(t.colors.accent, 0.15) : undefined}>
          <PopIn key={chestClaimed ? 'open' : 'closed'}>
            <Text style={{ fontSize: 44 }}>{chestClaimed ? '🎉' : '🎁'}</Text>
          </PopIn>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="h3">{chestClaimed ? `Chest opened${bonus ? `: +${bonus} XP` : ''}` : allDone ? 'Your chest is ready!' : 'Daily chest'}</Txt>
            <Txt variant="small" muted>
              {chestClaimed ? 'New quests tomorrow. See you then!' : allDone ? 'Tap to open it.' : 'Finish all 3 quests to open it.'}
            </Txt>
          </View>
          {allDone && !chestClaimed ? <Button title="Open" small onPress={open} testID="open-chest" /> : null}
        </Card>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
          <Txt variant="h1" style={{ flex: 1 }}>
            Achievements
          </Txt>
          <Txt variant="small" muted>
            {Object.keys(unlocked).length}/{defs.length}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {defs.map((d) => {
            const v = achievementValue(d, stats);
            const got = !!unlocked[d.id] || v >= d.target;
            return (
              <Card key={d.id} style={{ width: '48.4%', padding: 12, gap: 6, opacity: got ? 1 : 0.85 }} lip={got ? 4 : 2}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: got ? withAlpha(t.colors.accent, 0.22) : t.colors.surfaceAlt,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 24, opacity: got ? 1 : 0.35 }}>{d.emoji}</Text>
                </View>
                <Txt variant="bodyBold">{d.title}</Txt>
                <Txt variant="caption" muted>
                  {d.description}
                </Txt>
                {!got && d.target > 1 ? <ProgressBar value={v / d.target} height={8} color={t.colors.accent} /> : null}
                {!got && d.target > 1 ? (
                  <Txt variant="caption" muted>
                    {v}/{d.target}
                  </Txt>
                ) : null}
              </Card>
            );
          })}
        </View>
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          <Mascot mood="happy" size={70} />
        </View>
      </ScrollView>
    </Screen>
  );
}
