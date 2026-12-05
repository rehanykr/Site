// 24px line icons, 1.5px stroke, currentColor. No emoji, no filled glyphs.

const svg = (body, cls = '') =>
  `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const icons = {
  arrow: (cls = '') => svg('<path d="M4 12h15"/><path d="M13.5 6.5 19 12l-5.5 5.5"/>', `icon--arrow ${cls}`),
  arrowLeft: (cls = '') => svg('<path d="M20 12H5"/><path d="M10.5 6.5 5 12l5.5 5.5"/>', cls),
  arrowUpRight: (cls = '') => svg('<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>', cls),
  phone: (cls = '') =>
    svg(
      '<path d="M5.2 3.75h3.1l1.55 3.9-2.05 1.4a10.6 10.6 0 0 0 5.15 5.15l1.4-2.05 3.9 1.55v3.1a1.6 1.6 0 0 1-1.7 1.6C9.95 17.95 6.05 14.05 3.6 5.45a1.6 1.6 0 0 1 1.6-1.7Z"/>',
      cls
    ),
  // WhatsApp glyph drawn as a line icon in one colour.
  whatsapp: (cls = '') =>
    svg(
      '<path d="M3.9 20.1 5 16.2A8.25 8.25 0 1 1 8 19.1Z"/><path d="M9.1 8.2c.2-.4.5-.45.75-.45h.5c.2 0 .4.1.5.35l.75 1.75c.1.25 0 .5-.15.7l-.55.65c.6 1.2 1.55 2.15 2.75 2.75l.65-.55c.2-.15.45-.25.7-.15l1.75.75c.25.1.35.3.35.5v.5c0 .25-.05.55-.45.75-.6.35-1.4.5-2.3.25a8.4 8.4 0 0 1-4.95-4.95c-.25-.9-.1-1.7.25-2.3Z"/>',
      cls
    ),
  message: (cls = '') =>
    svg('<path d="M4 5.5h16v10.5H9.5L5.5 19.5V16H4Z"/><path d="M8 9.5h8"/><path d="M8 12.5h5"/>', cls),
  mail: (cls = '') => svg('<rect x="3.5" y="5.5" width="17" height="13" rx="1"/><path d="m4 6.5 8 6 8-6"/>', cls),
  close: (cls = '') => svg('<path d="M6 6l12 12"/><path d="M18 6 6 18"/>', cls),
  plus: (cls = '') => svg('<path class="v" d="M12 5v14"/><path d="M5 12h14"/>', `icon--plus ${cls}`),
  chevronLeft: (cls = '') => svg('<path d="m14.5 6-6 6 6 6"/>', cls),
  chevronRight: (cls = '') => svg('<path d="m9.5 6 6 6-6 6"/>', cls),
  instagram: (cls = '') =>
    svg('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.9 7.1h.01"/>', cls),
  facebook: (cls = '') => svg('<path d="M14.5 4.5H13a3 3 0 0 0-3 3V20"/><path d="M7.5 11h7"/>', cls),
  google: (cls = '') => svg('<path d="M19.5 12.2c0 4.25-3.2 7.3-7.5 7.3a7.5 7.5 0 1 1 5-13.1"/><path d="M12.5 12h7"/>', cls)
};

/** Icon for the configured quote channel. */
export const channelIcon = (channel, cls = '') =>
  channel === 'sms' ? icons.message(cls) : channel === 'email' ? icons.mail(cls) : icons.whatsapp(cls);

/**
 * The pitch line: two 1px strokes meeting at a ~26° gable peak. The only roof graphic allowed.
 * tan(26°) ≈ 0.4877 → for a 40-wide mark the rise is 9.75.
 */
export function pitchMark({ width = 40, cls = '', strokeWidth = 1, label = '' } = {}) {
  const h = 10;
  return `<svg class="pitch ${cls}" width="${width}" height="${(width * h) / 40}" viewBox="0 -0.5 40 ${h + 1}" fill="none" ${
    label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"'
  }><path pathLength="1" d="M0.5 10 L20 0.25 L39.5 10" stroke="currentColor" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke" stroke-linecap="square" stroke-linejoin="miter"/></svg>`;
}
