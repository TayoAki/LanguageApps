import type { Course, Item, Lesson, Unit } from '../types';

export interface LessonRef {
  lesson: Lesson;
  unit: Unit;
  unitIndex: number;
  lessonIndex: number;
  /** Position in the whole course (0-based). */
  order: number;
}

export interface CourseIndex {
  course: Course;
  items: Record<string, Item>;
  /** Item id -> lesson id where it is introduced. */
  itemLesson: Record<string, string>;
  lessons: Record<string, LessonRef>;
  /** All lessons in course order. */
  lessonOrder: LessonRef[];
  /** Items in the order they are introduced. */
  itemOrder: Item[];
  /** First item with this exact text (for romanizing options). */
  byText: Record<string, Item>;
}

export function indexCourse(course: Course): CourseIndex {
  const items: Record<string, Item> = {};
  const itemLesson: Record<string, string> = {};
  const lessons: Record<string, LessonRef> = {};
  const lessonOrder: LessonRef[] = [];
  const itemOrder: Item[] = [];
  const byText: Record<string, Item> = {};
  let order = 0;
  course.units.forEach((unit, unitIndex) => {
    unit.lessons.forEach((lesson, lessonIndex) => {
      const ref: LessonRef = { lesson, unit, unitIndex, lessonIndex, order: order++ };
      lessons[lesson.id] = ref;
      lessonOrder.push(ref);
      for (const item of lesson.items) {
        if (!items[item.id]) {
          items[item.id] = item;
          itemLesson[item.id] = lesson.id;
          itemOrder.push(item);
          if (!byText[item.text]) byText[item.text] = item;
        }
      }
    });
  });
  return { course, items, itemLesson, lessons, lessonOrder, itemOrder, byText };
}

export interface CompletionState {
  completed: Record<string, unknown>;
  /** Units with index < placementUnit are open thanks to placement or a jump check. */
  placementUnit: number;
}

export function isLessonUnlocked(index: CourseIndex, lessonId: string, s: CompletionState): boolean {
  const ref = index.lessons[lessonId];
  if (!ref) return false;
  if (ref.order === 0) return true;
  if (s.completed[lessonId]) return true;
  if (ref.unitIndex < s.placementUnit) return true;
  // The first lesson of the placement unit is open too.
  if (ref.unitIndex === s.placementUnit && ref.lessonIndex === 0) return true;
  const prev = index.lessonOrder[ref.order - 1];
  return !!s.completed[prev.lesson.id];
}

/** The lesson the learner should do next: the first unlocked, not-yet-completed lesson. */
export function nextLesson(index: CourseIndex, s: CompletionState): LessonRef | null {
  for (const ref of index.lessonOrder) {
    if (!s.completed[ref.lesson.id] && isLessonUnlocked(index, ref.lesson.id, s)) return ref;
  }
  return null;
}

export function unitProgress(unit: Unit, completed: Record<string, unknown>): { done: number; total: number } {
  const total = unit.lessons.length;
  const done = unit.lessons.filter((l) => completed[l.id]).length;
  return { done, total };
}

export function isUnitComplete(unit: Unit, completed: Record<string, unknown>): boolean {
  return unit.lessons.every((l) => completed[l.id]);
}

/** Items introduced in lessons up to and including `lessonId` (for distractors). */
export function itemsUpTo(index: CourseIndex, lessonId: string): Item[] {
  const ref = index.lessons[lessonId];
  if (!ref) return index.itemOrder;
  return index.itemOrder.filter((it) => {
    const lid = index.itemLesson[it.id];
    return index.lessons[lid].order <= ref.order;
  });
}

/** Default word tiles for an item. */
export function tokensOf(item: Item): string[] {
  if (item.tokens && item.tokens.length) return item.tokens;
  return item.text.split(/\s+/).filter(Boolean);
}
