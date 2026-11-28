/**
 * Hangul lab content (plain data for native-speaker review).
 * `sample` is the syllable spoken for a letter: consonants with ㅏ, vowels with a silent ㅇ,
 * so learners hear the letter's sound rather than its name.
 */

export interface Letter {
  jamo: string;
  /** Revised Romanization of the sound, e.g. "g / k" (start / bottom of a block). */
  roman: string;
  /** Syllable spoken aloud, e.g. "가". */
  sample: string;
  sampleRoman: string;
  /** One-line sound tip for English speakers. */
  tip: string;
  /** A common word with this letter. */
  word: { text: string; roman: string; meaning: string };
}

export const VOWELS: Letter[] = [
  { jamo: 'ㅏ', roman: 'a', sample: '아', sampleRoman: 'a', tip: 'Like the “a” in “father”.', word: { text: '바나나', roman: 'banana', meaning: 'Banana' } },
  { jamo: 'ㅓ', roman: 'eo', sample: '어', sampleRoman: 'eo', tip: 'Like the “u” in “up”, with a relaxed, open mouth.', word: { text: '거기', roman: 'geogi', meaning: 'There' } },
  { jamo: 'ㅗ', roman: 'o', sample: '오', sampleRoman: 'o', tip: 'Like the “o” in “go”, lips rounded, no “w” at the end.', word: { text: '오이', roman: 'oi', meaning: 'Cucumber' } },
  { jamo: 'ㅜ', roman: 'u', sample: '우', sampleRoman: 'u', tip: 'Like the “oo” in “moon”.', word: { text: '우유', roman: 'uyu', meaning: 'Milk' } },
  { jamo: 'ㅡ', roman: 'eu', sample: '으', sampleRoman: 'eu', tip: 'Say “oo”, then spread your lips into a smile.', word: { text: '음악', roman: 'eumak', meaning: 'Music' } },
  { jamo: 'ㅣ', roman: 'i', sample: '이', sampleRoman: 'i', tip: 'Like the “ee” in “see”.', word: { text: '김치', roman: 'gimchi', meaning: 'Kimchi' } },
  { jamo: 'ㅐ', roman: 'ae', sample: '애', sampleRoman: 'ae', tip: 'Like the “e” in “bed”. Most people say ㅐ and ㅔ the same.', word: { text: '개', roman: 'gae', meaning: 'Dog' } },
  { jamo: 'ㅔ', roman: 'e', sample: '에', sampleRoman: 'e', tip: 'Like the “e” in “bed”, the same as ㅐ for most speakers.', word: { text: '네', roman: 'ne', meaning: 'Yes' } },
  { jamo: 'ㅑ', roman: 'ya', sample: '야', sampleRoman: 'ya', tip: 'ㅏ with a “y” in front. The extra stroke adds the y.', word: { text: '야구', roman: 'yagu', meaning: 'Baseball' } },
  { jamo: 'ㅕ', roman: 'yeo', sample: '여', sampleRoman: 'yeo', tip: 'ㅓ with a “y” in front.', word: { text: '여기', roman: 'yeogi', meaning: 'Here' } },
  { jamo: 'ㅛ', roman: 'yo', sample: '요', sampleRoman: 'yo', tip: 'ㅗ with a “y” in front.', word: { text: '요리', roman: 'yori', meaning: 'Cooking' } },
  { jamo: 'ㅠ', roman: 'yu', sample: '유', sampleRoman: 'yu', tip: 'ㅜ with a “y” in front, like “you”.', word: { text: '유자', roman: 'yuja', meaning: 'Yuja citrus' } },
  { jamo: 'ㅘ', roman: 'wa', sample: '와', sampleRoman: 'wa', tip: 'ㅗ and ㅏ glide together into “wa”.', word: { text: '와', roman: 'wa', meaning: 'Wow!' } },
  { jamo: 'ㅝ', roman: 'wo', sample: '워', sampleRoman: 'wo', tip: 'ㅜ and ㅓ glide together into “wo”.', word: { text: '뭐', roman: 'mwo', meaning: 'What' } },
];

