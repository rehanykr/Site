// Keep Tab inside an open overlay. Returns release(restoreFocus = true).
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';
export function trapFocus(el, { initial } = {}) {
  const roots = Array.isArray(el) ? el : [el];
  const prev = document.activeElement;
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = roots.flatMap((r) => [...r.querySelectorAll(FOCUSABLE)]).filter((n) => n.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
    else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
  };
  document.addEventListener('keydown', onKey);
  requestAnimationFrame(() => (initial || roots[0].querySelector(FOCUSABLE))?.focus({ preventScroll: true }));
  return (restore = true) => {
    document.removeEventListener('keydown', onKey);
    if (restore && prev?.isConnected) prev.focus({ preventScroll: true });
  };
}
