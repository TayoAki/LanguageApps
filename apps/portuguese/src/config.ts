// Per-weight imports keep the unused ExtraBold weight out of the bundle.
import { Baloo2_400Regular } from '@expo-google-fonts/baloo-2/400Regular';
import { Baloo2_500Medium } from '@expo-google-fonts/baloo-2/500Medium';
import { Baloo2_600SemiBold } from '@expo-google-fonts/baloo-2/600SemiBold';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { SpokenForm } from './exercises/SpokenForm';
import { Mascot } from './Mascot';
import { FalaDeVerdade } from './tools/FalaDeVerdade';

export const config: AppConfig = {
  appName: 'Bora',
  tagline: 'Talk like family, not a textbook',
  fontAssets: { Baloo2_400Regular, Baloo2_500Medium, Baloo2_600SemiBold, Baloo2_700Bold },
  course,
  theme,
  Mascot,
  copy,
  links: {
    privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/portuguese.html',
    supportEmail: '',
  },
  customExercises: { 'spoken-form': SpokenForm },
  practiceTools: [
    {
      id: 'fala-de-verdade',
      title: 'Fala de verdade',
      subtitle: 'Real talk: hear how Brazilians really say it',
      emoji: '🗣️',
      component: FalaDeVerdade,
    },
  ],
  credits: ['Baloo 2 typeface by Ek Type, SIL Open Font License 1.1'],
};
