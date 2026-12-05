import { esc } from './dom.js';
import { pitchMark } from './icons.js';

export const WIDTHS = [640, 1024, 1600, 2400];

const hasExt = (src) => /\.(avif|webp|jpe?g|png|gif|svg)(\?.*)?$/i.test(src);

/**
 * Responsive image.
 * - `src` without an extension (e.g. "/media/hero") → <picture> with the AVIF/WebP/JPG set made by `npm run images`.
 * - `src` with an extension → a plain <img> (for quick prospect drafts before running the image script).
 * - empty `src` → a stone-deep placeholder with the pitch mark.
 */
export function picture({
  src,
  alt = '',
  sizes = '100vw',
  cls = '',
  imgCls = '',
  eager = false,
  position = '',
  width = 1600,
  height = 2000,
  attrs = ''
}) {
  if (!src) {
    return `<div class="media-placeholder ${cls}" role="img" aria-label="${esc(alt || 'Photograph to come')}">${pitchMark({ width: 48 })}</div>`;
  }
  const load = eager ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const style = position ? ` style="object-position:${esc(position)}"` : '';
  const common = `alt="${esc(alt)}" width="${width}" height="${height}" class="${imgCls}" ${load}${style} ${attrs}`;
  if (hasExt(src)) {
    return `<picture class="${cls}"><img src="${esc(src)}" ${common}></picture>`;
  }
  const set = (ext) => WIDTHS.map((w) => `${esc(src)}-${w}.${ext} ${w}w`).join(', ');
  return `<picture class="${cls}"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${esc(src)}-1024.jpg" srcset="${set('jpg')}" sizes="${sizes}" ${common}></picture>`;
}

/** Absolute JPG for meta tags / JSON-LD. */
export const jpgUrl = (src, w = 1600) => (!src ? '' : hasExt(src) ? src : `${src}-${w}.jpg`);
