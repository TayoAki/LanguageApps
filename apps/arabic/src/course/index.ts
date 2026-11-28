import type { Course } from '@langapps/engine';

import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';

/**
 * Spoken Levantine Arabic (Shami), taught as a “white” core that Syrians, Lebanese, Palestinians
 * and Jordanians all understand. Regional words sit in `variants` (“Also heard”).
 *
 * Every item shows Arabic script plus one consistent Arabizi spelling in `roman`
 * (2 = ء and city-style ق, 3 = ع, 7 = ح, kh = خ, gh = غ, sh = ش, ei = long e).
 * The scheme is explained in Unit 1’s guide.
 */
export const course: Course = {
  language: 'Levantine Arabic',
  nativeName: 'شامي',
  speechLocale: 'ar-SA',
  rtl: true,
  hasRomanization: true,
  romanizationLabel: 'Arabizi',
  variantLabel: 'Levantine Arabic (Shami)',
  units: [unit1, unit2, unit3, unit4, unit5, unit6],
};
