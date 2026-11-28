import type { Course, Exercise, Item } from '../types';

/** Checks a course for mistakes the engine can't recover from. Returns human-readable problems. */
export function validateCourse(course: Course): string[] {
  const problems: string[] = [];
  const itemIds = new Map<string, string>();
  const lessonIds = new Set<string>();
  const unitIds = new Set<string>();
  const seen: string[] = [];
  const isSign = course.speechLocale === null;

  const checkItem = (it: Item, where: string) => {
    if (!it.id || !/^[a-z0-9][a-z0-9-]*$/.test(it.id)) problems.push(`${where}: item id "${it.id}" must be kebab-case`);
    if (itemIds.has(it.id)) problems.push(`${where}: duplicate item id "${it.id}" (also in ${itemIds.get(it.id)})`);
    itemIds.set(it.id, where);
    if (!it.text?.trim()) problems.push(`${where}/${it.id}: empty text`);
    if (!it.meaning?.trim()) problems.push(`${where}/${it.id}: empty meaning`);
    if (course.hasRomanization && !it.roman && !isSign) problems.push(`${where}/${it.id}: missing roman (course has romanization)`);
    if (isSign && !it.sign && !it.fingerspell) problems.push(`${where}/${it.id}: ASL item needs a sign description or fingerspell`);
    if (it.note && it.note.length > 220) problems.push(`${where}/${it.id}: note is ${it.note.length} chars (keep under ~140)`);
  };

  const checkExercise = (e: Exercise, where: string) => {
    const idx = (n: number, len: number) => {
      if (!Number.isInteger(n) || n < 0 || n >= len) problems.push(`${where}: answer index ${n} out of range (0-${len - 1})`);
    };
    switch (e.type) {
      case 'choice':
      case 'listen':
      case 'fill':
      case 'dialogue':
        if (e.options.length < 2) problems.push(`${where}: needs at least 2 options`);
        if (new Set(e.options).size !== e.options.length) problems.push(`${where}: duplicate options`);
        idx(e.answer, e.options.length);
        break;
      case 'picture':
        if (e.options.length < 2) problems.push(`${where}: needs at least 2 options`);
        idx(e.answer, e.options.length);
        break;
      case 'build':
        if (e.answer.length < 1) problems.push(`${where}: empty answer`);
        break;
      case 'match':
        if (e.pairs.length < 2) problems.push(`${where}: needs at least 2 pairs`);
        break;
      case 'speak':
        if (!itemIds.has(e.item)) problems.push(`${where}: speak item "${e.item}" not defined yet`);
        break;
      default:
        break;
    }
    if (e.type === 'dialogue') {
      const blanks = e.lines.filter((l) => l.blank);
      if (blanks.length !== 1) problems.push(`${where}: dialogue needs exactly one blank line (has ${blanks.length})`);
      else if (!blanks[0].text.includes('___')) problems.push(`${where}: blank line must contain "___"`);
    }
    if (e.type === 'fill' && !e.before && !e.after) problems.push(`${where}: fill needs text before or after the blank`);
    for (const id of e.items ?? []) if (!itemIds.has(id)) problems.push(`${where}: exercise refers to unknown item "${id}"`);
  };

  if (!course.units.length) problems.push('course has no units');
  course.units.forEach((u, ui) => {
    const uw = `unit ${ui + 1} (${u.id})`;
    if (unitIds.has(u.id)) problems.push(`${uw}: duplicate unit id`);
    unitIds.add(u.id);
    if (!u.lessons.length) problems.push(`${uw}: no lessons`);
    if (!/^#[0-9a-fA-F]{6}$/.test(u.color)) problems.push(`${uw}: color must be #RRGGBB`);
    if (!u.guide?.intro) problems.push(`${uw}: missing guide intro`);
    u.lessons.forEach((l, li) => {
      const lw = `${uw} lesson ${li + 1} (${l.id})`;
      if (lessonIds.has(l.id)) problems.push(`${lw}: duplicate lesson id`);
      lessonIds.add(l.id);
      if (!l.goal) problems.push(`${lw}: missing goal`);
      if (l.items.length < 2 && !l.authoredOnly) problems.push(`${lw}: needs at least 2 items`);
      if (l.items.length > 8) problems.push(`${lw}: ${l.items.length} items is too many for one lesson (max 8)`);
      for (const it of l.items) checkItem(it, lw);
      for (const id of l.review ?? []) if (!seen.includes(id)) problems.push(`${lw}: review id "${id}" is not an earlier item`);
      (l.exercises ?? []).forEach((e, ei) => checkExercise(e, `${lw} exercise ${ei + 1}`));
      if (l.mission && !itemIds.has(l.mission.item)) problems.push(`${lw}: mission item "${l.mission.item}" not found`);
      seen.push(...l.items.map((i) => i.id));
    });
  });
  if (course.units.length && itemIds.size < 4) problems.push('course needs at least 4 items so multiple choice works');
  return problems;
}
