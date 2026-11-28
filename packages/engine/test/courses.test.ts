/**
 * Validates every app's course content. Run one app with:
 *   npx vitest run test/courses.test.ts -t korean
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { indexCourse } from '../src/logic/course';
import { buildLessonSteps } from '../src/logic/generator';
import { validateCourse } from '../src/logic/validate';
import type { Course } from '../src/types';

const APPS = ['asl', 'portuguese', 'tagalog', 'vietnamese', 'arabic', 'korean'];
const root = path.resolve(__dirname, '../../../apps');

for (const app of APPS) {
  const file = path.join(root, app, 'src/course/index.ts');
  const exists = fs.existsSync(file);
  describe.skipIf(!exists)(app, () => {
    it('has a valid course', async () => {
      const mod = (await import(file)) as { course: Course };
      const problems = validateCourse(mod.course);
      expect(problems, problems.join('\n')).toEqual([]);
    });

    it('generates every lesson without errors', async () => {
      const mod = (await import(file)) as { course: Course };
      const index = indexCourse(mod.course);
      for (const ref of index.lessonOrder) {
        const steps = buildLessonSteps(ref.lesson, index, { audio: mod.course.speechLocale !== null, seed: 1, signLanguage: mod.course.speechLocale === null });
        expect(steps.length, `lesson ${ref.lesson.id}`).toBeGreaterThan(ref.lesson.items.length);
      }
    });
  });
}
