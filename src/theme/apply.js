// Any brand hex → a set of accent tokens that always pass contrast.
//   --accent      raw brand colour (fills, gradients, active tabs)
//   --accent-fill button/fill colour: the brand colour, darkened only if white text can't reach 4.5:1
//                 and dark text reads worse (e.g. yellow keeps its fill and gets dark text instead)
//   --on-accent   text on fills: white or the main text colour, whichever has more contrast
//   --accent-ink  brand colour for text/links on white and stone, ≥ 4.5:1
import { parseHex, toHex, contrast, darkenTo } from './color.js';

const WHITE = [255, 255, 255];
const INK = [43, 39, 36]; // #2b2724
const STONE = [239, 236, 230]; // #efece6

export function computeTheme(accentHex) {
  const accent = parseHex(accentHex) || parseHex('#99193A');
  let fill = accent;
  let on = contrast(accent, WHITE) >= contrast(accent, INK) ? WHITE : INK;
  if (contrast(fill, on) < 4.5) {
    if (on === WHITE) fill = darkenTo(accent, WHITE, 4.5);
    else on = INK; // light accents keep their fill with dark text
  }
  const ink = darkenTo(accent, STONE, 4.5);
  return {
    '--accent': toHex(accent),
    '--accent-fill': toHex(fill),
    '--on-accent': toHex(on),
    '--accent-ink': toHex(ink)
  };
}

export function applyTheme(cfg) {
  const vars = computeTheme(cfg.accent);
  for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', vars['--accent']);
  return vars;
}
