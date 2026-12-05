import { parseHex, toHex, contrast, shiftToContrast } from './color.js';

export const STONE = '#EEE9E1';
export const CHARCOAL = '#1F1E1C';
const DEFAULT_ACCENT = '#A3201B';

/**
 * Accent maths for any brand colour.
 * --accent        the raw brand colour (small details: arrows, quote mark, progress bar, active layer)
 * --accent-fill   the fill behind button/band text. Equal to --accent unless the best text colour
 *                 would fail WCAG AA (4.5:1); then it is nudged in OKLCH lightness by the smallest amount that passes.
 * --on-accent     stone or charcoal, whichever has higher contrast on the fill
 * --accent-ink    accent for text links and focus rings on stone; darkened until ≥ 4.5:1 against stone
 * --accent-hover / --accent-pressed / --accent-tint are derived in CSS with color-mix(in oklch, …)
 */
export function computeTheme(accentHex) {
  const stone = parseHex(STONE);
  const charcoal = parseHex(CHARCOAL);
  const accent = parseHex(accentHex) || parseHex(DEFAULT_ACCENT);

  const cStone = contrast(accent, stone);
  const cCharcoal = contrast(accent, charcoal);
  const onAccentIsStone = cStone >= cCharcoal;
  const onAccent = onAccentIsStone ? stone : charcoal;

  // Nudge the fill away from the text colour if AA is not met.
  const fill = shiftToContrast(accent, onAccent, 4.5, onAccentIsStone ? -1 : +1);
  const ink = shiftToContrast(accent, stone, 4.5, -1);

  return {
    '--accent': toHex(accent),
    '--accent-fill': toHex(fill),
    '--on-accent': onAccentIsStone ? 'var(--stone)' : 'var(--charcoal)',
    '--accent-ink': toHex(ink),
    // used by CSS to decide hover direction: light accents darken, dark accents darken too but less
    '--accent-is-light': onAccentIsStone ? '0' : '1',
    _report: {
      accent: toHex(accent),
      contrastOnStone: +cStone.toFixed(2),
      onAccent: onAccentIsStone ? 'stone' : 'charcoal',
      onAccentContrast: +contrast(fill, onAccent).toFixed(2),
      fillAdjusted: toHex(fill) !== toHex(accent),
      inkAdjusted: toHex(ink) !== toHex(accent),
      inkContrast: +contrast(ink, stone).toFixed(2)
    }
  };
}

export function themeToCss(theme) {
  return Object.entries(theme)
    .filter(([k]) => k.startsWith('--'))
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
}

export function applyTheme(config) {
  const theme = computeTheme(config.accent);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme)) if (k.startsWith('--')) root.style.setProperty(k, v);
  root.dataset.accentTone = theme['--accent-is-light'] === '1' ? 'light' : 'dark';
  if (import.meta.env?.DEV) console.debug('[ridgeline] theme', theme._report);
  return theme;
}
