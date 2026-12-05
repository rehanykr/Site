// Mobile menu: full screen, links rise in with a short stagger, Esc / Close closes, focus is trapped.
import { gsap } from 'gsap';
import { trapFocus } from '../lib/focus.js';
import { reducedMotion } from '../lib/dom.js';

export function initNav() {
  const menu = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-open]');
  if (!menu || !btn) return;
  const label = btn.querySelector('[data-menu-label]');
  const nav = document.querySelector('[data-nav]');
  const links = menu.querySelectorAll('.menu__list li, .menu__foot > *');
  let release = null;

  const open = () => {
    menu.hidden = false;
    document.documentElement.classList.add('menu-open');
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Close';
    // the bar stays on top, so the Close pill sits where Menu was; Tab cycles through both
    release = trapFocus([nav, menu], { initial: menu.querySelector('.menu__link') });
    if (reducedMotion()) return;
    gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    gsap.fromTo(links, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.04, delay: 0.05 });
  };
  const close = (restore = true) => {
    document.documentElement.classList.remove('menu-open');
    btn.setAttribute('aria-expanded', 'false');
    label.textContent = 'Menu';
    release?.(restore);
    release = null;
    if (reducedMotion()) return void (menu.hidden = true);
    gsap.to(menu, { opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => (menu.hidden = true) });
  };

  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && !menu.hidden && close());
  menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => close(false)));
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && !menu.hidden && close(false));
}
