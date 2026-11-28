import { TONE_CHART, TONE_GLOSSES, type ToneId } from '../course/tones';

const ORDER: ToneId[] = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'];

/** Which tone a syllable carries, read from its combining tone mark. */
export function toneOf(syllable: string): ToneId {
  const d = syllable.normalize('NFD');
  if (d.includes('̀')) return 'huyen';
  if (d.includes('́')) return 'sac';
  if (d.includes('̉')) return 'hoi';
  if (d.includes('̃')) return 'nga';
  if (d.includes('̣')) return 'nang';
  return 'ngang';
}

/** Sorts syllables into the usual teaching order of the tones. */
export function byToneOrder(syllables: string[]): string[] {
  return [...syllables].sort((a, b) => ORDER.indexOf(toneOf(a)) - ORDER.indexOf(toneOf(b)));
}

/** The tone's Vietnamese name, e.g. "sắc". */
export function toneName(id: ToneId): string {
  return TONE_CHART.find((t) => t.id === id)?.name ?? id;
}

/** Short English gloss of a syllable from the tone glossary. */
export function glossOf(syllable: string): string | undefined {
  return TONE_GLOSSES[syllable.normalize('NFC')];
}
