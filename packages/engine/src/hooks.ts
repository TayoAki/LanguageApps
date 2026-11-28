import { useEffect, useMemo, useState } from 'react';

import { useApp } from './AppContext';
import { nextLesson } from './logic/course';
import { dayKey, hashString, msUntilMidnight } from './logic/dates';
import { viewStreak } from './logic/streak';
import { useProgress } from './state/store';
import type { Item, Motivation } from './types';

/** Today's day key; re-renders at midnight. */
export function useToday(): string {
  const [today, setToday] = useState(dayKey());
  useEffect(() => {
    const id = setTimeout(() => setToday(dayKey()), msUntilMidnight() + 1000);
    return () => clearTimeout(id);
  }, [today]);
  return today;
}

export function useStreakView() {
  const streak = useProgress((s) => s.streak);
  const today = useToday();
  return useMemo(() => ({ ...viewStreak(streak, today), shields: streak.shields, longest: streak.longest }), [streak, today]);
}

export function useDailyXp() {
  const today = useToday();
  const xp = useProgress((s) => s.xpByDay[today] ?? 0);
  const goal = useProgress((s) => s.dailyGoalXp);
  return { xp, goal, progress: Math.min(1, xp / Math.max(1, goal)), done: xp >= goal };
}

export function useNextLesson() {
  const { index } = useApp();
  const completed = useProgress((s) => s.completed);
  const placementUnit = useProgress((s) => s.placementUnit);
  return useMemo(() => nextLesson(index, { completed, placementUnit }), [index, completed, placementUnit]);
}

export function useMotivation(): Motivation | null {
  const { config } = useApp();
  const id = useProgress((s) => s.profile.motivation);
  return config.copy.motivations.find((m) => m.id === id) ?? null;
}

/** Learned items, most recent first. */
export function useLearnedItems(): Item[] {
  const { index } = useApp();
  const srs = useProgress((s) => s.srs);
  return useMemo(
    () =>
      Object.entries(srs)
        .sort((a, b) => b[1].last.localeCompare(a[1].last))
        .map(([id]) => index.items[id])
        .filter(Boolean) as Item[],
    [srs, index],
  );
}

/** One phrase a day: from what the learner knows, or from the first unit before they start. */
export function usePhraseOfTheDay(): Item | null {
  const { index } = useApp();
  const today = useToday();
  const srs = useProgress((s) => s.srs);
  return useMemo(() => {
    const learned = index.itemOrder.filter((i) => srs[i.id]);
    const pool = (learned.length >= 3 ? learned : index.itemOrder.slice(0, 12)).filter((i) => i.text.length <= 40);
    if (!pool.length) return null;
    return pool[hashString('potd:' + today) % pool.length];
  }, [index, today, srs]);
}

/** "your partner" → "my partner", for first-person sentences on share cards. */
export function firstPerson(person: string): string {
  return person.replace(/\byour\b/g, 'my').replace(/\bYour\b/g, 'My');
}

export function pickLine(lines: string[], fallback: string): string {
  if (!lines.length) return fallback;
  return lines[Math.floor(Math.random() * lines.length)];
}

export function fillTemplate(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
}
