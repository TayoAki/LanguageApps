/**
 * Tone data for the `tone-pick` exercise and the Tone gym. Pure data, kept in one place for native review.
 *
 * Rules:
 * - Every syllable here is a real, correctly marked Vietnamese word, with a short English gloss.
 * - A set never contains both a hỏi (ả) and a ngã (ã) syllable: in Southern speech those two tones
 *   sound the same, so we never ask learners to tell them apart by ear.
 */

/** Data for one `tone-pick` exercise. */
export interface TonePickData {
  /** The syllable that is played. It must be one of `options`. */
  answer: string;
  /** Tone variants to choose from (2-5), including the answer. Each one needs a gloss below. */
  options: string[];
  /** Optional instruction, default "Which one do you hear?". */
  prompt?: string;
}

/** Short English glosses, shown after answering so learners see that tone changes meaning. */
export const TONE_GLOSSES: Record<string, string> = {
  // ma
  ma: 'ghost',
  má: 'Mom (South); cheek',
  mà: 'but',
  mả: 'grave',
  mã: 'horse; code',
  mạ: 'rice seedling',
  // chào
  chào: 'hello; to greet',
  cháo: 'rice porridge',
  chảo: 'frying pan',
  // ba
  ba: 'Dad (South); three',
  bà: 'Grandma',
  bả: 'she (Southern, casual)',
  // con
  con: 'child; I (to parents)',
  còn: 'and what about…; still',
  // mời
  mời: 'to invite',
  mới: 'new; just now',
  // no
  no: 'full (after eating)',
  nó: 'he, she, it (casual)',
  nỏ: 'crossbow',
  nọ: 'that, the other',
  // ngon
  ngon: 'delicious',
  ngón: 'finger, toe',
  ngọn: 'tip, top',
  // đũa
  đua: 'to race',
  đùa: 'to joke',
  đũa: 'chopsticks',
  // nhà
  nha: 'okay? (friendly, South)',
  nhà: 'house, home',
  // chờ
  chờ: 'to wait',
  chợ: 'market',
  chở: 'to give a ride',
  // trái
  trai: 'boy, male',
  trái: 'left; fruit (South)',
  trại: 'camp',
  trải: 'to spread out',
  // thương
  thương: 'to love, care for',
  thường: 'usually',
  thưởng: 'reward, bonus',
  thượng: 'upper, above',
  // nhớ
  nhớ: 'to miss; to remember',
  nhờ: 'to ask a favor',
  nhơ: 'stained, dirty',
  // năm
  năm: 'year; five',
  nắm: 'to grab',
  nằm: 'to lie down',
  // hai
  hai: 'two',
  hái: 'to pick (fruit)',
  hài: 'funny',
  hại: 'harm',
  // bảy
  bay: 'to fly',
  bày: 'to lay out',
  bảy: 'seven',
  // mắc
  mắc: 'expensive (South)',
  mặc: 'to wear',
  // tiền
  tiền: 'money',
  tiến: 'to move forward',
  tiện: 'convenient',
  tiễn: 'to see someone off',
  // mua
  mua: 'to buy',
  múa: 'to dance',
  mùa: 'season',
  // đâu
  đâu: 'where',
  đầu: 'head',
  đậu: 'bean',
  đấu: 'to compete',
  // bán
  bán: 'to sell',
  bàn: 'table',
  bạn: 'friend',
  bản: 'copy, version',
};

/** Sets of syllables that differ only by tone, for the Tone gym. */
export const TONE_SETS: string[][] = [
  ['ma', 'má', 'mà', 'mả', 'mạ'],
  ['chào', 'cháo', 'chảo'],
  ['ba', 'bà', 'bả'],
  ['con', 'còn'],
  ['mời', 'mới'],
  ['no', 'nó', 'nỏ', 'nọ'],
  ['ngon', 'ngón', 'ngọn'],
  ['đua', 'đùa', 'đũa'],
  ['nha', 'nhà'],
  ['chờ', 'chợ', 'chở'],
  ['trai', 'trái', 'trại', 'trải'],
  ['thương', 'thường', 'thưởng', 'thượng'],
  ['nhớ', 'nhờ', 'nhơ'],
  ['năm', 'nắm', 'nằm'],
  ['hai', 'hái', 'hài', 'hại'],
  ['bay', 'bày', 'bảy'],
  ['mắc', 'mặc'],
  ['tiền', 'tiến', 'tiện', 'tiễn'],
  ['mua', 'múa', 'mùa'],
  ['đâu', 'đầu', 'đậu', 'đấu'],
  ['bán', 'bàn', 'bạn', 'bản'],
];

/** The six tones in teaching order, with the "ma" example set used in the Tone gym chart. */
export const TONE_CHART: { id: ToneId; name: string; example: string; gloss: string; hint: string }[] = [
  { id: 'ngang', name: 'ngang', example: 'ma', gloss: 'ghost', hint: 'No mark. Flat and steady.' },
  { id: 'huyen', name: 'huyền', example: 'mà', gloss: 'but', hint: 'Falls gently, low and relaxed.' },
  { id: 'sac', name: 'sắc', example: 'má', gloss: 'Mom; cheek', hint: 'Rises sharply, like a question.' },
  { id: 'hoi', name: 'hỏi', example: 'mả', gloss: 'grave', hint: 'Dips, then comes back up.' },
  { id: 'nga', name: 'ngã', example: 'mã', gloss: 'horse; code', hint: 'Hanoi: rises with a catch. Saigon: sounds just like hỏi.' },
  { id: 'nang', name: 'nặng', example: 'mạ', gloss: 'rice seedling', hint: 'Low and heavy. Hanoi cuts it short; Saigon says it softer.' },
];

export type ToneId = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';
