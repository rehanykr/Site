// Small colour toolkit: hex <-> sRGB <-> OKLCH, WCAG contrast.

export function parseHex(hex) {
  let h = String(hex || '').trim().replace(/^#/, '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function toHex(rgb) {
  return (
    '#' +
    rgb
      .map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function luminance(rgb) {
  const [r, g, b] = rgb.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function rgbToOklch(rgb) {
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}

function oklchToLinear([L, C, H]) {
  const A = C * Math.cos(H);
  const B = C * Math.sin(H);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
}

/** OKLCH → sRGB, reducing chroma until it fits the gamut. */
export function oklchToRgb([L, C, H]) {
  let c = C;
  for (let i = 0; i < 40; i++) {
    const rgbLin = oklchToLinear([L, c, H]);
    if (rgbLin.every((v) => v >= -0.0005 && v <= 1.0005)) return rgbLin.map((v) => delin(Math.min(1, Math.max(0, v))));
    c *= 0.94;
  }
  return oklchToLinear([L, 0, H]).map((v) => delin(Math.min(1, Math.max(0, v))));
}

/** Move a colour's OKLCH lightness in `dir` (-1 darker, +1 lighter) until it reaches `target` contrast against `against`. */
export function shiftToContrast(rgb, against, target, dir = -1) {
  if (contrast(rgb, against) >= target) return rgb;
  const [L, C, H] = rgbToOklch(rgb);
  for (let step = 1; step <= 100; step++) {
    const nl = Math.min(1, Math.max(0, L + dir * step * 0.01));
    const next = oklchToRgb([nl, C, H]);
    if (contrast(next, against) >= target) return next;
    if (nl === 0 || nl === 1) return next;
  }
  return rgb;
}
