/**
 * Data for the Verb builder practice tool. Pure data, for native-speaker review.
 *
 * Forms use a small markup so the tool can color each piece:
 *   <um>  <mag>  <nag>  <mag->  = the affix
 *   [ka]  [a]   [te-]          = the repeated first syllable
 *   everything else            = the root
 * Strip the markup to get the plain word: "[k]<um>[a]kain" → "kumakain".
 */

export type Aspect = 'completed' | 'ongoing' | 'contemplated';

export interface Verb {
  root: string;
  /** English verb, e.g. "eat". */
  meaning: string;
  affix: 'um' | 'mag';
  /** An English verb used the Taglish way. */
  taglish?: boolean;
  /** mag- verbs only: the basic form ("to cook", also used for commands). */
  basic?: string;
  completed: string;
  ongoing: string;
  contemplated: string;
  /** English for each aspect, e.g. ate / is eating / will eat. */
  gloss: { basic?: string; completed: string; ongoing: string; contemplated: string };
}

export const VERBS: Verb[] = [
  // -um- verbs
  { root: 'kain', meaning: 'eat', affix: 'um', completed: 'k<um>ain', ongoing: '[k]<um>[a]kain', contemplated: '[ka]kain', gloss: { completed: 'ate', ongoing: 'is eating', contemplated: 'will eat' } },
  { root: 'inom', meaning: 'drink', affix: 'um', completed: '<um>inom', ongoing: '<um>[i]inom', contemplated: '[i]inom', gloss: { completed: 'drank', ongoing: 'is drinking', contemplated: 'will drink' } },
  { root: 'alis', meaning: 'leave', affix: 'um', completed: '<um>alis', ongoing: '<um>[a]alis', contemplated: '[a]alis', gloss: { completed: 'left', ongoing: 'is leaving', contemplated: 'will leave' } },
  { root: 'punta', meaning: 'go', affix: 'um', completed: 'p<um>unta', ongoing: '[p]<um>[u]punta', contemplated: '[pu]punta', gloss: { completed: 'went', ongoing: 'is going', contemplated: 'will go' } },
  { root: 'uwi', meaning: 'go home', affix: 'um', completed: '<um>uwi', ongoing: '<um>[u]uwi', contemplated: '[u]uwi', gloss: { completed: 'went home', ongoing: 'is going home', contemplated: 'will go home' } },
  { root: 'bili', meaning: 'buy', affix: 'um', completed: 'b<um>ili', ongoing: '[b]<um>[i]bili', contemplated: '[bi]bili', gloss: { completed: 'bought', ongoing: 'is buying', contemplated: 'will buy' } },
  { root: 'balik', meaning: 'come back', affix: 'um', completed: 'b<um>alik', ongoing: '[b]<um>[a]balik', contemplated: '[ba]balik', gloss: { completed: 'came back', ongoing: 'is coming back', contemplated: 'will come back' } },
  { root: 'tawag', meaning: 'call', affix: 'um', completed: 't<um>awag', ongoing: '[t]<um>[a]tawag', contemplated: '[ta]tawag', gloss: { completed: 'called', ongoing: 'is calling', contemplated: 'will call' } },
  { root: 'kanta', meaning: 'sing', affix: 'um', completed: 'k<um>anta', ongoing: '[k]<um>[a]kanta', contemplated: '[ka]kanta', gloss: { completed: 'sang', ongoing: 'is singing', contemplated: 'will sing' } },
  // mag- verbs
  { root: 'luto', meaning: 'cook', affix: 'mag', basic: '<mag>luto', completed: '<nag>luto', ongoing: '<nag>[lu]luto', contemplated: '<mag>[lu]luto', gloss: { basic: 'to cook', completed: 'cooked', ongoing: 'is cooking', contemplated: 'will cook' } },
  { root: 'aral', meaning: 'study', affix: 'mag', basic: '<mag->aral', completed: '<nag->aral', ongoing: '<nag->[a]aral', contemplated: '<mag->[a]aral', gloss: { basic: 'to study', completed: 'studied', ongoing: 'is studying', contemplated: 'will study' } },
  { root: 'linis', meaning: 'clean', affix: 'mag', basic: '<mag>linis', completed: '<nag>linis', ongoing: '<nag>[li]linis', contemplated: '<mag>[li]linis', gloss: { basic: 'to clean', completed: 'cleaned', ongoing: 'is cleaning', contemplated: 'will clean' } },
  { root: 'laro', meaning: 'play', affix: 'mag', basic: '<mag>laro', completed: '<nag>laro', ongoing: '<nag>[la]laro', contemplated: '<mag>[la]laro', gloss: { basic: 'to play', completed: 'played', ongoing: 'is playing', contemplated: 'will play' } },
  { root: 'trabaho', meaning: 'work', affix: 'mag', basic: '<mag>trabaho', completed: '<nag>trabaho', ongoing: '<nag>[ta]trabaho', contemplated: '<mag>[ta]trabaho', gloss: { basic: 'to work', completed: 'worked', ongoing: 'is working', contemplated: 'will work' } },
  { root: 'hugas', meaning: 'wash', affix: 'mag', basic: '<mag>hugas', completed: '<nag>hugas', ongoing: '<nag>[hu]hugas', contemplated: '<mag>[hu]hugas', gloss: { basic: 'to wash', completed: 'washed', ongoing: 'is washing', contemplated: 'will wash' } },
  { root: 'ingat', meaning: 'take care', affix: 'mag', basic: '<mag->ingat', completed: '<nag->ingat', ongoing: '<nag->[i]ingat', contemplated: '<mag->[i]ingat', gloss: { basic: 'to take care', completed: 'took care', ongoing: 'is taking care', contemplated: 'will take care' } },
  { root: 'text', meaning: 'text', affix: 'mag', taglish: true, basic: '<mag->text', completed: '<nag->text', ongoing: '<nag>[te-]text', contemplated: '<mag>[te-]text', gloss: { basic: 'to text', completed: 'texted', ongoing: 'is texting', contemplated: 'will text' } },
  { root: 'drive', meaning: 'drive', affix: 'mag', taglish: true, basic: '<mag->drive', completed: '<nag->drive', ongoing: '<nag>[da-]drive', contemplated: '<mag>[da-]drive', gloss: { basic: 'to drive', completed: 'drove', ongoing: 'is driving', contemplated: 'will drive' } },
];

