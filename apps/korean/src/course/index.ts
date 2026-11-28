import type { Course } from '@langapps/engine';

import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';

/**
 * Gaja's Korean course: standard Seoul Korean, six stops on a trip.
 *
 * Every item carries Revised Romanization (by pronunciation within each word) and a
 * `register` tag: casual = 반말, polite = 해요체 (-요), formal = 합니다체 (-ㅂ니다) or
 * honorific words for elders. Custom exercises: 'hangul-block' and 'three-listeners'.
 */
export const course: Course = {
  language: 'Korean',
  nativeName: '한국어',
  speechLocale: 'ko-KR',
  hasRomanization: true,
  romanizationLabel: 'Romanization',
  variantLabel: 'Standard Korean (Seoul)',
  units: [unit1, unit2, unit3, unit4, unit5, unit6],
};
