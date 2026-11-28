/**
 * Hangul helpers: build and split syllable blocks with Unicode arithmetic.
 *
 * A precomposed block is 0xAC00 + (initial * 21 + medial) * 28 + final,
 * where final 0 means "no bottom consonant". Tiles use compatibility jamo (ㄱ, ㅏ...).
 */

/** The 19 consonants that can start a block, in Unicode order. */
export const INITIALS = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] as const;

/** The 21 vowels, in Unicode order. */
export const MEDIALS = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'] as const;

/** The 27 bottom consonants plus "none" at index 0, in Unicode order. */
export const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] as const;

const BASE = 0xac00;
const LAST = 0xd7a3;

export interface Parts {
  initial: string;
  medial: string;
  /** '' when the block has no bottom consonant. */
  final: string;
}

/** Joins jamo into one block, e.g. compose('ㅎ', 'ㅏ', 'ㄴ') === '한'. Returns null if they can't form a block. */
export function compose(initial: string, medial: string, final = ''): string | null {
  const i = (INITIALS as readonly string[]).indexOf(initial);
  const m = (MEDIALS as readonly string[]).indexOf(medial);
  const f = (FINALS as readonly string[]).indexOf(final);
  if (i < 0 || m < 0 || f < 0) return null;
  return String.fromCharCode(BASE + (i * 21 + m) * 28 + f);
}

/** Splits a block, e.g. decompose('한') → { initial: 'ㅎ', medial: 'ㅏ', final: 'ㄴ' }. */
export function decompose(block: string): Parts | null {
  const code = block.charCodeAt(0);
  if (!(code >= BASE && code <= LAST)) return null;
  const n = code - BASE;
  return {
    initial: INITIALS[Math.floor(n / 588)],
    medial: MEDIALS[Math.floor((n % 588) / 28)],
    final: FINALS[n % 28],
  };
}

/** Jamo pieces in reading order, e.g. '한' → ['ㅎ', 'ㅏ', 'ㄴ']. */
export function pieces(block: string): string[] {
  const p = decompose(block);
  if (!p) return [];
  return [p.initial, p.medial, ...(p.final ? [p.final] : [])];
}

/** "ㅎ + ㅏ + ㄴ = 한" */
export function formula(block: string): string {
  const ps = pieces(block);
  return ps.length ? `${ps.join(' + ')} = ${block}` : block;
}

export const isVowel = (j: string) => (MEDIALS as readonly string[]).includes(j);
export const isConsonant = (j: string) => !isVowel(j) && ((INITIALS as readonly string[]).includes(j) || (FINALS as readonly string[]).includes(j)) && j !== '';
export const canStart = (j: string) => (INITIALS as readonly string[]).includes(j);
export const canEnd = (j: string) => j !== '' && (FINALS as readonly string[]).includes(j);

/** Small seeded random generator (mulberry32), so a lesson's tiles don't jump around between renders. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(arr: T[], rand: () => number): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Look-alike and sound-alike letters, so wrong tiles teach something. */
const LOOKALIKES: Record<string, string[]> = {
  ㄱ: ['ㅋ', 'ㄲ', 'ㄴ'],
  ㄲ: ['ㄱ', 'ㅋ'],
  ㄴ: ['ㄷ', 'ㅁ', 'ㄹ'],
  ㄷ: ['ㅌ', 'ㄸ', 'ㄴ'],
  ㄸ: ['ㄷ', 'ㅌ'],
  ㄹ: ['ㄴ', 'ㄷ'],
  ㅁ: ['ㅂ', 'ㄴ', 'ㅇ'],
  ㅂ: ['ㅍ', 'ㅃ', 'ㅁ'],
  ㅃ: ['ㅂ', 'ㅍ'],
  ㅅ: ['ㅆ', 'ㅈ', 'ㅊ'],
  ㅆ: ['ㅅ', 'ㅉ'],
  ㅇ: ['ㅎ', 'ㅁ'],
  ㅈ: ['ㅊ', 'ㅉ', 'ㅅ'],
  ㅉ: ['ㅈ', 'ㅊ'],
  ㅊ: ['ㅈ', 'ㅉ'],
  ㅋ: ['ㄱ', 'ㄲ'],
  ㅌ: ['ㄷ', 'ㄸ'],
  ㅍ: ['ㅂ', 'ㅃ'],
  ㅎ: ['ㅇ', 'ㅊ'],
  ㅏ: ['ㅓ', 'ㅑ'],
  ㅓ: ['ㅏ', 'ㅕ', 'ㅗ'],
  ㅗ: ['ㅜ', 'ㅛ', 'ㅓ'],
  ㅜ: ['ㅗ', 'ㅠ', 'ㅡ'],
  ㅡ: ['ㅜ', 'ㅣ'],
  ㅣ: ['ㅡ', 'ㅏ'],
  ㅐ: ['ㅔ', 'ㅏ'],
  ㅔ: ['ㅐ', 'ㅓ'],
  ㅑ: ['ㅏ', 'ㅕ'],
  ㅕ: ['ㅓ', 'ㅑ'],
  ㅛ: ['ㅗ', 'ㅠ'],
  ㅠ: ['ㅜ', 'ㅛ'],
  ㅘ: ['ㅝ', 'ㅏ'],
  ㅝ: ['ㅘ', 'ㅓ'],
  ㅚ: ['ㅟ', 'ㅗ'],
  ㅟ: ['ㅚ', 'ㅜ'],
  ㅢ: ['ㅡ', 'ㅣ'],
};

/** Picks `n` wrong tiles for a block: look-alikes first, never a piece of the block itself. */
export function autoDistractors(block: string, n = 3): string[] {
  const ps = pieces(block);
  const rand = seededRandom(block.charCodeAt(0) || 1);
  const out: string[] = [];
  const add = (j: string | undefined) => {
    if (j && !ps.includes(j) && !out.includes(j) && out.length < n) out.push(j);
  };
  // One look-alike for each piece, then more until we have n.
  for (const p of ps) add(shuffled(LOOKALIKES[p] ?? [], rand)[0]);
  for (const p of ps) for (const j of shuffled(LOOKALIKES[p] ?? [], rand)) add(j);
  for (const j of shuffled(['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ', 'ㅏ', 'ㅗ', 'ㅣ'], rand)) add(j);
  return out;
}
