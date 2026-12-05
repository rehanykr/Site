// Nav: transparent over the hero, stone 92% + blur + hairline after 80px,
// hides on scroll down and returns on scroll up. Mobile menu with focus trap.
import { gsap } from 'gsap';
import { trapFocus } from '../lib/focus.js';

export function initNav({ lenis } = {}) {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  let lastY = window.scrollY;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 80);
    const menuOpen = document.documentElement.classList.contains('menu-open');
    if (!menuOpen && !document.documentElement.classList.contains('nav-locked')) {
      if (y > lastY + 4 && y > 200) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 200) nav.classList.remove('is-hidden');
    }
    lastY = y;
  };
  addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
  // Keyboard users tabbing into the nav always see it
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

  initMenu({ lenis });
}

function initMenu({ lenis }) {
  const menu = document.getElementById('menu');
  const openBtn = document.querySelector('[data-menu-open]');
  if (!menu || !openBtn) return;
  const closeBtn = menu.querySelector('[data-menu-close]');
  const lines = menu.querySelectorAll('.menu__link .line__inner');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let release = null;

  const open = () => {
    menu.hidden = false;
    document.documentElement.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    release = trapFocus(menu, { initial: closeBtn });
    if (!reduce) {
      gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
      gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, delay: 0.05 });
    }
  };
  const close = (restore = true) => {
    document.documentElement.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    lenis?.start();
    release?.(restore);
    release = null;
    if (reduce) menu.hidden = true;
    else gsap.to(menu, { autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: () => (menu.hidden = true) });
  };

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', () => close());
  menu.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  // links: close, then let the anchor handler scroll
  menu.querySelectorAll('[data-menu-link], [data-quote-open]').forEach((a) => a.addEventListener('click', () => close(false)));
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && !menu.hidden && close(false));
}
