import { Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, Lexend_700Bold } from '@expo-google-fonts/lexend';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { FingerspellRead } from './exercises/FingerspellRead';
import { Mascot } from './Mascot';
import { renderTarget, targetLabel } from './sign/SignCard';
import { AlphabetTool } from './tools/AlphabetTool';
import { Mirror } from './tools/Mirror';
import { SpeedReader } from './tools/SpeedReader';

export const config: AppConfig = {
  appName: 'Signpal',
  tagline: 'Learn ASL for the people in your life',
  fontAssets: { Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, Lexend_700Bold },
  course,
  theme,
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/asl.html', supportEmail: '' },
  customExercises: { 'fingerspell-read': FingerspellRead },
  practiceTools: [
    {
      id: 'speed-reader',
      title: 'Fingerspelling speed reader',
      subtitle: 'Read names and words as they flash, from slow to conversation speed.',
      emoji: '⚡',
      component: SpeedReader,
    },
    {
      id: 'mirror',
      title: 'Mirror',
      subtitle: 'Sign along and watch yourself with the front camera. Nothing is recorded.',
      emoji: '🪞',
      component: Mirror,
    },
    {
      id: 'alphabet',
      title: 'Alphabet and your name',
      subtitle: 'All 26 handshapes, plus your own name spelled out.',
      emoji: '🔤',
      component: AlphabetTool,
    },
  ],
  renderTarget,
  targetLabel,
  credits: [
    'Lexend typeface by the Lexend Project Authors, SIL Open Font License 1.1',
    'ASL alphabet drawings: wpclipart.com, via Wikimedia Commons (“Sign language A.svg” to “Sign language Z.svg”), public domain',
    'Mallow the bunny and all icons are original, hand-built SVG artwork',
  ],
};
