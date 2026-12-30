// Pure validation helpers for deep-link / stored preferences and steps.
// Kept DOM-free so they can be unit-tested in Node.
export const LANGS = ['en', 'tl'];
export const THEMES = ['light', 'dark'];

export const validLang = (v, fallback = 'en') => (LANGS.includes(v) ? v : fallback);
export const validTheme = (v, fallback = 'light') => (THEMES.includes(v) ? v : fallback);

// Clamp a (possibly junk) step value into [0, max]. Non-numbers land on 0.
export function clampStep(value, max) {
  const hi = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0;
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(hi, Math.max(0, Math.floor(n)));
}

// Parse a whole-number field. Empty / non-integer / out-of-range -> null
// (never silently 0, which Number('') would give).
export function parseWhole(raw, min, max) {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (!text) return null;
  const n = Number(text);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}
