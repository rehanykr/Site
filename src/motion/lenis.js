// One Lenis instance driven by GSAP's ticker (brief §9.2). Not created under reduced motion.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initLenis() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: false, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/** In-page anchors scroll with Lenis (or jump natively), offset by the nav height. */
export function initAnchors(lenis) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const target = id === 'top' || id === '' ? document.body : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = document.querySelector('[data-nav]')?.offsetHeight ?? 0;
    const focus = () => {
      if (target === document.body) return;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    if (lenis) lenis.scrollTo(target === document.body ? 0 : target, { offset: -navH, duration: 1.4, onComplete: focus });
    else {
      const top = target === document.body ? 0 : target.getBoundingClientRect().top + scrollY - navH;
      scrollTo({ top, behavior: 'auto' });
      focus();
    }
    history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname + location.search);
  });
}
