// Focus trap for the menu, quote sheet and lightbox. Returns release(restoreFocus = true).
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function trapFocus(container, { initial } = {}) {
  const previous = document.activeElement;
  const visible = (el) => el.offsetParent !== null || el === document.activeElement;
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter(visible);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  container.addEventListener('keydown', onKey);
  requestAnimationFrame(() => (initial || container.querySelector(FOCUSABLE))?.focus({ preventScroll: true }));
  return (restore = true) => {
    container.removeEventListener('keydown', onKey);
    if (restore && previous && document.contains(previous)) previous.focus({ preventScroll: true });
  };
}
