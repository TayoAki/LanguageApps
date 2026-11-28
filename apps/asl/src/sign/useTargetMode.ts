import { useContext, useId } from 'react';
import { NavigationRouteContext } from '@react-navigation/native';
import { useApp } from '@langapps/engine';

/**
 * How a sign card should present an item:
 * - 'intro':   the new-sign card in a lesson. Show the gloss, every detail and the memory hook.
 * - 'quiz':    a question or answer option. Hide the gloss (and the memory hook) so the learner
 *              has to read the sign itself, not the English word in capitals.
 * - 'display': anywhere outside the lesson player. Show everything.
 *
 * `renderTarget` doesn't say where it is drawn, so this reads it from the navigation route:
 * in a lesson, the first card that shows one of the lesson's new items is its intro card
 * (the engine always shows the intro before any exercise on that item). Everything else in
 * the lesson player (exercises, review, practice and placement) is a quiz.
 * Engine request: pass this context to `renderTarget` directly so this lookup can go.
 */
export type TargetMode = 'intro' | 'quiz' | 'display';

const introOwner = new Map<string, string>();

export function useTargetMode(itemId: string): TargetMode {
  const route = useContext(NavigationRouteContext);
  const { index } = useApp();
  const instance = useId();
  if (!route || route.name !== 'Lesson') return 'display';
  const params = (route.params ?? {}) as { mode?: string; lessonId?: string };
  if (params.mode !== 'lesson' || !params.lessonId) return 'quiz';
  const lesson = index.lessons[params.lessonId]?.lesson;
  if (!lesson || !lesson.items.some((i) => i.id === itemId)) return 'quiz';
  const key = `${route.key}:${itemId}`;
  const owner = introOwner.get(key);
  if (owner === undefined) {
    introOwner.set(key, instance);
    return 'intro';
  }
  return owner === instance ? 'intro' : 'quiz';
}
