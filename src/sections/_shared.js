import { esc } from '../lib/dom.js';
import { pitchMark, icons } from '../lib/icons.js';

/** "02 — Services" section label with a tiny pitch-line detail. */
export const sectionLabel = (num, text) =>
  `<p class="label section-label">${pitchMark({ width: 14, cls: 'section-label__mark' })}<span class="tnum">${String(num).padStart(2, '0')}</span> — ${esc(text)}</p>`;

/** Section heading block: label at column 1, title beneath (Display L). */
export const sectionHead = ({ num, label, title, id, aside = '' }) =>
  `<header class="section-head">${sectionLabel(num, label)}<h2 class="display-l section-title" id="${id}">${title}</h2>${aside}</header>`;

/** A text link with an underline that draws in and a small arrow. */
export const textLink = (href, text, attrs = '') =>
  `<a class="tlink" href="${esc(href)}" ${attrs}><span class="tlink__text">${esc(text)}</span>${icons.arrow('tlink__arrow')}</a>`;

/** "Sample image" caption, only in demo mode. */
export const sampleTag = (cfg, item) =>
  cfg.demoMode && item?.isSample ? `<span class="sample-tag">Sample image</span>` : '';