export const CONSONANTS: Letter[] = [
  { jamo: 'ㄱ', roman: 'g / k', sample: '가', sampleRoman: 'ga', tip: 'Between g and k. At the bottom of a block, a quiet k.', word: { text: '가자', roman: 'gaja', meaning: 'Let’s go!' } },
  { jamo: 'ㄴ', roman: 'n', sample: '나', sampleRoman: 'na', tip: 'Like n.', word: { text: '나무', roman: 'namu', meaning: 'Tree' } },
  { jamo: 'ㄷ', roman: 'd / t', sample: '다', sampleRoman: 'da', tip: 'Between d and t. At the bottom, a quiet t.', word: { text: '대박', roman: 'daebak', meaning: 'Awesome!' } },
  { jamo: 'ㄹ', roman: 'r / l', sample: '라', sampleRoman: 'ra', tip: 'A light flap, like the “tt” in an American “butter”. At the bottom, l.', word: { text: '라면', roman: 'ramyeon', meaning: 'Ramyeon noodles' } },
  { jamo: 'ㅁ', roman: 'm', sample: '마', sampleRoman: 'ma', tip: 'Like m.', word: { text: '물', roman: 'mul', meaning: 'Water' } },
  { jamo: 'ㅂ', roman: 'b / p', sample: '바', sampleRoman: 'ba', tip: 'Between b and p. At the bottom, a quiet p.', word: { text: '밥', roman: 'bap', meaning: 'Rice, a meal' } },
  { jamo: 'ㅅ', roman: 's', sample: '사', sampleRoman: 'sa', tip: 'Like s. Before ㅣ it sounds like “sh”: 시 (si).', word: { text: '사랑', roman: 'sarang', meaning: 'Love' } },
  { jamo: 'ㅇ', roman: 'silent / ng', sample: '아', sampleRoman: 'a', tip: 'Silent at the start of a block. At the bottom it says “ng”, as in 강 (gang).', word: { text: '아이', roman: 'ai', meaning: 'Child' } },
  { jamo: 'ㅈ', roman: 'j', sample: '자', sampleRoman: 'ja', tip: 'Between j and ch.', word: { text: '진짜', roman: 'jinjja', meaning: 'Really' } },
  { jamo: 'ㅊ', roman: 'ch', sample: '차', sampleRoman: 'cha', tip: 'ch with a puff of air.', word: { text: '치킨', roman: 'chikin', meaning: 'Fried chicken' } },
  { jamo: 'ㅋ', roman: 'k', sample: '카', sampleRoman: 'ka', tip: 'k with a puff of air. Hold a hand in front of your mouth to feel it.', word: { text: '커피', roman: 'keopi', meaning: 'Coffee' } },
  { jamo: 'ㅌ', roman: 't', sample: '타', sampleRoman: 'ta', tip: 't with a puff of air.', word: { text: '토끼', roman: 'tokki', meaning: 'Rabbit' } },
  { jamo: 'ㅍ', roman: 'p', sample: '파', sampleRoman: 'pa', tip: 'p with a puff of air.', word: { text: '팬', roman: 'paen', meaning: 'Fan' } },
  { jamo: 'ㅎ', roman: 'h', sample: '하', sampleRoman: 'ha', tip: 'Like h.', word: { text: '한국', roman: 'hanguk', meaning: 'Korea' } },
];

export const TENSE: Letter[] = [
  { jamo: 'ㄲ', roman: 'kk', sample: '까', sampleRoman: 'kka', tip: 'A tense k with no puff, like the k in “sky”.', word: { text: '까치', roman: 'kkachi', meaning: 'Magpie' } },
  { jamo: 'ㄸ', roman: 'tt', sample: '따', sampleRoman: 'tta', tip: 'A tense t with no puff, like the t in “stay”.', word: { text: '떡', roman: 'tteok', meaning: 'Rice cake' } },
  { jamo: 'ㅃ', roman: 'pp', sample: '빠', sampleRoman: 'ppa', tip: 'A tense p with no puff, like the p in “spy”.', word: { text: '빵', roman: 'ppang', meaning: 'Bread' } },
  { jamo: 'ㅆ', roman: 'ss', sample: '싸', sampleRoman: 'ssa', tip: 'A sharp, hissing s.', word: { text: '싸요', roman: 'ssayo', meaning: 'It’s cheap' } },
  { jamo: 'ㅉ', roman: 'jj', sample: '짜', sampleRoman: 'jja', tip: 'A tense j: tight, short and with no puff.', word: { text: '짜요', roman: 'jjayo', meaning: 'It’s salty' } },
];

