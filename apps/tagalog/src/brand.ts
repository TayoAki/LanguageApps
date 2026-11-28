import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Tara palette: royal blue, sun yellow and a warm coral-red, with a sea teal for
 * selection states (so "selected" never looks like "wrong").
 * Contrast (WCAG): white on primary 5.1:1, white on danger 5.2:1, white on success 4.6:1,
 * text on background 15:1, muted text on background 5.4:1.
 */
export const palette = {
  royal: '#2A62F0',
  royalDark: '#1E47AD',
  sun: '#FFC400',
  coral: '#D9502F',
  coralSoft: '#FF7B63',
  sea: '#0A8793',
  cream: '#FFF9EF',
  ink: '#15203B',
};

export const theme: ThemeInput = {
  colors: {
    primary: palette.royal,
    primaryDark: palette.royalDark,
    onPrimary: '#FFFFFF',
    secondary: palette.sea,
    accent: palette.sun,
    background: palette.cream,
    surface: '#FFFFFF',
    surfaceAlt: '#F4EEE2',
    text: palette.ink,
    textMuted: '#5B6684',
    border: '#E8DFCC',
    success: '#15874F',
    successBg: '#E2F5E9',
    danger: '#C8344A',
    dangerBg: '#FCE6E9',
    streak: palette.coral,
  },
  fonts: {
    regular: 'Nunito_400Regular',
    medium: 'Nunito_600SemiBold',
    bold: 'Nunito_700Bold',
    heavy: 'Nunito_800ExtraBold',
  },
  radius: 18,
};

export const copy: CopyConfig = {
  // Bibo: Tagalog for a lively, bright kid. Our tarsier is all eyes and energy.
  mascotName: 'Bibo',
  greetings: ['Kumusta po!', 'Tara na!', 'Mabuhay!'],
  motivations: [
    { id: 'lola', emoji: '👵', label: 'My Lola and Lolo', shareLine: 'to talk with Lola and Lolo', person: 'your Lola or Lolo' },
    { id: 'parents', emoji: '🏠', label: 'My parents and titas', shareLine: 'to talk with my parents and titas', person: 'your parents or a tita' },
    { id: 'partner', emoji: '💞', label: 'My partner and their family', shareLine: 'to talk with my partner’s family', person: 'your partner’s family' },
    { id: 'friends', emoji: '🤙', label: 'Filipino friends', shareLine: 'to keep up with my Filipino friends', person: 'a Filipino friend' },
    { id: 'trip', emoji: '🏝️', label: 'A trip to the Philippines', shareLine: 'for my trip to the Philippines', person: 'a Filipino you know' },
    { id: 'roots', emoji: '🌱', label: 'Reconnecting with my roots', shareLine: 'to reconnect with my roots', person: 'an elder in your family' },
  ],
  reminders: [
    'Kumusta, {name}! Bibo here. Got 3 minutes for Tagalog? Tara na!',
    'Kumain ka na? Feed your Tagalog too: one quick lesson.',
    'Sandali lang! A new phrase for your family takes 3 minutes.',
    'Bibo saved you a seat. Tara, aral tayo! (Let’s study!)',
    'One phrase today, one big smile from your family. 💛',
    'Isang lesson lang! Just one lesson, then you’re done for today.',
  ],
  cheers: ['Galing! Great job!', 'Tama! That’s right!', 'Ang husay! Excellent!', 'Ayos! Nice!', 'Sige pa! Keep going!', 'Ang galing mo! You’re good at this!'],
  encouragements: [
    'Okay lang! It comes back at the end.',
    'Sayang! So close.',
    'Kaya mo ’yan! You’ve got this.',
    'Hindi bale. Mistakes are how you learn.',
    'Dahan-dahan lang. Take it slow.',
  ],
  lessonComplete: [
    'Ang galing! Your Lola would be proud.',
    'Tapos na! Now go use it today.',
    'Panalo! One more phrase for real life.',
    'Salamat sa pag-aaral! Thanks for learning with me.',
  ],
};
