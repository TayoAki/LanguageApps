import {
  BalooBhaijaan2_400Regular,
  BalooBhaijaan2_500Medium,
  BalooBhaijaan2_600SemiBold,
  BalooBhaijaan2_700Bold,
} from '@expo-google-fonts/baloo-bhaijaan-2';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { ArabiziMatch } from './exercises/ArabiziMatch';
import { Mascot } from './Mascot';
import { LetterSounds } from './tools/LetterSounds';

export const config: AppConfig = {
  appName: 'Yalla',
  tagline: 'Levantine Arabic, the way your family talks',
  fontAssets: { BalooBhaijaan2_400Regular, BalooBhaijaan2_500Medium, BalooBhaijaan2_600SemiBold, BalooBhaijaan2_700Bold },
  course,
  theme,
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/arabic.html', supportEmail: '' },
  customExercises: { 'arabizi-match': ArabiziMatch },
  selfCompletingExercises: ['arabizi-match'],
  practiceTools: [
    {
      id: 'letter-sounds',
      title: 'Letter sounds',
      subtitle: 'The 6 letters Arabizi writes as 2, 3, 7, kh and gh',
      emoji: '🔤',
      component: LetterSounds,
    },
  ],
  credits: ['Baloo Bhaijaan 2 typeface by Ek Type, SIL Open Font License 1.1'],
};
