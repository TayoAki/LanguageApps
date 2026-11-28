import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../AppContext';
import { addDays, dayKey, lastDays, parseDay, weekdayLetter, weekdayShort, weekOf } from '../logic/dates';
import { shade, withAlpha } from '../theme/theme';
import { Card, Txt } from './primitives';

export function StatTile({ emoji, value, label, color }: { emoji: string; value: string | number; label: string; color?: string }) {
  const t = useTheme();
  return (
    <Card style={{ flex: 1, alignItems: 'flex-start', gap: 4, padding: 14 }}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={{ fontFamily: t.fonts.heavy, fontSize: 24, color: color ?? t.colors.text }}>{value}</Text>
      <Txt variant="caption" muted>
        {label}
      </Txt>
    </Card>
  );
}

/** Mon–Sun dots: practiced, shield-protected, today, upcoming. */
export function WeekDots({ activeDays, shieldDays, today }: { activeDays: Set<string>; shieldDays: Set<string>; today: string }) {
  const t = useTheme();
  const days = weekOf(today);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map((d) => {
        const active = activeDays.has(d);
        const shield = shieldDays.has(d);
        const isToday = d === today;
        const future = d > today;
        const bg = active ? t.colors.streak : shield ? t.colors.secondary : 'transparent';
        return (
          <View key={d} style={{ alignItems: 'center', gap: 6 }}>
            <Txt variant="caption" color={isToday ? t.colors.text : t.colors.textMuted}>
              {weekdayLetter(d)}
            </Txt>
            <View
              accessibilityLabel={`${weekdayShort(d)}: ${active ? 'practiced' : shield ? 'protected by a shield' : future ? 'upcoming' : 'missed'}`}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: bg,
                borderWidth: active || shield ? 0 : 2,
                borderColor: isToday ? t.colors.streak : t.colors.border,
                borderStyle: future ? 'dashed' : 'solid',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {active ? <Ionicons name="checkmark" size={20} color="#FFFFFF" /> : shield ? <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Month grid with practiced days filled in. */
export function MonthCalendar({ activeDays, shieldDays, today }: { activeDays: Set<string>; shieldDays: Set<string>; today: string }) {
  const t = useTheme();
  const d = parseDay(today);
  const first = new Date(d.getFullYear(), d.getMonth(), 1, 12);
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday-first
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let i = 0; i < daysInMonth; i++) cells.push(addDays(dayKey(first), i));
  while (cells.length % 7) cells.push(null);
  const month = first.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  return (
    <View style={{ gap: 8 }}>
      <Txt variant="h3">{month}</Txt>
      <View style={{ flexDirection: 'row' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => (
          <Txt key={i} variant="caption" muted center style={{ flex: 1 }}>
            {l}
          </Txt>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {cells.slice(r * 7, r * 7 + 7).map((c, i) => {
            if (!c) return <View key={i} style={{ flex: 1, height: 36 }} />;
            const active = activeDays.has(c);
            const shield = shieldDays.has(c);
            const isToday = c === today;
            return (
              <View key={i} style={{ flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: active ? t.colors.streak : shield ? withAlpha(t.colors.secondary, 0.85) : 'transparent',
                    borderWidth: isToday && !active ? 2 : 0,
                    borderColor: t.colors.streak,
                  }}
                >
                  <Text style={{ fontFamily: t.fonts.bold, fontSize: 13, color: active || shield ? '#FFFFFF' : c > today ? t.colors.textMuted : t.colors.text }}>
                    {parseDay(c).getDate()}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** XP bars for the last 7 days. */
export function WeeklyBars({ xpByDay, today, goal }: { xpByDay: Record<string, number>; today: string; goal: number }) {
  const t = useTheme();
  const days = lastDays(today, 7);
  const max = Math.max(goal, ...days.map((d) => xpByDay[d] ?? 0), 1);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 8 }}>
        {days.map((d) => {
          const v = xpByDay[d] ?? 0;
          const h = Math.max(6, (v / max) * 100);
          const hit = v >= goal;
          return (
            <View key={d} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
              {v > 0 ? <Text style={{ fontFamily: t.fonts.bold, fontSize: 11, color: t.colors.textMuted }}>{v}</Text> : null}
              <View
                style={{
                  width: '100%',
                  height: h,
                  borderRadius: 8,
                  backgroundColor: v === 0 ? t.colors.surfaceAlt : hit ? t.colors.accent : withAlpha(t.colors.accent, 0.55),
                  borderBottomWidth: v === 0 ? 0 : 3,
                  borderBottomColor: shade(t.colors.accent, -0.25),
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {days.map((d) => (
          <Txt key={d} variant="caption" muted center style={{ flex: 1 }}>
            {d === today ? 'Today' : weekdayShort(d)}
          </Txt>
        ))}
      </View>
    </View>
  );
}
