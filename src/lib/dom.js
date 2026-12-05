const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for HTML. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Join truthy html fragments. */
export const join = (parts, sep = '') => parts.filter(Boolean).join(sep);

/** Render `html` only when `cond` is truthy. */
export const when = (cond, html) => (cond ? (typeof html === 'function' ? html() : html) : '');

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const isEmpty = (v) =>
  v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

/** Wrap `word` inside `text` in <em>, once. Text is escaped. */
export function italicise(text, word) {
  const t = esc(text);
  if (!word) return t;
  const w = esc(word);
  const i = t.indexOf(w);
  return i < 0 ? t : `${t.slice(0, i)}<em>${w}</em>${t.slice(i + w.length)}`;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isDesktop = () => matchMedia('(min-width: 1024px)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
