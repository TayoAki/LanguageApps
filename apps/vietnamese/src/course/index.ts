import type { Course } from '@langapps/engine';

import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';

/**
 * Đi Thôi: Southern (Saigon) Vietnamese for talking with family.
 * Northern (Hanoi) words are kept as item `variants` labelled "Hanoi" wherever they differ.
 * Spelling follows the standard national orthography with the older tone-mark placement (khỏe, hòa).
 */
export const course: Course = {
  language: 'Vietnamese',
  nativeName: 'Tiếng Việt',
  speechLocale: 'vi-VN',
  variantLabel: 'Southern Vietnamese (Saigon)',
  units: [unit1, unit2, unit3, unit4, unit5, unit6],
};
