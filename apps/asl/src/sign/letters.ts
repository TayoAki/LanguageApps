/**
 * ASL manual alphabet drawings (A to Z).
 * Source: wpclipart.com via Wikimedia Commons, "File:Sign language A.svg" ... "File:Sign language Z.svg",
 * released into the public domain (PD-author). PNG renders from Wikimedia's thumbnail service.
 * Like most printed charts, G, H, P and Q are drawn pointing sideways or down, and J and Z show their movement.
 */
export const LETTER_IMAGES: Record<string, number> = {
  A: require('../../assets/fingerspelling/a.png'),
  B: require('../../assets/fingerspelling/b.png'),
  C: require('../../assets/fingerspelling/c.png'),
  D: require('../../assets/fingerspelling/d.png'),
  E: require('../../assets/fingerspelling/e.png'),
  F: require('../../assets/fingerspelling/f.png'),
  G: require('../../assets/fingerspelling/g.png'),
  H: require('../../assets/fingerspelling/h.png'),
  I: require('../../assets/fingerspelling/i.png'),
  J: require('../../assets/fingerspelling/j.png'),
  K: require('../../assets/fingerspelling/k.png'),
  L: require('../../assets/fingerspelling/l.png'),
  M: require('../../assets/fingerspelling/m.png'),
  N: require('../../assets/fingerspelling/n.png'),
  O: require('../../assets/fingerspelling/o.png'),
  P: require('../../assets/fingerspelling/p.png'),
  Q: require('../../assets/fingerspelling/q.png'),
  R: require('../../assets/fingerspelling/r.png'),
  S: require('../../assets/fingerspelling/s.png'),
  T: require('../../assets/fingerspelling/t.png'),
  U: require('../../assets/fingerspelling/u.png'),
  V: require('../../assets/fingerspelling/v.png'),
  W: require('../../assets/fingerspelling/w.png'),
  X: require('../../assets/fingerspelling/x.png'),
  Y: require('../../assets/fingerspelling/y.png'),
  Z: require('../../assets/fingerspelling/z.png'),
};

export const ALPHABET = Object.keys(LETTER_IMAGES);

/** One short, beginner-friendly description per letter (shown in the alphabet tool). */
export const LETTER_TIPS: Record<string, string> = {
  A: 'Fist, thumb resting against the side of your index finger.',
  B: 'Flat hand, fingers up and together, thumb folded across your palm.',
  C: 'Curve your hand into the shape of a C.',
  D: 'Index finger up; the other fingertips touch your thumb.',
  E: 'Fingertips curled down, resting on your thumb tucked below them.',
  F: 'Index finger and thumb touch; the other three fingers stand up.',
  G: 'Index finger and thumb point sideways, parallel.',
  H: 'Index and middle fingers point sideways, together.',
  I: 'Pinky up, the other fingers in a fist.',
  J: 'Make an I, then draw a J in the air with your pinky.',
  K: 'Index and middle fingers up in a V, thumb touching the middle finger.',
  L: 'Thumb and index finger make an L.',
  M: 'Thumb tucked under your first three fingers.',
  N: 'Thumb tucked under your first two fingers.',
  O: 'All fingertips curve to meet your thumb, making an O.',
  P: 'Like K, but pointing down.',
  Q: 'Like G, but pointing down.',
  R: 'Cross your index and middle fingers.',
  S: 'Fist, thumb across the front of your fingers.',
  T: 'Thumb tucked between your index and middle fingers.',
  U: 'Index and middle fingers up, together.',
  V: 'Index and middle fingers up, apart.',
  W: 'Index, middle and ring fingers up and spread.',
  X: 'Index finger hooked, the other fingers in a fist.',
  Y: 'Thumb and pinky out, the other fingers folded.',
  Z: 'Draw a Z in the air with your index finger.',
};

/** Letters A-Z from any text, uppercased. Everything else is dropped. */
export function lettersOf(word: string): string[] {
  return word
    .toUpperCase()
    .split('')
    .filter((c) => LETTER_IMAGES[c] !== undefined);
}

/** "SAM" -> "S-A-M", the usual way to write fingerspelling. */
export function spelled(word: string): string {
  return lettersOf(word).join('-');
}
