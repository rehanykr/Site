// Behaviour wiring after render.
import * as demoBar from './components/demo-bar.js';
import { initHero } from './motion/hero.js';
import { initNav } from './motion/nav.js';

export function init(cfg, ctx) {
  demoBar.init();
  document.documentElement.classList.toggle('has-dark-hero', cfg.hero?.variant === 'fullbleed');
  initHero(cfg);
  initNav();
}
