/** Local-calendar day keys like "2026-11-28". All streak logic works on these. */

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Whole calendar days from a to b (b - a). Safe across DST because both are noon. */
export function daysBetween(a: string, b: string): number {
  const ms = parseDay(b).getTime() - parseDay(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** The 7 day keys of the week containing `key`, Monday first. */
export function weekOf(key: string): string[] {
  const d = parseDay(key);
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  const monday = addDays(key, -dow);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Last `n` day keys ending today (oldest first). */
export function lastDays(key: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(key, i - (n - 1)));
}

/** Short weekday label: "M", "T"... for a day key. */
export function weekdayLetter(key: string): string {
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][parseDay(key).getDay()];
}

export function weekdayShort(key: string): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][parseDay(key).getDay()];
}

/** Milliseconds until local midnight. */
export function msUntilMidnight(now: Date = new Date()): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return next.getTime() - now.getTime();
}

/** Simple stable 32-bit hash for strings (used to seed daily picks). */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
