import { describe, expect, it } from 'vitest';

import type { Course } from '../src/types';
import { indexCourse, isLessonUnlocked, nextLesson } from '../src/logic/course';
import { addDays, daysBetween, weekOf } from '../src/logic/dates';
import { buildCheckSteps, buildLessonSteps, buildPracticeSteps, gradeBuild } from '../src/logic/generator';
import { achievementDefs, emptyStats, newlyUnlocked, practiceItems, questsForDay, sessionXp, srsUpdate } from '../src/logic/progress';
import { emptyStreak, registerActivity, viewStreak } from '../src/logic/streak';

const course: Course = {
  language: 'Testish',
  nativeName: 'Testish',
  speechLocale: 'xx-XX',
  units: [
    {
      id: 'u1',
      title: 'Basics',
      place: 'Home',
      emoji: '🏠',
      color: '#ff8800',
      guide: { intro: 'hi', tips: [] },
      lessons: [
        {
          id: 'u1-l1',
          title: 'Hello',
          goal: 'say hello',
          items: [
            { id: 'hello', text: 'ola', meaning: 'hello', emoji: '👋' },
            { id: 'bye', text: 'tchau', meaning: 'bye', emoji: '🚪' },
            { id: 'thanks', text: 'obrigado', meaning: 'thank you', emoji: '🙏' },
            { id: 'good-morning', text: 'bom dia', meaning: 'good morning', emoji: '🌅' },
          ],
        },
        {
          id: 'u1-l2',
          title: 'Food',
          goal: 'order food',
          review: ['hello', 'thanks'],
          items: [
            { id: 'water', text: 'água', meaning: 'water', emoji: '💧' },
            { id: 'coffee', text: 'um café', meaning: 'a coffee', emoji: '☕' },
            { id: 'please', text: 'por favor', meaning: 'please' },
          ],
          exercises: [{ type: 'choice', prompt: 'Pick', options: ['a', 'b'], answer: 0 }],
        },
      ],
    },
    {
      id: 'u2',
      title: 'More',
      place: 'Beach',
      emoji: '🏖️',
      color: '#0088ff',
      guide: { intro: 'hi', tips: [] },
      lessons: [
        {
          id: 'u2-l1',
          title: 'Beach',
          goal: 'go to the beach',
          items: [
            { id: 'sun', text: 'sol', meaning: 'sun', emoji: '☀️' },
            { id: 'sea', text: 'mar', meaning: 'sea', emoji: '🌊' },
            { id: 'sand', text: 'areia', meaning: 'sand', emoji: '🏝️' },
          ],
        },
      ],
    },
  ],
};

const index = indexCourse(course);

describe('dates', () => {
  it('adds days across months and counts gaps', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(daysBetween('2026-03-01', '2026-03-08')).toBe(7);
    expect(weekOf('2026-11-28')).toHaveLength(7);
  });
});

describe('streak', () => {
  it('starts, extends and ignores same-day activity', () => {
    let u = registerActivity(emptyStreak, '2026-11-01');
    expect(u.state.current).toBe(1);
    expect(u.started).toBe(true);
    u = registerActivity(u.state, '2026-11-01');
    expect(u.extended).toBe(false);
    u = registerActivity(u.state, '2026-11-02');
    expect(u.state.current).toBe(2);
  });

  it('earns a shield every 7 days and uses it to cover a missed day', () => {
    let s = emptyStreak;
    for (let i = 0; i < 7; i++) s = registerActivity(s, addDays('2026-11-01', i)).state;
    expect(s.current).toBe(7);
    expect(s.shields).toBe(1);
    // Skip one day.
    const u = registerActivity(s, addDays('2026-11-01', 8));
    expect(u.shieldsUsed).toBe(1);
    expect(u.state.current).toBe(8);
    expect(u.state.shields).toBe(0);
  });

  it('restarts when missed days exceed shields', () => {
    let s = registerActivity(emptyStreak, '2026-11-01').state;
    s = registerActivity(s, '2026-11-02').state;
    const u = registerActivity(s, '2026-11-06');
    expect(u.state.current).toBe(1);
    expect(u.lost).toBe(2);
    expect(u.state.longest).toBe(2);
  });

  it('views a broken streak as 0 and an at-risk one as live', () => {
    const s = registerActivity(emptyStreak, '2026-11-01').state;
    expect(viewStreak(s, '2026-11-02').atRisk).toBe(true);
    expect(viewStreak(s, '2026-11-02').current).toBe(1);
    expect(viewStreak(s, '2026-11-04').broken).toBe(true);
  });
});

