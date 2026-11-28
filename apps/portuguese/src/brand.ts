import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Bora brand: tangerine primary with teal and sunny-yellow companions.
 * Contrast (WCAG): onPrimary on primary 6.7:1 (white would only be 2.6:1, so labels are deep brown),
 * white on secondary 5.1:1, white on success 4.8:1, white on danger 5.3:1,
 * text on background 15.7:1, muted text on background 6.1:1, streak on background 4.5:1.
 * primaryDark (4.7:1 on background) is dark enough to use for tangerine text such as ghost buttons.
 */
export const theme: ThemeInput = {
  colors: {
    primary: '#FF7A1A',
    primaryDark: '#B5520A',
    onPrimary: '#2B1406',
    secondary: '#0B7A80',
    accent: '#FFC22E',
    background: '#FFF7EE',
    surface: '#FFFFFF',
    surfaceAlt: '#F8EADC',
    text: '#2B1A10',
    textMuted: '#73584A',
    border: '#F0DDCB',
    success: '#23824A',
    successBg: '#E2F4E8',
    danger: '#C8322F',
    dangerBg: '#FCE4E1',
    streak: '#CC4410',
  },
  fonts: {
    regular: 'Baloo2_400Regular',
    medium: 'Baloo2_500Medium',
    bold: 'Baloo2_600SemiBold',
    heavy: 'Baloo2_700Bold',
  },
  radius: 20,
};

export const copy: CopyConfig = {
  mascotName: 'Caju',
  greetings: ['Oi!', 'Tudo bem?', 'E aí?', 'Bora!'],
  motivations: [
    {
      id: 'partner',
      emoji: '💑',
      label: 'My partner and their family',
      shareLine: 'to talk with my partner’s family',
      person: 'your partner',
    },
    {
      id: 'friends',
      emoji: '🎉',
      label: 'My Brazilian friends',
      shareLine: 'to keep up with my Brazilian friends',
      person: 'your Brazilian friends',
    },
    {
      id: 'trip',
      emoji: '✈️',
      label: 'A trip to Brazil',
      shareLine: 'for my trip to Brazil',
      person: 'a Brazilian you meet',
    },
    {
      id: 'music',
      emoji: '🎶',
      label: 'Brazilian music',
      shareLine: 'to sing along to Brazilian music',
      person: 'a music-loving friend',
    },
    {
      id: 'culture',
      emoji: '⚽',
      label: 'Culture and football',
      shareLine: 'for Brazilian culture and football',
      person: 'a fellow fan',
    },
    {
      id: 'work',
      emoji: '💼',
      label: 'Work and colleagues',
      shareLine: 'for work',
      person: 'a Brazilian colleague',
    },
    {
      id: 'fun',
      emoji: '😄',
      label: 'Just for fun',
      shareLine: 'just for fun',
      person: 'anyone who’ll listen',
    },
  ],
  reminders: [
    'Oi, {name}! Caju here 🍊 Got three minutes for some Portuguese?',
    'Tudo bem? One quick lesson today puts you one phrase closer to a real chat.',
    'Bora? Caju saved you a cafezinho ☕ and a three-minute lesson.',
    'A new phrase is waiting for you. No rush, just whenever you’re ready.',
    'Psst, {name}: today’s phrase would sound great in your voice. 🍊',
    'Caju is chilling with a tangerine. Want to join for a quick lesson?',
    'Tá na hora! A tiny lesson now, a real conversation later.',
  ],
  cheers: [
    'Isso! That’s it!',
    'Mandou bem! Nailed it!',
    'Arrasou! You rocked it!',
    'Boa! Nice one!',
    'Perfeito! Perfect!',
    'Show! Awesome!',
    'Demais! Amazing!',
    'Muito bem! Well done!',
  ],
  encouragements: [
    'Quase! Almost. You’ve got this.',
    'Relaxa! It’ll come back around.',
    'Faz parte! Mistakes are part of it.',
    'Tranquilo, the next one’s yours.',
    'Quase lá! Almost there.',
  ],
  lessonComplete: [
    'Arrasou! One more real phrase in your pocket.',
    'Mandou bem! Bora pra próxima?',
    'Que orgulho! I’m so proud of you.',
    'Tá voando! You’re flying!',
    'Isso aí! You sound more Brazilian every day.',
  ],
};
