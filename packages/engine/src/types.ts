/**
 * The content + configuration contract between the shared engine and each language app.
 *
 * A language app supplies one `AppConfig`. Everything else (onboarding, lessons, streaks,
 * quests, sharing, reminders, settings) comes from the engine.
 */
import type { ComponentType, ReactNode } from 'react';

// ---------------------------------------------------------------------------
// Course content
// ---------------------------------------------------------------------------

/** One thing a learner learns: a word, a phrase, a sign or a letter. */
export interface Item {
  /** Unique across the whole course. kebab-case, e.g. "greet-hello". */
  id: string;
  /**
   * Target-language text exactly as a learner should read it.
   * ASL: an English gloss in caps, e.g. "THANK-YOU" (the sign itself is described in `sign`).
   */
  text: string;
  /** Natural English meaning, e.g. "Thank you". */
  meaning: string;
  /** Romanization or transliteration (Korean RR, Arabic Latin letters...). */
  roman?: string;
  /** One emoji used as a picture hint. Needed for picture-choice exercises. */
  emoji?: string;
  /** Short tip shown on the intro card and in feedback (max ~140 chars). */
  note?: string;
  /** Text to send to text-to-speech when it differs from `text`. `false` disables audio for this item. */
  say?: string | false;
  /** Word tiles for build exercises. Default: `text` split on spaces. */
  tokens?: string[];
  /** Other answers that also count as correct. */
  accept?: string[];
  /** How formal this is. Shown as a small tag. */
  register?: 'casual' | 'polite' | 'formal' | 'slang';
  /** ASL only: how to make the sign. */
  sign?: SignSpec;
  /** ASL only: letters to show with the manual alphabet. */
  fingerspell?: string;
  /**
   * Other ways people say this: regional words or accents, shown as "Also heard" on the intro card.
   * e.g. [{ label: 'Hanoi', text: 'vâng' }] in a Southern Vietnamese course.
   */
  variants?: { label: string; text: string; roman?: string; say?: string }[];
}

/** ASL: the parameters of a sign, written so a beginner can follow them. */
export interface SignSpec {
  /** e.g. "Flat hand (B), fingers together" */
  handshape: string;
  /** e.g. "Fingertips start at your chin" */
  location: string;
  /** e.g. "Move the hand forward and down toward the person" */
  movement: string;
  /** e.g. "Palm faces you" */
  palm?: string;
  /** Facial expression / non-manual markers, e.g. "Smile" */
  face?: string;
  /** Memory hook, e.g. "Like blowing a kiss of thanks" */
  memory?: string;
}

interface BaseExercise {
  /** Item ids this exercise practices (feeds spaced review and "try again"). */
  items?: string[];
  /** Explanation shown in the feedback sheet after answering. */
  explain?: string;
}

/** Pick one option. */
export interface ChoiceExercise extends BaseExercise {
  type: 'choice';
  /** Instruction, e.g. "Which one is polite?" */
  prompt: string;
  /** Big text on the card. */
  question?: string;
  questionRoman?: string;
  /** True when `question` is target-language text (font, direction, audio). */
  questionIsTarget?: boolean;
  /** Text spoken by the speaker button. */
  say?: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
  /** True when options are target-language text. */
  optionsAreTarget?: boolean;
  /** Render the question with `renderTarget` for this item id (e.g. an ASL sign card). */
  questionItem?: string;
  /** Item ids behind each option (same order), so options can use `renderTarget(item, 'compact')`. */
  optionItems?: string[];
}

/** Pick the picture that matches the target-language word. */
export interface PictureExercise extends BaseExercise {
  type: 'picture';
  prompt: string;
  /** Target-language text to match. */
  question: string;
  questionRoman?: string;
  say?: string;
  options: { emoji: string; label: string }[];
  answer: number;
  questionItem?: string;
}

/** Arrange word tiles into a sentence. */
export interface BuildExercise extends BaseExercise {
  type: 'build';
  prompt: string;
  /** Sentence to translate (usually English). */
  question: string;
  /** Correct tiles in order. */
  answer: string[];
  /** Extra wrong tiles. */
  distractors?: string[];
  /** Other accepted tile orders. */
  alternatives?: string[][];
  /** Tiles are target-language text (default true). */
  target?: boolean;
  say?: string;
}

/** Choose the word that fills the gap. */
export interface FillExercise extends BaseExercise {
  type: 'fill';
  prompt: string;
  before: string;
  after: string;
  /** English translation of the whole sentence. */
  translation?: string;
  options: string[];
  /** Romanization for each option (same order), shown under the script when romanization is on. */
  optionsRoman?: string[];
  answer: number;
  /** Full sentence for audio after answering. */
  say?: string;
}

/** Tap matching pairs. */
export interface MatchExercise extends BaseExercise {
  type: 'match';
  prompt?: string;
  /** [target text, English meaning] */
  pairs: [string, string][];
}

/** Listen, then pick what you heard. Spoken languages only. */
export interface ListenExercise extends BaseExercise {
  type: 'listen';
  prompt?: string;
  say: string;
  options: string[];
  answer: number;
}

