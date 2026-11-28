import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Yalla palette: deep turquoise (Damascene tiles), saffron (spice souks) and pomegranate.
 * Primary, secondary, success and danger all carry white text at WCAG AA (4.5:1 or better).
 */
export const palette = {
  turquoise: '#088483',
  turquoiseBright: '#0BA5A4',
  turquoiseDark: '#05605F',
  saffron: '#F5A524',
  pomegranate: '#C8364F',
  sea: '#2475B8',
  cream: '#FFF8EE',
} as const;

export const theme: ThemeInput = {
  colors: {
    primary: palette.turquoise,
    primaryDark: palette.turquoiseDark,
    onPrimary: '#FFFFFF',
    secondary: palette.sea,
    accent: palette.saffron,
    background: palette.cream,
    surface: '#FFFFFF',
    surfaceAlt: '#F3EADB',
    text: '#1E2B2F',
    textMuted: '#56646A',
    border: '#E7DCCB',
    success: '#23874C',
    successBg: '#E2F4E8',
    danger: palette.pomegranate,
    dangerBg: '#FBE7EA',
    streak: '#D2561D',
  },
  fonts: {
    regular: 'BalooBhaijaan2_400Regular',
    medium: 'BalooBhaijaan2_500Medium',
    bold: 'BalooBhaijaan2_600SemiBold',
    heavy: 'BalooBhaijaan2_700Bold',
  },
  radius: 18,
};

export const copy: CopyConfig = {
  mascotName: 'Fustu',
  greetings: ['مرحبا', 'أهلاً وسهلاً', 'كيفك؟', 'يلّا!'],
  motivations: [
    { id: 'grandparents', emoji: '👵', label: 'My Teta and Jiddo', shareLine: 'to talk with Teta and Jiddo', person: 'your Teta or Jiddo' },
    { id: 'parents', emoji: '👨‍👩‍👧', label: 'My mama and baba', shareLine: 'to talk with my parents', person: 'your mama or baba' },
    { id: 'partner', emoji: '💞', label: 'My partner and their family', shareLine: 'to talk with my partner’s family', person: 'your partner or their family' },
    { id: 'friends', emoji: '🧑‍🤝‍🧑', label: 'Arab friends', shareLine: 'to talk with my Arab friends', person: 'an Arab friend' },
    { id: 'roots', emoji: '🌳', label: 'Reconnecting with my roots', shareLine: 'to reconnect with my roots', person: 'someone in your family' },
    { id: 'trip', emoji: '✈️', label: 'A trip to the Levant', shareLine: 'for my trip to the Levant', person: 'someone who speaks Arabic' },
    { id: 'music', emoji: '🎶', label: 'Arabic music and TV', shareLine: 'to understand the music and shows I love', person: 'an Arabic-speaking friend' },
  ],
  reminders: [
    'Mar7aba! I saved a new phrase in my cheeks for you. Yalla, 3 minutes?',
    'Shway shway: one small lesson at a time. Today’s is ready.',
    'Your family will love hearing what you learned today. Yalla!',
    'A little Arabic with your 2ahwe? ☕ Your lesson is ready.',
    'Fustu here! One quick lesson, then back to your day.',
    'Keep your streak warm. 3 minutes is plenty.',
  ],
  cheers: ['Bravo! Well done!', '7elo! Nice!', 'Mashallah! Look at you!', 'Ya salam! Wonderful!', 'Tamam! Perfect!', 'Yalla, keep going!'],
  encouragements: [
    'Ma3leish! You’ll get the next one.',
    'Shway shway. Slowly does it.',
    'Almost! Your ear is learning.',
    'No stress. It comes back at the end for another try.',
  ],
  lessonComplete: ['Bravo! Another stamp in your passport.', 'Yalla, you did it!', 'Mashallah! Teta would be proud.', 'Ya salam! Lesson done.'],
};
