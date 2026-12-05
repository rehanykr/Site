// 24px line icons, 1.5px stroke, currentColor.
const svg = (body, cls = '', size = 24) =>
  `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const icons = {
  chevron: (cls = '') => svg('<path d="m9.5 6 6 6-6 6"/>', cls, 16),
  menu: (cls = '') => svg('<path d="M5 9h14"/><path d="M5 15h14"/>', cls, 18),
  close: (cls = '') => svg('<path d="M6.5 6.5l11 11"/><path d="M17.5 6.5l-11 11"/>', cls, 18),
  phone: (cls = '') =>
    svg('<path d="M5.2 3.75h3.1l1.55 3.9-2.05 1.4a10.6 10.6 0 0 0 5.15 5.15l1.4-2.05 3.9 1.55v3.1a1.6 1.6 0 0 1-1.7 1.6C9.95 17.95 6.05 14.05 3.6 5.45a1.6 1.6 0 0 1 1.6-1.7Z"/>', cls, 18),
  whatsapp: (cls = '') =>
    svg('<path d="M3.9 20.1 5 16.2A8.25 8.25 0 1 1 8 19.1Z"/><path d="M9.1 8.2c.2-.4.5-.45.75-.45h.5c.2 0 .4.1.5.35l.75 1.75c.1.25 0 .5-.15.7l-.55.65c.6 1.2 1.55 2.15 2.75 2.75l.65-.55c.2-.15.45-.25.7-.15l1.75.75c.25.1.35.3.35.5v.5c0 .25-.05.55-.45.75-.6.35-1.4.5-2.3.25a8.4 8.4 0 0 1-4.95-4.95c-.25-.9-.1-1.7.25-2.3Z"/>', cls, 18),
  camera: (cls = '') =>
    svg('<path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z"/><circle cx="12" cy="13.25" r="3.25"/>', cls, 22)
};

/** Generated wordmark mark: a simple roof line. */
export const roofMark = (cls = '') =>
  `<svg class="${cls}" width="28" height="16" viewBox="0 0 28 16" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 14.5 10 4l8.5 10.5M10.5 14.5 17.5 6l9 8.5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
