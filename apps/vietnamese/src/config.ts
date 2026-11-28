import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_700Bold,
  BeVietnamPro_800ExtraBold,
} from '@expo-google-fonts/be-vietnam-pro';
import type { AppConfig } from '@langapps/engine';

import { copy, theme } from './brand';
import { course } from './course';
import { TonePick } from './exercises/TonePick';
import { Mascot } from './Mascot';
import { ToneGym } from './tools/ToneGym';

export const config: AppConfig = {
  appName: 'Đi Thôi',
  tagline: 'Vietnamese the way your family talks',
  fontAssets: { BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_700Bold, BeVietnamPro_800ExtraBold },
  course,
  theme,
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/vietnamese.html', supportEmail: '' },
  customExercises: { 'tone-pick': TonePick },
  practiceTools: [
    { id: 'tone-gym', title: 'Tone gym', subtitle: 'Train your ear for the 6 tones', emoji: '🎵', component: ToneGym },
  ],
  credits: ['Be Vietnam Pro typeface by Lâm Bảo, Tony Le and ViệtAnh Nguyễn, SIL Open Font License 1.1'],
};
