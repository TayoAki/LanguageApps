import { Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { HangulBlock } from './exercises/HangulBlock';
import { ThreeListeners } from './exercises/ThreeListeners';
import { Mascot } from './Mascot';
import { HangulLab } from './tools/HangulLab';
import { LevelSwitch } from './tools/LevelSwitch';

export const config: AppConfig = {
  appName: 'Gaja',
  tagline: 'Korean you’ll actually use',
  fontAssets: { Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold },
  course,
  theme,
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/korean.html', supportEmail: '' },
  customExercises: {
    'hangul-block': HangulBlock,
    'three-listeners': ThreeListeners,
  },
  practiceTools: [
    { id: 'hangul-lab', title: 'Hangul lab', subtitle: 'Hear every letter, then build blocks', emoji: '🧱', component: HangulLab },
    { id: 'level-switch', title: 'Speech level switch', subtitle: 'One sentence, three listeners', emoji: '🎚️', component: LevelSwitch },
  ],
  credits: ['Fredoka typeface by Milena Brandão, SIL Open Font License 1.1', 'Bori the tiger cub and icons: original vector art made for Gaja'],
};
