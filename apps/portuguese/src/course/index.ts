import type { Course } from '@langapps/engine';

import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';

/**
 * Bora: Brazilian Portuguese the way people really talk.
 * Spoken forms (tô, tá, cê, pra, a gente) are the default; textbook forms are
 * shown in notes and in the "spoken-form" exercises. Pure data for native review.
 */
export const course: Course = {
  language: 'Brazilian Portuguese',
  nativeName: 'Português brasileiro',
  speechLocale: 'pt-BR',
  variantLabel: 'Brazilian Portuguese (how people really talk)',
  units: [unit1, unit2, unit3, unit4, unit5, unit6],
};
