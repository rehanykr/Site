// Pointer micro-interactions (fine pointer, desktop only): the service image that follows the cursor
// (lerp 0.12, clipped to the section) and magnetic buttons (max 6px). Transforms only.
import { gsap } from 'gsap';

const FINE = '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function initPointer() {
  const mm = gsap.matchMedia();
  mm.add(FINE, () => {
    const offCursor = serviceCursor();
    const offMagnet = magnetic();
    return () => {
      offCursor?.();
      offMagnet?.();
    };
  });
}

function serviceCursor() {
  const section = document.querySelector('.services');
  const list = section?.querySelector('[data-svc-list]');
  const cursor = section?.querySelector('[data-svc-cursor]');
  if (!list || !cursor) return null;
  const imgs = [...cursor.querySelectorAll('.svc-cursor__img')];
  const W = 280;
  const H = 360;
  const setX = gsap.quickSetter(cursor, 'x', 'px');
  const setY = gsap.quickSetter(cursor, 'y', 'px');
  let mouse = null; // last client position
  let pos = null; // eased position (section coordinates)
  let on = false;

  const tick = () => {
    if (!mouse) return;
    const r = section.getBoundingClientRect(); // read first, then write: no forced layout
    const tx = mouse.x - r.left - W / 2;
    const ty = mouse.y - r.top - H / 2;
    if (!pos) pos = { x: tx, y: ty };
    pos.x += (tx - pos.x) * 0.12;
    pos.y += (ty - pos.y) * 0.12;
    setX(pos.x);
    setY(pos.y);
    if (!on && Math.abs(tx - pos.x) < 0.1 && Math.abs(ty - pos.y) < 0.1) gsap.ticker.remove(tick);
  };

  const show = (i) => {
    imgs.forEach((el, k) => el.classList.toggle('is-active', k === i));
    if (!on) {
      on = true;
      gsap.ticker.add(tick);
      gsap.fromTo(cursor, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
    }
  };
  const hide = () => {
    if (!on) return;
    on = false;
    gsap.to(cursor, { autoAlpha: 0, scale: 0.92, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  const onMove = (e) => {
    mouse = { x: e.clientX, y: e.clientY };
    const row = e.target.closest('.svc__link');
    if (row) show(Number(row.dataset.index));
  };
  const onLeave = () => hide();
  const onDown = () => hide();
  list.addEventListener('pointermove', onMove);
  list.addEventListener('pointerleave', onLeave);
  list.addEventListener('pointerdown', onDown);
  return () => {
    list.removeEventListener('pointermove', onMove);
    list.removeEventListener('pointerleave', onLeave);
    list.removeEventListener('pointerdown', onDown);
    gsap.ticker.remove(tick);
    gsap.set(cursor, { clearProps: 'all' });
  };
}

function magnetic() {
  const MAX = 6;
  const btns = [...document.querySelectorAll('[data-magnetic]')];
  const offs = btns.map((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'expo.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'expo.out' });
    let rect = null;
    const enter = () => (rect = btn.getBoundingClientRect());
    const move = (e) => {
      rect ??= btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      xTo(gsap.utils.clamp(-1, 1, dx) * MAX);
      yTo(gsap.utils.clamp(-1, 1, dy) * MAX * 0.6);
    };
    const leave = () => {
      rect = null;
      xTo(0);
      yTo(0);
    };
    btn.addEventListener('pointerenter', enter);
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerleave', leave);
    return () => {
      btn.removeEventListener('pointerenter', enter);
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerleave', leave);
      gsap.set(btn, { clearProps: 'transform' });
    };
  });
  return () => offs.forEach((f) => f());
}
