/** Levels and word lists for the fingerspelling speed reader. Plain data. */
export interface SpeedLevel {
  id: number;
  title: string;
  subtitle: string;
  /** Milliseconds per letter. Conversational fingerspelling is faster still. */
  ms: number;
  words: string[];
}

export const SPEED_LEVELS: SpeedLevel[] = [
  {
    id: 1,
    title: 'Slow and steady',
    subtitle: 'Short names and words',
    ms: 1000,
    words: ['SAM', 'MIA', 'LEO', 'ANA', 'BEN', 'MAX', 'ZOE', 'EVA', 'AMY', 'TOM', 'KAI', 'JOE', 'ELI', 'IVY', 'GUS', 'DAN', 'CAT', 'DOG', 'BUS', 'SUN', 'HAT', 'CUP', 'BED', 'BOX', 'PIG', 'CAR', 'TOY', 'PEN'],
  },
  {
    id: 2,
    title: 'Easy does it',
    subtitle: 'Four-letter names and words',
    ms: 800,
    words: ['ANNA', 'NOAH', 'EMMA', 'LIAM', 'LILY', 'OWEN', 'RUBY', 'JADE', 'ROSA', 'OMAR', 'MILO', 'NINA', 'LUCA', 'ZARA', 'CAKE', 'MILK', 'BOOK', 'PARK', 'TACO', 'FISH', 'BIRD', 'SOUP', 'RAIN', 'SNOW', 'BLUE', 'FROG'],
  },
  {
    id: 3,
    title: 'Getting there',
    subtitle: 'Five letters, a little quicker',
    ms: 620,
    words: ['GRACE', 'DAVID', 'SARAH', 'ELENA', 'MARIA', 'JAMES', 'CHLOE', 'ETHAN', 'AARON', 'BELLA', 'PIZZA', 'APPLE', 'BREAD', 'LEMON', 'TIGER', 'ZEBRA', 'PANDA', 'BEACH', 'PHONE', 'CANDY'],
  },
  {
    id: 4,
    title: 'Quick hands',
    subtitle: 'Six letters, with double letters',
    ms: 470,
    words: ['OLIVIA', 'SOPHIA', 'DANIEL', 'HANNAH', 'JOSHUA', 'ISABEL', 'CARLOS', 'AMELIA', 'GARDEN', 'COFFEE', 'BANANA', 'CHEESE', 'ORANGE', 'YELLOW', 'PURPLE', 'MONKEY', 'RABBIT', 'TURTLE', 'PILLOW', 'SUMMER'],
  },
  {
    id: 5,
    title: 'Coffee-chat pace',
    subtitle: 'Longer words, closer to real conversation',
    ms: 330,
    words: ['MICHAEL', 'JASMINE', 'ANTHONY', 'GABRIEL', 'BRANDON', 'VANESSA', 'PATRICK', 'MORGAN', 'TAYLOR', 'JORDAN', 'CHICKEN', 'KITCHEN', 'BLANKET', 'PICNIC', 'DOCTOR', 'WINDOW', 'BUTTER', 'GUITAR', 'SCHOOL', 'ZIPPER'],
  },
];

/** Words per round. */
export const ROUND_LENGTH = 8;

/** How alike two words look when fingerspelled: same length, same first or last letter, shared letters. */
function similarity(a: string, b: string): number {
  let s = 0;
  if (a.length === b.length) s += 3;
  else if (Math.abs(a.length - b.length) === 1) s += 1;
  if (a[0] === b[0]) s += 2;
  if (a[a.length - 1] === b[b.length - 1]) s += 1;
  const set = new Set(a.split(''));
  for (const c of new Set(b.split(''))) if (set.has(c)) s += 0.5;
  return s;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick `n` words for a round. */
export function pickRound(level: SpeedLevel, n = ROUND_LENGTH): string[] {
  return shuffle(level.words).slice(0, n);
}

/** Four choices for a word: the word plus three look-alikes from the same level. */
export function choicesFor(word: string, level: SpeedLevel): string[] {
  const ranked = shuffle(level.words.filter((w) => w !== word)).sort((x, y) => similarity(word, y) - similarity(word, x));
  const picks = shuffle(ranked.slice(0, 6)).slice(0, 3);
  return shuffle([word, ...picks]);
}
