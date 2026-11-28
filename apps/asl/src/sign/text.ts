import type { Item } from '@langapps/engine';

import { spelled } from './letters';

/**
 * The headline of a sign description: the text before the first comma or semicolon.
 * Course descriptions are written "Headline, details" so a short label can be derived,
 * e.g. "Flat hand (B), fingers together" -> "Flat hand (B)".
 */
export function head(s?: string): string {
  if (!s) return '';
  return s.split(/[,;]/)[0].trim().replace(/\.$/, '');
}

/** The rest of a description after its headline (may be empty). */
export function tail(s?: string): string {
  if (!s) return '';
  const i = s.search(/[,;]/);
  return i < 0 ? '' : s.slice(i + 1).trim();
}

/** A phrase is two or more signs in a row ("HOW YOU?"). Hyphenated glosses ("I-LOVE-YOU") are one sign. */
export function isPhrase(item: Item): boolean {
  return item.text.split(/\s+/).filter((w) => /[A-Z]/i.test(w)).length >= 2;
}

/**
 * Short description used as an answer option. It never includes the gloss, so "Which sign is it?"
 * tests the sign itself. One sign: "Flat hand (B) · Chin · Forward and down".
 * A phrase: its movement sequence, "Point to them → move the C down your chest".
 */
export function signLabel(item: Item): string {
  if (item.sign) {
    if (isPhrase(item)) return head(item.sign.movement);
    return [item.sign.handshape, item.sign.location, item.sign.movement].map(head).filter(Boolean).join(' · ');
  }
  if (item.fingerspell) return spelled(item.fingerspell);
  return item.text;
}