export interface DialogueLine {
  speaker: 'them' | 'you';
  /** Speaker name shown above the bubble. */
  name?: string;
  /** Emoji avatar. */
  avatar?: string;
  /** Target text. On the blank line, use "___" where the gap goes. */
  text: string;
  roman?: string;
  meaning?: string;
  /** Exactly one line in a dialogue has the blank. */
  blank?: boolean;
}

/** A short real-life conversation with one gap to fill. */
export interface DialogueExercise extends BaseExercise {
  type: 'dialogue';
  /** Scene setup, e.g. "Your partner's mom offers you more food." */
  scene: string;
  lines: DialogueLine[];
  options: string[];
  /** Romanization for each option (same order), shown under the script when romanization is on. */
  optionsRoman?: string[];
  answer: number;
}

/**
 * Say it out loud (or sign it) yourself. Private and self-checked: nothing is recorded or uploaded,
 * and it never blocks progress. The generator adds one per lesson; you can also author it.
 */
export interface SpeakExercise extends BaseExercise {
  type: 'speak';
  /** Item id to practice. */
  item: string;
  /** Default: "Say it out loud" (or "Sign it yourself" for sign languages). */
  prompt?: string;
}

/** Language-specific exercise rendered by a component the app registers. */
export interface CustomExercise extends BaseExercise {
  type: 'custom';
  /** Key in `AppConfig.customExercises`. */
  kind: string;
  data: unknown;
}

export type Exercise =
  | ChoiceExercise
  | PictureExercise
  | BuildExercise
  | FillExercise
  | MatchExercise
  | ListenExercise
  | DialogueExercise
  | SpeakExercise
  | CustomExercise;

export interface Lesson {
  /** Unique across the course, e.g. "u1-l2". */
  id: string;
  /** Short title, e.g. "Say hi". */
  title: string;
  /**
   * What the learner can do after this lesson, written to finish the sentence
   * "I can now ___". Used on share cards. e.g. "greet my Lola the respectful way".
   */
  goal: string;
  /** 3-7 new items. */
  items: Item[];
  /** Ids of earlier items to recycle in this lesson. */
  review?: string[];
  /** Hand-written exercises mixed in with the generated ones. */
  exercises?: Exercise[];
  /** Use only the hand-written exercises. */
  authoredOnly?: boolean;
  /**
   * The real-world mission shown after the lesson: one phrase to use today with the learner's person.
   * The next day the app asks how it went, and a yes becomes a shareable "win card".
   */
  mission?: {
    /** Item id (from this lesson or earlier) the learner should use. */
    item: string;
    /** What to do, e.g. "Ask {person} if they've eaten yet." `{person}` is filled from the learner's motivation. */
    prompt: string;
  };
}

export interface GuideTip {
  title: string;
  body: string;
  examples?: { text: string; meaning: string; roman?: string }[];
}

export interface Unit {
  /** e.g. "u1" */
  id: string;
  /** e.g. "Meet the family" */
  title: string;
  /** Journey stop shown on the map, e.g. "Lola's kitchen" or "Hongdae, Seoul". */
  place: string;
  emoji: string;
  /** Hex accent color for this unit's card. */
  color: string;
  /** The unit guidebook. */
  guide: { intro: string; tips: GuideTip[] };
  lessons: Lesson[];
}

export interface Course {
  /** Language name in English, e.g. "Korean". */
  language: string;
  /** Language name in itself, e.g. "한국어". */
  nativeName: string;
  /** BCP-47 locale for text-to-speech, e.g. "ko-KR". `null` turns audio off (ASL). */
  speechLocale: string | null;
  /** Right-to-left target script (Arabic). */
  rtl?: boolean;
  /** Items carry `roman`; shows the romanization toggle in Settings. */
  hasRomanization?: boolean;
  /** Label for the toggle, e.g. "Romanization" or "Transliteration". */
  romanizationLabel?: string;
  /** Which variety the course teaches, shown on the welcome screen, e.g. "Southern Vietnamese (Saigon)". */
  variantLabel?: string;
  units: Unit[];
}

// ---------------------------------------------------------------------------
// Brand, copy and app-specific extensions
// ---------------------------------------------------------------------------

export type MascotMood = 'happy' | 'cheer' | 'think' | 'sad' | 'wave' | 'sleep';

export interface MascotProps {
  mood?: MascotMood;
  size?: number;
}

export interface Motivation {
  id: string;
  emoji: string;
  /** Option label in onboarding, answering "Who are you learning for?", e.g. "My Lola and Lolo". */
  label: string;
  /** Finishes "Learning Tagalog ___" on share cards, e.g. "to talk with Lola". */
  shareLine: string;
  /** Fills `{person}` in missions, e.g. "your Lola". */
  person: string;
  /**
   * How the learner addresses that person in the target language, e.g. "Má", "Lola", "Teta".
   * Fills `{title}` in missions; falls back to `person`.
   */
  title?: string;
}

