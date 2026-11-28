import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Gaja's look: cherry primary, indigo companion, warm amber accent.
 * White text passes WCAG AA (4.5:1) on primary, secondary, success, danger and every unit color.
 */
export const theme: ThemeInput = {
  colors: {
    primary: '#E0284F',
    primaryDark: '#B01C3E',
    onPrimary: '#FFFFFF',
    secondary: '#3B4CCA',
    accent: '#EE9B0B',
    background: '#FFF8F4',
    surface: '#FFFFFF',
    surfaceAlt: '#F7ECE8',
    text: '#2A1F33',
    textMuted: '#6B6178',
    border: '#EEDFDA',
    success: '#12853F',
    successBg: '#E1F5E8',
    danger: '#D92D20',
    dangerBg: '#FDE8E6',
    streak: '#EC5B13',
  },
  fonts: {
    regular: 'Fredoka_400Regular',
    medium: 'Fredoka_500Medium',
    bold: 'Fredoka_600SemiBold',
    heavy: 'Fredoka_700Bold',
  },
  radius: 20,
};

export const copy: CopyConfig = {
  mascotName: 'Bori',
  greetings: ['안녕하세요', '반가워요', '가자!'],
  motivations: [
    { id: 'kcontent', emoji: '🎬', label: 'K-dramas and K-pop', shareLine: 'for K-dramas and K-pop', person: 'a fellow fan' },
    { id: 'friends', emoji: '🧑‍🤝‍🧑', label: 'My Korean friends', shareLine: 'to talk with my Korean friends', person: 'a Korean friend' },
    { id: 'partner', emoji: '💞', label: 'My partner and their family', shareLine: 'for my partner and their family', person: 'your partner' },
    { id: 'trip', emoji: '✈️', label: 'A trip to Korea', shareLine: 'for my trip to Korea', person: 'your travel buddy' },
    { id: 'heritage', emoji: '🏡', label: 'My heritage', shareLine: 'to connect with my Korean roots', person: 'your family' },
    { id: 'work', emoji: '💼', label: 'Work or study', shareLine: 'for work and study', person: 'a Korean coworker or classmate' },
  ],
  reminders: [
    'Three minutes of Korean? 가자! 🐯',
    'Bori saved you a seat, {name}. One quick lesson?',
    'One phrase today, one real conversation tomorrow.',
    'Tiny lesson, big win. 화이팅, {name}!',
    'Coffee break? Learn to order one in Korean ☕',
    'Your next stop on the trip is ready whenever you are.',
    '보고 싶어! Bori misses you a little. 🐯',
  ],
  cheers: ['잘했어요! Well done!', '대박! Amazing!', '맞아요! That’s right!', '최고예요! The best!', '완벽해요! Perfect!', '좋아요! Nice!', '역시! Knew you’d get it!'],
  encouragements: [
    '괜찮아요! You’ll get it next time.',
    '아깝다! So close.',
    '천천히 해요. Take your time.',
    '실수해도 괜찮아요. Mistakes help you learn.',
    '거의 다 왔어요! Almost there.',
  ],
  lessonComplete: ['수고했어요! Great work today.', '대박! You’re on a roll.', '잘했어요! Another stamp in your passport.', '가자! On to the next stop.', '최고예요! Your Korean is growing.'],
};
