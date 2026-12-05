// Behaviour wiring after render.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as demoBar from './components/demo-bar.js';
import { initHero } from './motion/hero.js';
import { initNav } from './motion/nav.js';
import { initLenis, initAnchors } from './motion/lenis.js';
import { initScroll } from './motion/scroll.js';
import { initPointer } from './motion/pointer.js';

export function init(cfg, ctx) {
  demoBar.init();
  document.documentElement.classList.toggle('has-dark-hero', cfg.hero?.variant === 'fullbleed');
  const lenis = initLenis();
  window.__ridgeline.lenis = lenis;
  initAnchors(lenis);
  initHero(cfg); // first: the hero pin must be created (and refreshed) before anything below it
  initScroll();
  initNav({ lenis });
  initPointer();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
