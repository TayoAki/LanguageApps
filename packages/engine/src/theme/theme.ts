import type { ThemeColors, ThemeFonts, ThemeInput } from '../types';

export interface Theme {
  colors: ThemeColors;
  fonts: ThemeFonts;
  radius: number;
  /** Spacing scale in px. */
  space: (n: number) => number;
}

export function buildTheme(input: ThemeInput): Theme {
  return {
    colors: input.colors,
    fonts: input.fonts,
    radius: input.radius ?? 18,
    space: (n: number) => n * 4,
  };
}

/** Mix a hex color with white (amount > 0) or black (amount < 0). amount in [-1, 1]. */
export function shade(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const target = amount >= 0 ? 255 : 0;
  const t = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * t);
  return rgbToHex(mix(r), mix(g), mix(b));
}

/** Hex color with alpha, e.g. withAlpha('#FF0000', 0.2) -> 'rgba(255,0,0,0.2)'. */
export function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Picks black or white text for a background color. */
export function readableOn(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#1B1B1F' : '#FFFFFF';
}

function hexToRgb(hex: string) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}
