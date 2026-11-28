import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Unit } from '../types';
import { type CourseIndex, isUnitComplete } from '../logic/course';
import { dayKey } from '../logic/dates';
import {
  achievementDefs,
  type AchievementDef,
  type DayMetrics,
  emptyMetrics,
  emptyStats,
  newlyUnlocked,
  questsDone,
  questsForDay,
  type QuestDef,
  questValue,
  sessionXp,
  type SessionMode,
  type SrsEntry,
  srsUpdate,
  type Stats,
  type XpBreakdown,
} from '../logic/progress';
import { emptyStreak, registerActivity, type StreakState, type StreakUpdate } from '../logic/streak';
import { MAX_SHIELDS } from '../logic/streak';

export type Level = 'new' | 'heritage' | 'some' | 'conversational';

export interface Profile {
  name: string;
  motivation: string | null;
  level: Level;
  joined: string;
}

export interface Settings {
  sound: boolean;
  haptics: boolean;
  romanization: boolean;
  autoplay: boolean;
}

export interface Reminder {
  enabled: boolean;
  hour: number;
  minute: number;
}

export interface Mission {
  lessonId: string;
  itemId: string;
  prompt: string;
  /** Day the mission was given. */
  day: string;
}

export interface Win {
  id: string;
  day: string;
  itemId: string;
  /** What happened, in the learner's words or a picked reaction. */
  text: string;
  emoji: string;
}

export interface LessonRecord {
  bestAccuracy: number;
  times: number;
  lastDay: string;
}

export interface SessionResult {
  mode: SessionMode;
  lessonId?: string;
  /** Graded steps (first attempts only). */
  graded: number;
  firstTryCorrect: number;
  mistakes: number;
  bestCombo: number;
  /** First-try outcome per item id. */
  itemOutcomes: Record<string, boolean>;
  /** Items shown on intro cards. */
  introduced: string[];
  durationSec: number;
  retriesFixed: number;
  /** XP for practice tools (overrides the formula). */
  xpOverride?: number;
}

export interface SessionSummary {
  xp: XpBreakdown;
  accuracy: number;
  streak: StreakUpdate;
  dailyXp: number;
  goalReachedNow: boolean;
  questsCompletedNow: QuestDef[];
  achievementsNow: AchievementDef[];
  unitCompleted: Unit | null;
  shieldFromUnit: boolean;
  newWords: number;
}

interface DayState {
  key: string;
  metrics: DayMetrics;
  chestClaimed: boolean;
}

export interface ProgressData {
  onboarded: boolean;
  profile: Profile;
  dailyGoalXp: number;
  reminder: Reminder;
  settings: Settings;
  placementUnit: number;
  completed: Record<string, LessonRecord>;
  totalXp: number;
  xpByDay: Record<string, number>;
  streak: StreakState;
  srs: Record<string, SrsEntry>;
  saved: Record<string, true>;
  day: DayState;
  stats: Stats;
  achievements: Record<string, string>;
  /** Last day the store-review prompt was shown. */
  reviewAskedAt: string | null;
  /** Lesson to resume after onboarding (first lesson or placement). */
  pendingStart: 'first-lesson' | 'placement' | null;
  /** The current "use it today" mission. */
  mission: Mission | null;
  /** Real-world wins, newest first. */
  wins: Win[];
}

export interface ProgressActions {
  finishOnboarding: (p: { motivation: string | null; level: Level; dailyGoalXp: number; reminder: Reminder; start: 'first-lesson' | 'placement' }) => void;
  clearPendingStart: () => void;
  recordSession: (r: SessionResult, index: CourseIndex) => SessionSummary;
  setPlacement: (unitIndex: number) => void;
  recordShare: () => void;
  recordListen: () => void;
  claimChest: () => number;
  setSettings: (s: Partial<Settings>) => void;
  setReminder: (r: Partial<Reminder>) => void;
  setDailyGoal: (xp: number) => void;
  setName: (name: string) => void;
  setMotivation: (id: string) => void;
  toggleSaved: (itemId: string) => void;
  markReviewAsked: () => void;
  ensureToday: () => void;
  resetAll: () => void;
  dismissMission: () => void;
  logWin: (w: { itemId: string; text: string; emoji: string }) => Win;
}

export type ProgressStore = ProgressData & ProgressActions & { hydrated: boolean };

const initialData = (): ProgressData => ({
  onboarded: false,
  profile: { name: '', motivation: null, level: 'new', joined: dayKey() },
  dailyGoalXp: 20,
  reminder: { enabled: false, hour: 19, minute: 0 },
  settings: { sound: true, haptics: true, romanization: true, autoplay: true },
  placementUnit: 0,
  completed: {},
  totalXp: 0,
  xpByDay: {},
  streak: emptyStreak,
  srs: {},
  saved: {},
  day: { key: dayKey(), metrics: { ...emptyMetrics }, chestClaimed: false },
  stats: { ...emptyStats },
  achievements: {},
  reviewAskedAt: null,
  pendingStart: null,
  mission: null,
  wins: [],
});

