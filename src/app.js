// Behaviour wiring after render. Motion and conversion modules are added phase by phase.
import * as demoBar from './components/demo-bar.js';

export function init(cfg, ctx) {
  demoBar.init();
  document.documentElement.classList.add('is-ready');
}
