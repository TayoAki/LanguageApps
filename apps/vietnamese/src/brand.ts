import type { CopyConfig, ThemeInput } from '@langapps/engine';

/**
 * Lotus pink + jade + warm gold. Primary, success and danger carry white text at 4.5:1 or better;
 * jade carries white icons at 3:1 or better.
 */
export const theme: ThemeInput = {
  colors: {
    primary: '#D93468',
    primaryDark: '#A81F4C',
    onPrimary: '#FFFFFF',
    secondary: '#11946A',
    accent: '#F4B400',
    background: '#FFF8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F8ECE8',
    text: '#2B1D24',
    textMuted: '#715F66',
    border: '#F0DFDA',
    success: '#2E7D32',
    successBg: '#E5F4E3',
    danger: '#C93A2E',
    dangerBg: '#FCEAE7',
    streak: '#F26B1D',
  },
  fonts: {
    regular: 'BeVietnamPro_400Regular',
    medium: 'BeVietnamPro_500Medium',
    bold: 'BeVietnamPro_700Bold',
    heavy: 'BeVietnamPro_800ExtraBold',
  },
  radius: 18,
};

export const copy: CopyConfig = {
  mascotName: 'Mít',
  greetings: ['Chào!', 'Con chào má!', 'Ăn cơm chưa?', 'Đi thôi!'],
  motivations: [
    { id: 'parents', emoji: '🏠', label: 'My parents (Ba Má)', shareLine: 'to talk with Ba and Má', person: 'Ba and Má' },
    { id: 'grandparents', emoji: '👵', label: 'My grandparents (Ông Bà)', shareLine: 'to talk with Ông and Bà', person: 'Ông and Bà' },
    { id: 'partner', emoji: '💞', label: 'My partner and their family', shareLine: 'for my partner and their family', person: 'your partner’s family' },
    { id: 'friends', emoji: '☕', label: 'Vietnamese friends', shareLine: 'to chat with my Vietnamese friends', person: 'your Vietnamese friends' },
    { id: 'trip', emoji: '✈️', label: 'A trip to Vietnam', shareLine: 'for my trip to Vietnam', person: 'someone Vietnamese' },
    { id: 'roots', emoji: '🌱', label: 'Reconnecting with my roots', shareLine: 'to reconnect with my roots', person: 'your family' },
  ],
  reminders: [
    'Ăn cơm chưa? Mít saved you a 3-minute lesson. 🍚',
    'Đi thôi, {name}! One quick lesson and today is done.',
    'Mít is curled up next to your next lesson. Got 3 minutes? 🐱',
    'A little Vietnamese today, a big smile from your family tomorrow.',
    'Chào {name}! One new phrase is waiting for you.',
    'Your family’s words are waiting. Mít is ready when you are.',
    'Three minutes, one phrase, zero pressure. Đi thôi!',
  ],
  cheers: ['Giỏi quá! Great job!', 'Đúng rồi! That’s right!', 'Hay quá! Nice one!', 'Tuyệt vời! Amazing!', 'Chính xác! Exactly!'],
  encouragements: [
    'Không sao đâu! You’ve got this.',
    'Gần đúng rồi! So close.',
    'Từ từ thôi. Take a breath and try again.',
    'Mistakes help you remember. Cố lên!',
    'Tones are tricky for everyone. Keep going!',
  ],
  lessonComplete: [
    'Xong rồi! Lesson done!',
    'Giỏi quá! Now go use it for real.',
    'Đi thôi! On to the next stop.',
    'Hay quá! Your family is going to love this.',
    'Tuyệt vời! One step closer to a real conversation.',
  ],
};
