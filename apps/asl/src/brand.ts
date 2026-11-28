import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Signpal palette: violet primary with a warm gold accent.
 * Contrast (WCAG): white on primary 5.2:1, text on background 15.8:1, muted text on white 6.3:1.
 */
export const theme: ThemeInput = {
  colors: {
    primary: '#6D4AFF',
    primaryDark: '#5232E0',
    onPrimary: '#FFFFFF',
    secondary: '#1F7AC0',
    accent: '#FFB41F',
    background: '#F8F6FF',
    surface: '#FFFFFF',
    surfaceAlt: '#EEEAFB',
    text: '#1D1838',
    textMuted: '#625C7A',
    border: '#E3DDF4',
    success: '#178A55',
    successBg: '#E3F6EC',
    danger: '#D93D49',
    dangerBg: '#FDECEE',
    streak: '#F26B12',
  },
  fonts: {
    regular: 'Lexend_400Regular',
    medium: 'Lexend_500Medium',
    bold: 'Lexend_600SemiBold',
    heavy: 'Lexend_700Bold',
  },
  radius: 18,
};

export const copy: CopyConfig = {
  mascotName: 'Mallow',
  greetings: ['HELLO 👋', 'THANK-YOU 💜', 'I-LOVE-YOU 🤟'],
  motivations: [
    { id: 'child', emoji: '🧒', label: 'My Deaf child', shareLine: 'to talk with my child', person: 'your child' },
    { id: 'family', emoji: '👵', label: 'A Deaf parent or relative', shareLine: 'to talk with my family', person: 'your family' },
    { id: 'friend', emoji: '💞', label: 'A Deaf friend or partner', shareLine: 'for someone I love', person: 'your friend' },
    { id: 'work', emoji: '🛒', label: 'Deaf customers or coworkers', shareLine: 'for my Deaf customers and coworkers', person: 'a Deaf customer or coworker' },
    { id: 'community', emoji: '🤝', label: 'Deaf culture and community', shareLine: 'to connect with the Deaf community', person: 'a Deaf signer' },
    { id: 'curious', emoji: '✨', label: 'Just curious', shareLine: 'because I’m curious', person: 'a friend' },
  ],
  reminders: [
    'Mallow saved you a seat. Three minutes of signing?',
    'Your hands remember more than you think. Quick practice?',
    'Day {streak}! One small sign today is plenty.',
    'A tiny lesson now, a real conversation later. Ready when you are.',
    'Mallow’s ears are up. Want to learn one new sign?',
  ],
  cheers: ['Nice signing!', 'Sharp eyes!', 'You got it!', 'That’s it!', 'GOOD! Nicely done.', 'Yes! Your hands are learning.'],
  encouragements: [
    'Almost! Check the handshape again.',
    'Not quite. Look at where the sign happens.',
    'Close! You’ll see it again at the end.',
    'That’s OK. Every signer mixes these up at first.',
  ],
  lessonComplete: [
    'Your hands are learning fast!',
    'That’s real ASL you can use today.',
    'Go try it with your person!',
    'Mallow is doing a happy hop for you.',
  ],
};
