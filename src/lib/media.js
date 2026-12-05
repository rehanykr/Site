// Images: responsive <picture> for processed sources, a plain <img> for direct files,
// and a clearly labelled empty slot when no photo has been supplied (never a fake image).
import { esc } from './dom.js';
import { icons } from './icons.js';

const WIDTHS = [640, 1024, 1600, 2400];
const hasExt = (s) => /\.(avif|webp|jpe?g|png|gif|svg)(\?.*)?$/i.test(s);

export function picture({ src, alt = '', sizes = '100vw', eager = false, cls = '', slotLabel = 'Your project photo' }) {
  if (!src) {
    return `<div class="photo-slot ${cls}" role="img" aria-label="${esc(slotLabel)} (not added yet)">${icons.camera('photo-slot__icon')}<span class="photo-slot__label">${esc(slotLabel)}</span></div>`;
  }
  const load = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  const img = `alt="${esc(alt)}" ${load} decoding="async"`;
  if (hasExt(src)) return `<picture class="${cls}"><img src="${esc(src)}" ${img}></picture>`;
  const set = (ext) => WIDTHS.map((w) => `${esc(src)}-${w}.${ext} ${w}w`).join(', ');
  return `<picture class="${cls}"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${esc(src)}-1024.jpg" srcset="${set('jpg')}" sizes="${sizes}" ${img}></picture>`;
}
