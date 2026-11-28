/** XP, daily goals, spaced review, quests and achievements. Pure functions. */
import { addDays, daysBetween, hashString } from './dates';
import { mulberry32, shuffle } from './random';

// ---------------------------------------------------------------------------
// XP and daily goals
// ---------------------------------------------------------------------------

export type SessionMode = 'lesson' | 'practice' | 'placement' | 'jump' | 'tool';

export interface XpBreakdown {
  base: number;
  perfect: number;
  combo: number;
  total: number;
}

export function sessionXp(mode: SessionMode, mistakes: number, bestCombo: number, graded: number): XpBreakdown {
  const base = mode === 'lesson' ? 10 : mode === 'practice' ? 8 : mode === 'jump' ? 5 : 0;
  const perfect = (mode === 'lesson' || mode === 'practice') && mistakes === 0 && graded > 0 ? 5 : 0;
  const combo = mode === 'lesson' || mode === 'practice' ? Math.min(5, Math.floor(bestCombo / 5)) : 0;
  return { base, perfect, combo, total: base + perfect + combo };
}

export interface DailyGoal {
  xp: number;
  minutes: number;
  label: string;
}

export const DAILY_GOALS: DailyGoal[] = [
  { xp: 10, minutes: 3, label: 'Casual' },
  { xp: 20, minutes: 6, label: 'Regular' },
  { xp: 30, minutes: 10, label: 'Serious' },
  { xp: 50, minutes: 15, label: 'Intense' },
];

// ---------------------------------------------------------------------------
// Spaced review (Leitner boxes)
// ---------------------------------------------------------------------------

export interface SrsEntry {
  box: number;
  due: string;
  seen: number;
  wrong: number;
  last: string;
}

const INTERVALS = [0, 1, 3, 7, 14, 30];

export function srsUpdate(e: SrsEntry | undefined, correct: boolean, today: string): SrsEntry {
  if (!e) {
    return correct
      ? { box: 1, due: addDays(today, 1), seen: 1, wrong: 0, last: today }
      : { box: 0, due: today, seen: 1, wrong: 1, last: today };
  }
  if (correct) {
    // Only promote once per day so a long session doesn't skip boxes.
    const box = e.last === today && e.box > 0 ? e.box : Math.min(INTERVALS.length - 1, e.box + 1);
    return { box, due: addDays(today, INTERVALS[box]), seen: e.seen + 1, wrong: e.wrong, last: today };
  }
  return { box: 0, due: today, seen: e.seen + 1, wrong: e.wrong + 1, last: today };
}

export function dueItems(srs: Record<string, SrsEntry>, today: string, limit: number): string[] {
  return Object.entries(srs)
    .filter(([, e]) => daysBetween(e.due, today) >= 0)
    .sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong || a[1].due.localeCompare(b[1].due))
    .slice(0, limit)
    .map(([id]) => id);
}

/** Items to practice: due first, then the weakest, then the oldest. */
export function practiceItems(srs: Record<string, SrsEntry>, today: string, limit: number): string[] {
  const due = dueItems(srs, today, limit);
  if (due.length >= limit) return due;
  const rest = Object.entries(srs)
    .filter(([id]) => !due.includes(id))
    .sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box || a[1].last.localeCompare(b[1].last))
    .map(([id]) => id);
  return [...due, ...rest].slice(0, limit);
}

// ---------------------------------------------------------------------------
// Daily quests
// ---------------------------------------------------------------------------

export type QuestMetric = 'xp' | 'lessons' | 'combo' | 'perfect' | 'practice' | 'listen' | 'share' | 'newWords';

export interface DayMetrics {
  xp: number;
  lessons: number;
  combo: number;
  perfect: number;
  practice: number;
  listen: number;
  share: number;
  newWords: number;
}

export const emptyMetrics: DayMetrics = { xp: 0, lessons: 0, combo: 0, perfect: 0, practice: 0, listen: 0, share: 0, newWords: 0 };

export interface QuestDef {
  id: string;
  metric: QuestMetric;
  target: number;
  title: string;
  emoji: string;
}

export function questsForDay(day: string, opts: { audio: boolean; dailyGoalXp: number }): QuestDef[] {
  const rng = mulberry32(hashString('quests:' + day));
  const xpTarget = Math.max(20, opts.dailyGoalXp + 10);
  const xp: QuestDef = { id: 'xp', metric: 'xp', target: xpTarget, title: `Earn ${xpTarget} XP`, emoji: '⚡' };
  const combo = rng() < 0.5 ? 5 : 8;
  const pool: QuestDef[] = [
    { id: 'lessons', metric: 'lessons', target: 2, title: 'Finish 2 lessons', emoji: '📘' },
    { id: 'combo', metric: 'combo', target: combo, title: `Get ${combo} right in a row`, emoji: '🔥' },
    { id: 'perfect', metric: 'perfect', target: 1, title: 'Finish a lesson with no mistakes', emoji: '🎯' },
    { id: 'practice', metric: 'practice', target: 1, title: 'Do a practice session', emoji: '🔁' },
    { id: 'newWords', metric: 'newWords', target: 6, title: 'Learn 6 new words', emoji: '🌱' },
  ];
  if (opts.audio) pool.push({ id: 'listen', metric: 'listen', target: 10, title: 'Play 10 audio clips', emoji: '🎧' });
  const picks = shuffle(pool, rng).slice(0, 2);
  // Every third day, swap in a share quest: sharing is how friends find the app.
  if (hashString('share:' + day) % 3 === 0) {
    picks[1] = { id: 'share', metric: 'share', target: 1, title: 'Share a phrase or your streak', emoji: '💌' };
  }
  return [xp, ...picks];
}