describe('course unlocking', () => {
  it('unlocks lessons in order and through placement', () => {
    expect(isLessonUnlocked(index, 'u1-l1', { completed: {}, placementUnit: 0 })).toBe(true);
    expect(isLessonUnlocked(index, 'u1-l2', { completed: {}, placementUnit: 0 })).toBe(false);
    expect(isLessonUnlocked(index, 'u1-l2', { completed: { 'u1-l1': 1 }, placementUnit: 0 })).toBe(true);
    expect(isLessonUnlocked(index, 'u2-l1', { completed: {}, placementUnit: 1 })).toBe(true);
    expect(nextLesson(index, { completed: { 'u1-l1': 1 }, placementUnit: 0 })?.lesson.id).toBe('u1-l2');
  });
});

describe('generator', () => {
  it('builds an intro for every new item, varied exercises, and the authored one', () => {
    const steps = buildLessonSteps(course.units[0].lessons[1], index, { audio: true, seed: 42 });
    const intros = steps.filter((s) => s.kind === 'intro');
    expect(intros).toHaveLength(3);
    const types = new Set(steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise.type] : [])));
    expect(types.size).toBeGreaterThanOrEqual(3);
    expect(steps.some((s) => s.kind === 'exercise' && s.exercise.type === 'choice' && s.exercise.prompt === 'Pick')).toBe(true);
    // Every choice has its answer inside the options.
    for (const s of steps) {
      if (s.kind === 'exercise' && (s.exercise.type === 'choice' || s.exercise.type === 'listen')) {
        expect(s.exercise.answer).toBeGreaterThanOrEqual(0);
        expect(s.exercise.answer).toBeLessThan(s.exercise.options.length);
        expect(new Set(s.exercise.options).size).toBe(s.exercise.options.length);
      }
    }
  });

  it('is deterministic for a seed and skips audio when there is none', () => {
    const a = buildLessonSteps(course.units[0].lessons[0], index, { audio: false, seed: 7 });
    const b = buildLessonSteps(course.units[0].lessons[0], index, { audio: false, seed: 7 });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.some((s) => s.kind === 'exercise' && s.exercise.type === 'listen')).toBe(false);
  });

  it('never generates listening or tiles for sign language', () => {
    const steps = buildLessonSteps(course.units[0].lessons[1], index, { audio: false, seed: 3, signLanguage: true });
    expect(steps.some((s) => s.kind === 'exercise' && ['listen', 'build', 'match'].includes(s.exercise.type))).toBe(false);
  });

  it('builds practice and check sessions', () => {
    const items = [index.items.hello, index.items.bye, index.items.sun];
    expect(buildPracticeSteps(items, index.itemOrder, index, { audio: true, seed: 1 }).length).toBeGreaterThanOrEqual(3);
    const check = buildCheckSteps(course.units, 0, index, { audio: true, seed: 1 });
    expect(check.every((s) => s.kind === 'exercise' && typeof s.tag === 'number')).toBe(true);
  });

  it('grades word tiles with alternatives', () => {
    const ex = { type: 'build' as const, prompt: '', question: '', answer: ['bom', 'dia'], alternatives: [['dia', 'bom']] };
    expect(gradeBuild(ex, ['bom', 'dia'])).toBe(true);
    expect(gradeBuild(ex, ['Bom', 'dia!'])).toBe(true);
    expect(gradeBuild(ex, ['dia', 'bom'])).toBe(true);
    expect(gradeBuild(ex, ['bom'])).toBe(false);
  });
});

describe('progress', () => {
  it('awards XP with perfect and combo bonuses', () => {
    expect(sessionXp('lesson', 0, 10, 12).total).toBe(17);
    expect(sessionXp('lesson', 2, 3, 12).total).toBe(10);
    expect(sessionXp('placement', 0, 20, 12).total).toBe(0);
  });

  it('schedules spaced review and picks practice items', () => {
    let e = srsUpdate(undefined, true, '2026-11-01');
    expect(e.box).toBe(1);
    e = srsUpdate(e, true, '2026-11-02');
    expect(e.box).toBe(2);
    expect(e.due).toBe('2026-11-05');
    e = srsUpdate(e, false, '2026-11-05');
    expect(e.box).toBe(0);
    const picks = practiceItems({ a: e, b: srsUpdate(undefined, true, '2026-11-01') }, '2026-11-05', 5);
    expect(picks[0]).toBe('a');
  });

  it('picks three quests a day, always including XP', () => {
    const q = questsForDay('2026-11-28', { audio: true, dailyGoalXp: 20 });
    expect(q).toHaveLength(3);
    expect(q[0].metric).toBe('xp');
    expect(questsForDay('2026-11-28', { audio: true, dailyGoalXp: 20 })).toEqual(q);
  });

  it('detects newly unlocked achievements', () => {
    const defs = achievementDefs(2);
    const ids = newlyUnlocked(defs, emptyStats, { ...emptyStats, lessons: 1, longestStreak: 3 });
    expect(ids).toEqual(expect.arrayContaining(['first-lesson', 'streak-3']));
  });
});