export interface CopyConfig {
  /** The mascot's name, e.g. "Pip". */
  mascotName: string;
  /** Big greetings on the welcome screen, in the target language. */
  greetings: string[];
  /** Why are you learning? 4-7 options. */
  motivations: Motivation[];
  /** Daily reminder bodies in the mascot's voice. Kind, never guilt-tripping. `{streak}` and `{name}` are filled in. */
  reminders: string[];
  /** Short cheers after a correct answer, ideally in the target language with English, e.g. "잘했어요! Nice!" */
  cheers: string[];
  /** Gentle lines after a wrong answer. */
  encouragements: string[];
  /** Phrases the mascot says on the lesson-complete screen. */
  lessonComplete: string[];
}

export interface ThemeColors {
  /** Main brand color: primary buttons, active states. */
  primary: string;
  /** Darker shade of primary: button lip and pressed state. */
  primaryDark: string;
  /** Text/icon color on top of primary. */
  onPrimary: string;
  /** Secondary brand color. */
  secondary: string;
  /** Highlights: XP, stars, stamps. */
  accent: string;
  /** App background. */
  background: string;
  /** Cards and sheets. */
  surface: string;
  /** Muted surface for chips and tracks. */
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  successBg: string;
  danger: string;
  dangerBg: string;
  /** Streak flame. */
  streak: string;
}

export interface ThemeFonts {
  regular: string;
  medium: string;
  bold: string;
  heavy: string;
}

export interface ThemeInput {
  colors: ThemeColors;
  fonts: ThemeFonts;
  /** Corner radius for cards and buttons. Default 18. */
  radius?: number;
}

/** Props the engine passes to an app's custom exercise component. */
export interface CustomExerciseProps<T = unknown> {
  data: T;
  /** 'answering' until graded, then 'correct' or 'wrong'. */
  status: 'answering' | 'correct' | 'wrong';
  /**
   * Register how to grade when the learner taps Check. Pass `null` to keep Check disabled.
   * The function returns whether the answer is right and the correct answer text to show.
   */
  setCheck: (fn: (() => GradeResult) | null) => void;
  /** Grade right away (for exercises that finish on their own, like a matching game). */
  complete: (result: GradeResult) => void;
  /** Speak target-language text (bundled audio or text-to-speech). */
  speak: (text: string, slow?: boolean) => void;
}

export interface GradeResult {
  correct: boolean;
  /** Correct answer text, shown when the learner got it wrong. */
  answer?: string;
  /** Target-language text for the feedback sheet's audio button. */
  say?: string;
  /** True for steps that are not graded (intro cards). */
  ungraded?: boolean;
}

/** An extra practice tool shown in the Practice tab (e.g. Mirror mode, Tone gym). */
export interface PracticeTool {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  /** Full-screen component. Call `onClose` to go back, `onFinish(xp)` to award XP and close. */
  component: ComponentType<PracticeToolProps>;
}

export interface PracticeToolProps {
  onClose: () => void;
  onFinish: (xp: number) => void;
  speak: (text: string, slow?: boolean) => void;
}

/** Audio source: a `require('./file.mp3')` asset id or a URL. */
export type AudioSource = number | string;

export interface AppConfig {
  /** Store and home-screen name, e.g. "Gaja". */
  appName: string;
  /**
   * Font files to load, keyed by the family names used in `theme.fonts`,
   * e.g. `{ Fredoka_400Regular, Fredoka_700Bold }` from `@expo-google-fonts/fredoka`.
   */
  fontAssets?: Record<string, number>;
  /** One line under the name, e.g. "Korean you'll actually use". */
  tagline: string;
  course: Course;
  theme: ThemeInput;
  /** The mascot component (SVG). Must render every `MascotMood`. */
  Mascot: ComponentType<MascotProps>;
  copy: CopyConfig;
  links: {
    /** Public URL of the privacy policy (required by the App Store). */
    privacyUrl?: string;
    /** Support email shown in Settings. */
    supportEmail?: string;
    /** App Store URL used in share text once the app is live. */
    appStoreUrl?: string;
  };
  /** Custom exercise components keyed by `CustomExercise.kind`. */
  customExercises?: Record<string, ComponentType<CustomExerciseProps<any>>>;
  /** Custom exercise kinds that grade themselves via `complete()`; the Check button is hidden for them. */
  selfCompletingExercises?: string[];
  /** Extra tools in the Practice tab. */
  practiceTools?: PracticeTool[];
  /** Bundled audio keyed by the exact text spoken. Falls back to text-to-speech. */
  audio?: Record<string, AudioSource>;
  /**
   * Custom rendering of an item's target side (ASL sign cards, fingerspelling).
   * `hero` is the big intro/question card, `compact` is an option button or list row.
   */
  renderTarget?: (item: Item, variant: 'hero' | 'compact', context?: 'intro' | 'question' | 'option' | 'feedback' | 'list') => ReactNode;
  /** Label used when an item is an answer option (default: `item.text`). */
  targetLabel?: (item: Item) => string;
  /** Credits shown in Settings > About (fonts, images, data sources). */
  credits?: string[];
}