function freshDay(day: DayState, today: string): DayState {
  return day.key === today ? day : { key: today, metrics: { ...emptyMetrics }, chestClaimed: false };
}

/** Set by the app root so quests know whether the course has audio. */
let questAudio = true;
export function setQuestAudio(v: boolean) {
  questAudio = v;
}

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initialData(),
      hydrated: false,

      finishOnboarding: ({ motivation, level, dailyGoalXp, reminder, start }) =>
        set((s) => ({
          onboarded: true,
          profile: { ...s.profile, motivation, level, joined: s.profile.joined || dayKey() },
          dailyGoalXp,
          reminder,
          pendingStart: start,
        })),

      clearPendingStart: () => set({ pendingStart: null }),

      recordSession: (r, index) => {
        const s = get();
        const now = new Date();
        const today = dayKey(now);
        const day = freshDay(s.day, today);
        const graded = Math.max(1, r.graded);
        const accuracy = r.graded === 0 ? 1 : r.firstTryCorrect / graded;
        const xp: XpBreakdown =
          r.xpOverride !== undefined
            ? { base: r.xpOverride, perfect: 0, combo: 0, total: r.xpOverride }
            : sessionXp(r.mode, r.mistakes, r.bestCombo, r.graded);

        // Streak counts any real learning session.
        const countsForStreak = xp.total > 0 || r.mode === 'lesson';
        const streakUpdate = countsForStreak
          ? registerActivity(s.streak, today)
          : { state: s.streak, extended: false, started: false, shieldsUsed: 0, milestone: null, shieldEarned: false, lost: 0 };

        // Spaced review.
        const srs = { ...s.srs };
        let newWords = 0;
        for (const id of r.introduced) {
          if (!srs[id]) {
            srs[id] = srsUpdate(undefined, true, today);
            newWords++;
          }
        }
        for (const [id, ok] of Object.entries(r.itemOutcomes)) {
          if (!srs[id]) newWords++;
          srs[id] = srsUpdate(srs[id], ok, today);
        }

        // Lessons and units.
        const completed = { ...s.completed };
        let unitCompleted: Unit | null = null;
        if (r.mode === 'lesson' && r.lessonId) {
          const ref = index.lessons[r.lessonId];
          const wasUnitDone = ref ? isUnitComplete(ref.unit, completed) : false;
          const prev = completed[r.lessonId];
          completed[r.lessonId] = {
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
            times: (prev?.times ?? 0) + 1,
            lastDay: today,
          };
          if (ref && !wasUnitDone && isUnitComplete(ref.unit, completed)) unitCompleted = ref.unit;
        }

        let streakState = streakUpdate.state;
        let shieldFromUnit = false;
        if (unitCompleted && streakState.shields < MAX_SHIELDS) {
          streakState = { ...streakState, shields: streakState.shields + 1 };
          shieldFromUnit = true;
        }

        // Day metrics and quests.
        const quests = questsForDay(today, { audio: questAudio, dailyGoalXp: s.dailyGoalXp });
        const before = day.metrics;
        const metrics: DayMetrics = {
          ...before,
          xp: before.xp + xp.total,
          lessons: before.lessons + (r.mode === 'lesson' ? 1 : 0),
          combo: Math.max(before.combo, r.bestCombo),
          perfect: before.perfect + (r.mode === 'lesson' && r.mistakes === 0 && r.graded > 0 ? 1 : 0),
          practice: before.practice + (r.mode === 'practice' ? 1 : 0),
          newWords: before.newWords + newWords,
        };
        const questsCompletedNow = quests.filter((q) => questValue(q, before) < q.target && questValue(q, metrics) >= q.target);

        // Stats and achievements.
        const hour = now.getHours();
        const statsBefore = s.stats;
        const stats: Stats = {
          ...statsBefore,
          lessons: statsBefore.lessons + (r.mode === 'lesson' ? 1 : 0),
          perfectLessons: statsBefore.perfectLessons + (r.mode === 'lesson' && r.mistakes === 0 && r.graded > 0 ? 1 : 0),
          words: Object.keys(srs).length,
          bestCombo: Math.max(statsBefore.bestCombo, r.bestCombo),
          mistakesFixed: statsBefore.mistakesFixed + r.retriesFixed,
          unitsCompleted: statsBefore.unitsCompleted + (unitCompleted ? 1 : 0),
          practiceSessions: statsBefore.practiceSessions + (r.mode === 'practice' ? 1 : 0),
          nightOwl: r.mode === 'lesson' && hour >= 22 ? 1 : statsBefore.nightOwl,
          earlyBird: r.mode === 'lesson' && hour < 8 ? 1 : statsBefore.earlyBird,
          minutes: statsBefore.minutes + Math.round(r.durationSec / 60),
          longestStreak: Math.max(statsBefore.longestStreak, streakState.longest),
        };
        const defs = achievementDefs(index.course.units.length);
        const newIds = newlyUnlocked(defs, statsBefore, stats).filter((id) => !s.achievements[id]);
        const achievements = { ...s.achievements };
        for (const id of newIds) achievements[id] = today;

        const dailyXpBefore = s.xpByDay[today] ?? 0;
        const dailyXp = dailyXpBefore + xp.total;

        let mission = s.mission;
        if (r.mode === 'lesson' && r.lessonId) {
          const m = index.lessons[r.lessonId]?.lesson.mission;
          if (m && index.items[m.item]) mission = { lessonId: r.lessonId, itemId: m.item, prompt: m.prompt, day: today };
        }

        set({
          mission,
          day: { ...day, metrics },
          streak: streakState,
          srs,
          completed,
          totalXp: s.totalXp + xp.total,
          xpByDay: { ...s.xpByDay, [today]: dailyXp },
          stats,
          achievements,
        });

        return {
          xp,
          accuracy,
          streak: { ...streakUpdate, state: streakState },
          dailyXp,
          goalReachedNow: dailyXpBefore < s.dailyGoalXp && dailyXp >= s.dailyGoalXp,
          questsCompletedNow,
          achievementsNow: defs.filter((d) => newIds.includes(d.id)),
          unitCompleted,
          shieldFromUnit,
          newWords,
        };
      },

      setPlacement: (unitIndex) => set((s) => ({ placementUnit: Math.max(s.placementUnit, unitIndex) })),

      recordShare: () =>
        set((s) => {
          const today = dayKey();
          const day = freshDay(s.day, today);
          const stats = { ...s.stats, shares: s.stats.shares + 1 };
          const achievements = { ...s.achievements };
          if (stats.shares >= 3 && !achievements['share-3']) achievements['share-3'] = today;
          return { day: { ...day, metrics: { ...day.metrics, share: day.metrics.share + 1 } }, stats, achievements };
        }),

      recordListen: () =>
        set((s) => {
          const day = freshDay(s.day, dayKey());
          return { day: { ...day, metrics: { ...day.metrics, listen: day.metrics.listen + 1 } } };
        }),

      claimChest: () => {
        const s = get();
        const today = dayKey();
        const day = freshDay(s.day, today);
        const quests = questsForDay(today, { audio: questAudio, dailyGoalXp: s.dailyGoalXp });
        if (day.chestClaimed || !questsDone(quests, day.metrics)) return 0;
        const bonus = 10;
        set({
          day: { ...day, chestClaimed: true, metrics: { ...day.metrics, xp: day.metrics.xp + bonus } },
          totalXp: s.totalXp + bonus,
          xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + bonus },
        });
        return bonus;
      },

      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      setReminder: (p) => set((s) => ({ reminder: { ...s.reminder, ...p } })),
      setDailyGoal: (xp) => set({ dailyGoalXp: xp }),
      setName: (name) => set((s) => ({ profile: { ...s.profile, name: name.slice(0, 30) } })),
      setMotivation: (id) => set((s) => ({ profile: { ...s.profile, motivation: id } })),
      toggleSaved: (itemId) =>
        set((s) => {
          const saved = { ...s.saved };
          if (saved[itemId]) delete saved[itemId];
          else saved[itemId] = true;
          return { saved };
        }),
      markReviewAsked: () => set({ reviewAskedAt: dayKey() }),
      ensureToday: () => set((s) => (s.day.key === dayKey() ? {} : { day: freshDay(s.day, dayKey()) })),
      resetAll: () => set({ ...initialData(), hydrated: true }),
      dismissMission: () => set({ mission: null }),
      logWin: ({ itemId, text, emoji }) => {
        const s = get();
        const today = dayKey();
        const win: Win = { id: `${Date.now()}`, day: today, itemId, text: text.slice(0, 140), emoji };
        const stats = { ...s.stats, wins: (s.stats.wins ?? 0) + 1 };
        const achievements = { ...s.achievements };
        if (stats.wins >= 1 && !achievements['first-win']) achievements['first-win'] = today;
        if (stats.wins >= 10 && !achievements['wins-10']) achievements['wins-10'] = today;
        set({ wins: [win, ...s.wins].slice(0, 200), mission: null, stats, achievements });
        return win;
      },
    }),
    {
      name: 'progress-v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => {
        const { hydrated: _h, ...rest } = s;
        const data: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(rest)) if (typeof v !== 'function') data[k] = v;
        return data as unknown as ProgressStore;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressData>;
        return {
          ...current,
          ...p,
          stats: { ...emptyStats, ...(p.stats ?? {}) },
          settings: { ...current.settings, ...(p.settings ?? {}) },
          profile: { ...current.profile, ...(p.profile ?? {}) },
        };
      },
      onRehydrateStorage: () => () => {
        useProgress.setState({ hydrated: true });
      },
    },
  ),
);

/** Today's quests and their progress. */
export function useTodayQuests() {
  const day = useProgress((s) => s.day);
  const goal = useProgress((s) => s.dailyGoalXp);
  const today = dayKey();
  const metrics = day.key === today ? day.metrics : emptyMetrics;
  const quests = questsForDay(today, { audio: questAudio, dailyGoalXp: goal });
  return {
    quests,
    metrics,
    allDone: questsDone(quests, metrics),
    chestClaimed: day.key === today ? day.chestClaimed : false,
  };
}
