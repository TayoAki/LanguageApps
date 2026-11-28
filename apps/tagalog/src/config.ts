import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { PoPolite } from './exercises/PoPolite';
import { Mascot } from './Mascot';
import { VerbBuilder } from './tools/VerbBuilder';

export const config: AppConfig = {
  appName: 'Tara',
  tagline: 'Tagalog for the people you love',
  fontAssets: { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold },
  course,
  theme,
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/tagalog.html', supportEmail: '' },
  customExercises: { 'po-polite': PoPolite },
  practiceTools: [
    {
      id: 'verb-builder',
      title: 'Verb builder',
      subtitle: 'kain → kumain, kumakain, kakain',
      emoji: '🧩',
      component: VerbBuilder,
    },
  ],
  credits: ['Nunito typeface by Vernon Adams, Cyreal and Jacques Le Bailly, SIL Open Font License 1.1'],
};
