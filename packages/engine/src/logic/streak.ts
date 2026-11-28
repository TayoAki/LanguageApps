import { addDays, daysBetween } from './dates';

export interface StreakState {
  current: number;
  longest: number;
  /** Last day key with activity. */
  lastDay: string | null;
  /** Streak shields held (earned, never bought). */
  shields: number;
  /** Days a shield covered (for the calendar). */
  shieldDays: string[];
}

export const MAX_SHIELDS = 2;
/** Practicing this many days in a row earns a shield. */
export const SHIELD_EVERY = 7;
export const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 750, 1000];

export const emptyStreak: StreakState = { current: 0, longest: 0, lastDay: null, shields: 0, shieldDays: [] };

export interface StreakUpdate {
  state: StreakState;
  /** First activity today, streak went up. */
  extended: boolean;
  /** Streak (re)started at 1. */
  started: boolean;
  /** Missed days covered by shields. */
  shieldsUsed: number;
  /** Milestone reached today, if any. */
  milestone: number | null;
  shieldEarned: boolean;
  /** The streak that was lost when restarting (0 if none). */
  lost: number;
}

export function registerActivity(s: StreakState, today: string): StreakUpdate {
  const noop: StreakUpdate = { state: s, extended: false, started: false, shieldsUsed: 0, milestone: null, shieldEarned: false, lost: 0 };
  if (s.lastDay === today) return noop;
  if (s.lastDay && daysBetween(s.lastDay, today) < 0) return noop; // clock moved backwards

  let current: number;
  let shields = s.shields;
  let shieldDays = s.shieldDays;
  let shieldsUsed = 0;
  let started = false;
  let lost = 0;

  if (!s.lastDay || s.current <= 0) {
    current = 1;
    started = true;
  } else {
    const missed = daysBetween(s.lastDay, today) - 1;
    if (missed <= 0) {
      current = s.current + 1;
    } else if (missed <= shields) {
      shields -= missed;
      shieldsUsed = missed;
      const covered = Array.from({ length: missed }, (_, i) => addDays(s.lastDay as string, i + 1));
      shieldDays = [...shieldDays, ...covered].slice(-90);
      current = s.current + 1;
    } else {
      lost = s.current;
      current = 1;
      started = true;
    }
  }

  let shieldEarned = false;
  if (current % SHIELD_EVERY === 0 && shields < MAX_SHIELDS) {
    shields += 1;
    shieldEarned = true;
  }
  const milestone = MILESTONES.includes(current) ? current : null;
  const state: StreakState = {
    current,
    longest: Math.max(s.longest, current),
    lastDay: today,
    shields,
    shieldDays,
  };
  return { state, extended: true, started, shieldsUsed, milestone, shieldEarned, lost };
}

export interface StreakView {
  /** Streak to display right now. */
  current: number;
  doneToday: boolean;
  /** Needs a lesson today to keep going. */
  atRisk: boolean;
  /** Missed too many days; next lesson starts a new streak. */
  broken: boolean;
  /** Shields will cover missed days. */
  coveredByShields: boolean;
}

export function viewStreak(s: StreakState, today: string): StreakView {
  if (!s.lastDay || s.current <= 0) return { current: 0, doneToday: false, atRisk: false, broken: false, coveredByShields: false };
  if (s.lastDay === today) return { current: s.current, doneToday: true, atRisk: false, broken: false, coveredByShields: false };
  const missed = daysBetween(s.lastDay, today) - 1;
  if (missed <= 0) return { current: s.current, doneToday: false, atRisk: true, broken: false, coveredByShields: false };
  if (missed <= s.shields) return { current: s.current, doneToday: false, atRisk: true, broken: false, coveredByShields: true };
  return { current: 0, doneToday: false, atRisk: false, broken: true, coveredByShields: false };
}

/** Next milestone above the current streak. */
export function nextMilestone(current: number): number {
  return MILESTONES.find((m) => m > current) ?? current + 100;
}

export function previousMilestone(current: number): number {
  let prev = 0;
  for (const m of MILESTONES) if (m <= current) prev = m;
  return prev;
}
