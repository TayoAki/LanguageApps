import type {
  BuildExercise,
  ChoiceExercise,
  Exercise,
  Item,
  Lesson,
  ListenExercise,
  MatchExercise,
  PictureExercise,
  Unit,
} from '../types';
import { itemsUpTo, tokensOf, type CourseIndex } from './course';
import { mulberry32, sample, shuffle, type Rng } from './random';

export type Step =
  | { kind: 'intro'; key: string; item: Item }
  | { kind: 'exercise'; key: string; exercise: Exercise; retry?: boolean; tag?: number };

export interface GenOptions {
  /** Audio is available (text-to-speech locale or bundled clips). */
  audio: boolean;
  seed: number;
  /** Label for an item shown as a target-language answer option. */
  targetLabel?: (item: Item) => string;
  /** Sign language course: no listening or word-tile exercises, sign-specific prompts. */
  signLanguage?: boolean;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[.,!?¿¡。、！？"“”'’…]/g, '')
    .trim();

export function sayOf(item: Item): string | null {
  if (item.say === false) return null;
  return (item.say || item.text || '').trim() || null;
}

/** Pick up to n distractors that differ from `item` on both text and meaning. */
function distractors(item: Item, pools: Item[][], n: number, rng: Rng, extra?: (c: Item) => boolean): Item[] {
  const usedText = new Set([norm(item.text)]);
  const usedMeaning = new Set([norm(item.meaning)]);
  const out: Item[] = [];
  for (const pool of pools) {
    for (const c of shuffle(pool, rng)) {
      if (out.length >= n) return out;
      if (c.id === item.id) continue;
      const t = norm(c.text);
      const m = norm(c.meaning);
      if (usedText.has(t) || usedMeaning.has(m)) continue;
      if (extra && !extra(c)) continue;
      usedText.add(t);
      usedMeaning.add(m);
      out.push(c);
    }
  }
  return out;
}

interface Ctx {
  rng: Rng;
  pools: Item[][];
  /** Items the learner has met by this point (word-tile distractors come only from these). */
  known?: Item[];
  opts: GenOptions;
}

function recognition(item: Item, c: Ctx): ChoiceExercise | null {
  const ds = distractors(item, c.pools, 3, c.rng);
  if (ds.length < 1) return null;
  const options = shuffle([item, ...ds], c.rng);
  return {
    type: 'choice',
    prompt: c.opts.signLanguage ? 'What does this sign mean?' : 'What does this mean?',
    question: item.text,
    questionRoman: item.roman,
    questionIsTarget: true,
    questionItem: item.id,
    say: sayOf(item) ?? undefined,
    options: options.map((o) => o.meaning),
    answer: options.indexOf(item),
    items: [item.id],
    explain: item.note,
  };
}

function production(item: Item, c: Ctx): ChoiceExercise | null {
  const ds = distractors(item, c.pools, 3, c.rng);
  if (ds.length < 1) return null;
  const options = shuffle([item, ...ds], c.rng);
  const label = c.opts.targetLabel ?? ((i: Item) => i.text);
  return {
    type: 'choice',
    prompt: c.opts.signLanguage ? 'Which sign is it?' : 'How do you say this?',
    question: item.meaning,
    options: options.map(label),
    optionsAreTarget: true,
    optionItems: options.map((o) => o.id),
    answer: options.indexOf(item),
    items: [item.id],
    explain: item.note,
  };
}

function listen(item: Item, c: Ctx): ListenExercise | null {
  const say = sayOf(item);
  if (!c.opts.audio || !say) return null;
  const ds = distractors(item, c.pools, 3, c.rng, (x) => !!sayOf(x));
  if (ds.length < 1) return null;
  const options = shuffle([item, ...ds], c.rng);
  return {
    type: 'listen',
    prompt: 'Tap what you hear',
    say,
    options: options.map((o) => o.text),
    answer: options.indexOf(item),
    items: [item.id],
    explain: item.note,
  };
}

function build(item: Item, c: Ctx): BuildExercise | null {
  if (c.opts.signLanguage) return null;
  const answer = tokensOf(item);
  if (answer.length < 2) return null;
  const inAnswer = new Set(answer.map(norm));
  const source = c.known && c.known.length >= 3 ? c.known : c.pools.flat();
  const candidates = source.filter((p) => p.id !== item.id).flatMap((p) => tokensOf(p));
  const seen = new Set<string>();
  const extra: string[] = [];
  for (const t of shuffle(candidates, c.rng)) {
    const k = norm(t);
    if (!k || inAnswer.has(k) || seen.has(k)) continue;
    seen.add(k);
    extra.push(t);
    if (extra.length >= Math.max(2, Math.min(4, 7 - answer.length))) break;
  }
  return {
    type: 'build',
    prompt: 'Translate this',
    question: item.meaning,
    answer,
    distractors: extra,
    alternatives: item.accept?.map((a) => a.split(/\s+/).filter(Boolean)),
    say: sayOf(item) ?? undefined,
    items: [item.id],
    explain: item.note,
  };
}

function picture(item: Item, c: Ctx): PictureExercise | null {
  if (!item.emoji) return null;
  const ds = distractors(item, c.pools, 3, c.rng, (x) => !!x.emoji && x.emoji !== item.emoji);
  if (ds.length < 2) return null;
  const options = shuffle([item, ...ds], c.rng);
  return {
    type: 'picture',
    prompt: c.opts.signLanguage ? 'Which picture matches this sign?' : 'Which picture matches?',
    question: item.text,
    questionRoman: item.roman,
    questionItem: item.id,
    say: sayOf(item) ?? undefined,
    options: options.map((o) => ({ emoji: o.emoji as string, label: o.meaning })),
    answer: options.indexOf(item),
    items: [item.id],
  };
}

function match(items: Item[], c: Ctx): MatchExercise | null {
  if (c.opts.signLanguage) return null;
  const seenT = new Set<string>();
  const seenM = new Set<string>();
  const unique = items.filter((i) => {
    const t = norm(i.text);
    const m = norm(i.meaning);
    if (seenT.has(t) || seenM.has(m)) return false;
    seenT.add(t);
    seenM.add(m);
    return true;
  });
  if (unique.length < 3) return null;
  const chosen = sample(unique, Math.min(5, unique.length), c.rng);
  const label = c.opts.targetLabel ?? ((i: Item) => i.text);
  return {
    type: 'match',
    prompt: 'Tap the matching pairs',
    pairs: chosen.map((i) => [label(i), i.meaning] as [string, string]),
    items: chosen.map((i) => i.id),
  };
}

function firstOf(...cands: (Exercise | null)[]): Exercise | null {
  for (const e of cands) if (e) return e;
  return null;
}

function poolsFor(index: CourseIndex, lesson: Lesson): Item[][] {
  const ref = index.lessons[lesson.id];
  const known = itemsUpTo(index, lesson.id);
  const sameLesson = lesson.items;
  const sameUnit = ref ? known.filter((i) => ref.unit.lessons.some((l) => l.items.includes(i))) : [];
  const rest = known.filter((i) => !sameUnit.includes(i));
  // Fall back to the whole course so early lessons still get enough options.
  return [sameLesson, sameUnit, rest, index.itemOrder];
}

/** Build the step sequence for one lesson. */
export function buildLessonSteps(lesson: Lesson, index: CourseIndex, opts: GenOptions): Step[] {
  const rng = mulberry32(opts.seed);
  const c: Ctx = { rng, pools: poolsFor(index, lesson), known: itemsUpTo(index, lesson.id), opts };
  const steps: Step[] = [];
  let n = 0;
  const key = () => `s${n++}`;
  const push = (e: Exercise | null) => {
    if (e) steps.push({ kind: 'exercise', key: key(), exercise: e });
  };

  const newItems = lesson.items;
  const review = (lesson.review ?? []).map((id) => index.items[id]).filter(Boolean) as Item[];

  if (lesson.authoredOnly) {
    for (const item of newItems) steps.push({ kind: 'intro', key: key(), item });
    for (const e of lesson.exercises ?? []) push(e);
    return steps;
  }

  // 1. Learn: intro card, then a quick recognition check.
  newItems.forEach((item, i) => {
    steps.push({ kind: 'intro', key: key(), item });
    if (i < 6) push(firstOf(i % 2 === 0 ? picture(item, c) : null, recognition(item, c)));
  });

  // 2. Connect: match pairs across the lesson.
  push(match([...newItems, ...review], c));

  // 3. Produce: harder exercise per item, rotating types.
  const authoredCount = lesson.exercises?.length ?? 0;
  const produceCap = authoredCount >= 3 ? 3 : 5;
  const toProduce = newItems.length > produceCap ? sample(newItems, produceCap, rng) : newItems;
  toProduce.forEach((item, i) => {
    const multiWord = tokensOf(item).length >= 2;
    const order =
      multiWord && i % 2 === 0
        ? [build(item, c), listen(item, c), production(item, c)]
        : i % 3 === 1
          ? [listen(item, c), production(item, c), build(item, c)]
          : [production(item, c), build(item, c), listen(item, c)];
    push(firstOf(...order, recognition(item, c)));
  });

  // 4. Hand-written exercises from the course author.
  for (const e of lesson.exercises ?? []) push(e);

  // 5. Say it (or sign it) yourself: the mission phrase, or the longest new phrase.
  if (!(lesson.exercises ?? []).some((e) => e.type === 'speak')) {
    const missionItem = lesson.mission ? index.items[lesson.mission.item] : undefined;
    const target = missionItem ?? [...newItems].sort((a, b) => tokensOf(b).length - tokensOf(a).length || b.text.length - a.text.length)[0];
    if (target) push({ type: 'speak', item: target.id, items: [target.id] });
  }

  // 6. Review earlier items.
  for (const item of sample(review, Math.min(3, review.length), rng)) {
    push(firstOf(rng() < 0.5 ? listen(item, c) : null, production(item, c), recognition(item, c)));
  }

  return steps;
}

/**
 * Practice: one exercise per item (no intro cards), up to two hand-written exercises
 * from the lessons those items came from, then a match round.
 */
export function buildPracticeSteps(items: Item[], learned: Item[], index: CourseIndex, opts: GenOptions, extra: Exercise[] = []): Step[] {
  const rng = mulberry32(opts.seed);
  const c: Ctx = { rng, pools: [learned, index.itemOrder], known: learned, opts };
  const steps: Step[] = [];
  let n = 0;
  for (const item of items) {
    const makers = shuffle([recognition, production, listen, picture, build], rng);
    const e = firstOf(...makers.map((m) => m(item, c)));
    if (e) steps.push({ kind: 'exercise', key: `p${n++}`, exercise: e });
  }
  for (const e of sample(extra.filter((x) => x.type !== 'speak'), Math.min(2, extra.length), rng)) {
    steps.push({ kind: 'exercise', key: `p${n++}`, exercise: e });
  }
  const m = match(items, c);
  if (m) steps.push({ kind: 'exercise', key: `p${n++}`, exercise: m });
  return steps;
}

/**
 * A short check over several units, used for placement ("find my level") and for
 * jumping ahead. Each exercise is tagged with its unit index for scoring.
 */
export function buildCheckSteps(units: Unit[], unitOffset: number, index: CourseIndex, opts: GenOptions, perUnit = 2): Step[] {
  const rng = mulberry32(opts.seed);
  const steps: Step[] = [];
  let n = 0;
  units.forEach((unit, ui) => {
    const unitItems = unit.lessons.flatMap((l) => l.items);
    const c: Ctx = { rng, pools: [unitItems, index.itemOrder], opts };
    for (const item of sample(unitItems, Math.min(perUnit, unitItems.length), rng)) {
      const e = firstOf(rng() < 0.5 ? production(item, c) : recognition(item, c), recognition(item, c));
      if (e) steps.push({ kind: 'exercise', key: `c${n++}`, exercise: e, tag: unitOffset + ui });
    }
  });
  return steps;
}

/** Grade a word-tile answer against the answer and its alternatives. */
export function gradeBuild(ex: BuildExercise, picked: string[]): boolean {
  const target = (arr: string[]) => arr.map(norm).join(' ');
  const got = target(picked);
  if (got === target(ex.answer)) return true;
  return (ex.alternatives ?? []).some((alt) => target(alt) === got);
}

/** Items an exercise practices (for spaced review bookkeeping). */
export function exerciseItems(step: Step): string[] {
  if (step.kind === 'intro') return [step.item.id];
  return step.exercise.items ?? [];
}