/** Quiz sentences: pick the aspect that fits the time word. */
export interface VerbDrill {
  root: string;
  aspect: Aspect;
  /** Text before the blank ("" when the verb starts the sentence). */
  before: string;
  after: string;
  translation: string;
  /** The clue that gives the aspect away. */
  cue: string;
}

export const DRILLS: VerbDrill[] = [
  { root: 'kain', aspect: 'completed', before: '', after: ' na ako.', translation: 'I already ate.', cue: 'na = already' },
  { root: 'kain', aspect: 'ongoing', before: '', after: ' si Lola ngayon.', translation: 'Lola is eating now.', cue: 'ngayon = now' },
  { root: 'kain', aspect: 'contemplated', before: '', after: ' tayo mamaya.', translation: 'We’ll eat later.', cue: 'mamaya = later' },
  { root: 'luto', aspect: 'completed', before: '', after: ' si Lola ng adobo kahapon.', translation: 'Lola cooked adobo yesterday.', cue: 'kahapon = yesterday' },
  { root: 'luto', aspect: 'ongoing', before: '', after: ' si Tito ng sinigang ngayon.', translation: 'Tito is cooking sinigang now.', cue: 'ngayon = now' },
  { root: 'luto', aspect: 'contemplated', before: '', after: ' ako bukas.', translation: 'I’ll cook tomorrow.', cue: 'bukas = tomorrow' },
  { root: 'aral', aspect: 'ongoing', before: '', after: ' ako ng Tagalog ngayon.', translation: 'I’m studying Tagalog now.', cue: 'ngayon = now' },
  { root: 'punta', aspect: 'contemplated', before: '', after: ' kami sa Pilipinas sa Disyembre.', translation: 'We’re going to the Philippines in December.', cue: 'sa Disyembre = in December (still ahead)' },
  { root: 'uwi', aspect: 'completed', before: '', after: ' na si Kuya.', translation: 'Kuya already went home.', cue: 'na = already' },
  { root: 'bili', aspect: 'contemplated', before: '', after: ' ako ng mangga bukas.', translation: 'I’ll buy mangoes tomorrow.', cue: 'bukas = tomorrow' },
  { root: 'text', aspect: 'ongoing', before: '', after: ' si Tita ngayon.', translation: 'Tita is texting right now.', cue: 'ngayon = now' },
  { root: 'tawag', aspect: 'completed', before: '', after: ' si Mama kahapon.', translation: 'Mom called yesterday.', cue: 'kahapon = yesterday' },
  { root: 'inom', aspect: 'ongoing', before: '', after: ' si Lolo ng kape ngayon.', translation: 'Lolo is drinking coffee now.', cue: 'ngayon = now' },
  { root: 'alis', aspect: 'completed', before: '', after: ' na si Tito.', translation: 'Tito already left.', cue: 'na = already' },
  { root: 'linis', aspect: 'completed', before: '', after: ' ako ng kuwarto ko kahapon.', translation: 'I cleaned my room yesterday.', cue: 'kahapon = yesterday' },
  { root: 'trabaho', aspect: 'ongoing', before: '', after: ' si Ate sa ospital.', translation: 'Ate works at a hospital.', cue: 'a habit: the ongoing form also means “usually does”' },
  { root: 'balik', aspect: 'contemplated', before: '', after: ' ako sa Pasko.', translation: 'I’ll come back at Christmas.', cue: 'sa Pasko = at Christmas (still ahead)' },
  { root: 'laro', aspect: 'ongoing', before: '', after: ' ang mga bata sa labas.', translation: 'The kids are playing outside.', cue: 'happening right now' },
];

export const ASPECTS: { key: Aspect; label: string; plain: string }[] = [
  { key: 'completed', label: 'Completed', plain: 'it happened' },
  { key: 'ongoing', label: 'Ongoing', plain: 'it’s happening, or happens often' },
  { key: 'contemplated', label: 'Contemplated', plain: 'it will happen' },
];

export const RULES = {
  um: [
    'Put -um- before the first vowel of the root: k + um + ain = kumain. If the root starts with a vowel, um- goes in front: uminom.',
    'Completed: the -um- form. kumain = ate.',
    'Ongoing: -um- plus the first syllable repeated. kumakain = is eating.',
    'Contemplated: repeat the first syllable, no -um-. kakain = will eat.',
    '“To eat” and commands look like the completed form: Kumain ka! (Eat!)',
  ],
  mag: [
    'Basic form: mag- + root. magluto = to cook (also a command: Magluto ka!).',
    'Completed: nag- + root. nagluto = cooked.',
    'Ongoing: nag- plus the first syllable repeated. nagluluto = is cooking.',
    'Contemplated: mag- plus the first syllable repeated. magluluto = will cook.',
    'English verbs work the same way in Taglish: mag-text, nag-text, nagte-text, magte-text.',
  ],
};
