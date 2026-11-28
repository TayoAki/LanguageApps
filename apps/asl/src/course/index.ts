import type { Course } from '@langapps/engine';

import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';

/**
 * Signpal's ASL course. Plain data for review by a Deaf ASL teacher.
 * Every item has a `sign` description (handshape, location, movement, palm, face, memory)
 * written from the signer's point of view, or `fingerspell` letters.
 */
export const course: Course = {
  language: 'ASL',
  nativeName: 'American Sign Language',
  speechLocale: null,
  variantLabel: 'American Sign Language (ASL)',
  units: [unit1, unit2, unit3, unit4, unit5, unit6],
};