export interface BuildRound {
  /** Block to build from its sound. */
  target: string;
  roman: string;
  /** A word that uses it, revealed after the round. */
  word: { text: string; roman: string; meaning: string };
  level: 1 | 2 | 3;
}

/** Level 1: consonant + vowel. Level 2: with a bottom consonant. Level 3: tense consonants. */
export const BUILD_ROUNDS: BuildRound[] = [
  { level: 1, target: '가', roman: 'ga', word: { text: '가자', roman: 'gaja', meaning: 'Let’s go!' } },
  { level: 1, target: '나', roman: 'na', word: { text: '나무', roman: 'namu', meaning: 'Tree' } },
  { level: 1, target: '네', roman: 'ne', word: { text: '네', roman: 'ne', meaning: 'Yes' } },
  { level: 1, target: '고', roman: 'go', word: { text: '고마워', roman: 'gomawo', meaning: 'Thanks' } },
  { level: 1, target: '우', roman: 'u', word: { text: '우유', roman: 'uyu', meaning: 'Milk' } },
  { level: 1, target: '비', roman: 'bi', word: { text: '비', roman: 'bi', meaning: 'Rain' } },
  { level: 1, target: '사', roman: 'sa', word: { text: '사랑', roman: 'sarang', meaning: 'Love' } },
  { level: 1, target: '커', roman: 'keo', word: { text: '커피', roman: 'keopi', meaning: 'Coffee' } },
  { level: 1, target: '대', roman: 'dae', word: { text: '대박', roman: 'daebak', meaning: 'Awesome!' } },
  { level: 1, target: '요', roman: 'yo', word: { text: '요리', roman: 'yori', meaning: 'Cooking' } },
  { level: 1, target: '하', roman: 'ha', word: { text: '하나', roman: 'hana', meaning: 'One' } },
  { level: 1, target: '차', roman: 'cha', word: { text: '차', roman: 'cha', meaning: 'Tea' } },
  { level: 2, target: '한', roman: 'han', word: { text: '한국', roman: 'hanguk', meaning: 'Korea' } },
  { level: 2, target: '국', roman: 'guk', word: { text: '한국', roman: 'hanguk', meaning: 'Korea' } },
  { level: 2, target: '밥', roman: 'bap', word: { text: '밥', roman: 'bap', meaning: 'Rice, a meal' } },
  { level: 2, target: '물', roman: 'mul', word: { text: '물', roman: 'mul', meaning: 'Water' } },
  { level: 2, target: '맛', roman: 'mat', word: { text: '맛있어요', roman: 'masisseoyo', meaning: 'It’s delicious' } },
  { level: 2, target: '강', roman: 'gang', word: { text: '한강', roman: 'Hangang', meaning: 'The Han River' } },
  { level: 2, target: '산', roman: 'san', word: { text: '산', roman: 'san', meaning: 'Mountain' } },
  { level: 2, target: '김', roman: 'gim', word: { text: '김치', roman: 'gimchi', meaning: 'Kimchi' } },
  { level: 2, target: '말', roman: 'mal', word: { text: '말', roman: 'mal', meaning: 'Words, speech' } },
  { level: 2, target: '역', roman: 'yeok', word: { text: '지하철역', roman: 'jihacheollyeok', meaning: 'Subway station' } },
  { level: 2, target: '문', roman: 'mun', word: { text: '문', roman: 'mun', meaning: 'Door' } },
  { level: 2, target: '곰', roman: 'gom', word: { text: '곰', roman: 'gom', meaning: 'Bear' } },
  { level: 3, target: '빵', roman: 'ppang', word: { text: '빵', roman: 'ppang', meaning: 'Bread' } },
  { level: 3, target: '떡', roman: 'tteok', word: { text: '떡볶이', roman: 'tteokbokki', meaning: 'Spicy rice cakes' } },
  { level: 3, target: '짜', roman: 'jja', word: { text: '진짜', roman: 'jinjja', meaning: 'Really' } },
  { level: 3, target: '또', roman: 'tto', word: { text: '또 만나요', roman: 'tto mannayo', meaning: 'See you again' } },
  { level: 3, target: '까', roman: 'kka', word: { text: '까치', roman: 'kkachi', meaning: 'Magpie' } },
];
