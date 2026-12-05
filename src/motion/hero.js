// Hero: a quiet fade-up on load, the "Call or WhatsApp" choice, and the recent-projects carousel
// (slow crossfade, dots, swipe, arrow keys; pauses on hover, focus, off-screen and reduced motion).
import { gsap } from 'gsap';
import { reducedMotion } from '../lib/dom.js';

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  if (!reducedMotion()) {
    gsap.from(hero.querySelectorAll('[data-hero-in]'), { opacity: 0, y: 16, duration: 0.6, ease: 'power2.out', stagger: 0.06, delay: 0.05 });
  }
  initMore(hero);
  initShow(hero.querySelector('[data-show]'));
}

function initMore(hero) {
  const btn = hero.querySelector('[data-hero-more]');
  const panel = hero.querySelector('[data-hero-contact]');
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open && !reducedMotion()) gsap.fromTo(panel.children, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.05 });
  });
}

function initShow(show) {
  if (!show) return;
  const slides = [...show.querySelectorAll('[data-slide]')];
  const dots = [...show.querySelectorAll('[data-dot]')];
  if (slides.length < 2) return;
  const DELAY = 5000;
  let i = 0;
  let timer = 0;
  let paused = false;
  let visible = true;

  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.toggleAttribute('aria-hidden', k !== i);
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (!paused && visible && !reducedMotion() && !document.hidden) timer = setTimeout(() => go(i + 1), DELAY);
  };

  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.dot))));
  show.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(i + 1);
    if (e.key === 'ArrowLeft') go(i - 1);
  });
  const pause = (v) => () => ((paused = v), schedule());
  show.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && pause(true)());
  show.addEventListener('pointerleave', pause(false));
  show.addEventListener('focusin', pause(true));
  show.addEventListener('focusout', pause(false));
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([e]) => ((visible = e.isIntersecting), schedule())).observe(show);

  // swipe: horizontal drags change slide, vertical ones scroll the page
  let x0 = null;
  let y0 = 0;
  show.addEventListener('pointerdown', (e) => ((x0 = e.clientX), (y0 = e.clientY)));
  show.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    const dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? i + 1 : i - 1);
  });
  show.addEventListener('pointercancel', () => (x0 = null));
  schedule();
}