export function questValue(q: QuestDef, m: DayMetrics): number {
  return Math.min(q.target, m[q.metric] ?? 0);
}

export function questsDone(qs: QuestDef[], m: DayMetrics): boolean {
  return qs.every((q) => questValue(q, m) >= q.target);
}

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

export interface Stats {
  lessons: number;
  perfectLessons: number;
  words: number;
  shares: number;
  bestCombo: number;
  mistakesFixed: number;
  unitsCompleted: number;
  practiceSessions: number;
  nightOwl: number;
  earlyBird: number;
  minutes: number;
  longestStreak: number;
  /** Real-world conversations logged from missions. */
  wins: number;
}

export const emptyStats: Stats = {
  lessons: 0,
  perfectLessons: 0,
  words: 0,
  shares: 0,
  bestCombo: 0,
  mistakesFixed: 0,
  unitsCompleted: 0,
  practiceSessions: 0,
  nightOwl: 0,
  earlyBird: 0,
  minutes: 0,
  longestStreak: 0,
  wins: 0,
};

export interface AchievementDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  metric: keyof Stats;
  target: number;
}

export function achievementDefs(totalUnits: number): AchievementDef[] {
  return [
    { id: 'first-lesson', emoji: '🌱', title: 'First steps', description: 'Finish your first lesson', metric: 'lessons', target: 1 },
    { id: 'first-win', emoji: '💬', title: 'For real', description: 'Use a phrase with your person and log it', metric: 'wins', target: 1 },
    { id: 'wins-10', emoji: '🫶', title: 'Real talker', description: 'Log 10 real conversations', metric: 'wins', target: 10 },
    { id: 'streak-3', emoji: '🔥', title: 'Warming up', description: 'Reach a 3-day streak', metric: 'longestStreak', target: 3 },
    { id: 'streak-7', emoji: '📅', title: 'One whole week', description: 'Reach a 7-day streak', metric: 'longestStreak', target: 7 },
    { id: 'streak-30', emoji: '🏔️', title: 'Habit unlocked', description: 'Reach a 30-day streak', metric: 'longestStreak', target: 30 },
    { id: 'streak-100', emoji: '💯', title: 'Triple digits', description: 'Reach a 100-day streak', metric: 'longestStreak', target: 100 },
    { id: 'words-50', emoji: '🧺', title: 'Word collector', description: 'Learn 50 words and phrases', metric: 'words', target: 50 },
    { id: 'words-150', emoji: '📚', title: 'Big vocabulary', description: 'Learn 150 words and phrases', metric: 'words', target: 150 },
    { id: 'perfect-5', emoji: '🎯', title: 'Sharpshooter', description: 'Finish 5 lessons with no mistakes', metric: 'perfectLessons', target: 5 },
    { id: 'combo-15', emoji: '⚡', title: 'On fire', description: 'Get 15 answers right in a row', metric: 'bestCombo', target: 15 },
    { id: 'unit-1', emoji: '🗺️', title: 'First stop', description: 'Finish a whole unit', metric: 'unitsCompleted', target: 1 },
    { id: 'course', emoji: '🏆', title: 'Journey complete', description: 'Finish every unit', metric: 'unitsCompleted', target: Math.max(1, totalUnits) },
    { id: 'fixer', emoji: '🔧', title: 'Mistake fixer', description: 'Fix 25 mistakes', metric: 'mistakesFixed', target: 25 },
    { id: 'practice-10', emoji: '🔁', title: 'Practice pays', description: 'Do 10 practice sessions', metric: 'practiceSessions', target: 10 },
    { id: 'share-3', emoji: '💌', title: 'Spread the word', description: 'Share 3 times with friends', metric: 'shares', target: 3 },
    { id: 'night-owl', emoji: '🦉', title: 'Night owl', description: 'Finish a lesson after 10 pm', metric: 'nightOwl', target: 1 },
    { id: 'early-bird', emoji: '🐦', title: 'Early bird', description: 'Finish a lesson before 8 am', metric: 'earlyBird', target: 1 },
  ];
}

export function achievementValue(def: AchievementDef, stats: Stats): number {
  return Math.min(def.target, stats[def.metric] ?? 0);
}

/** Ids of achievements newly reached when stats go from `before` to `after`. */
export function newlyUnlocked(defs: AchievementDef[], before: Stats, after: Stats): string[] {
  return defs.filter((d) => (before[d.metric] ?? 0) < d.target && (after[d.metric] ?? 0) >= d.target).map((d) => d.id);
}
