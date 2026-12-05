// Boot: config → theme → render → behaviour. The page stays hidden (plain background, no default
// brand) until the prospect's config is applied, so nothing flashes.
import './styles/index.css';
import { loadConfig } from './config/load.js';
import { applyTheme } from './theme/apply.js';
import { renderPage } from './render.js';
import * as demoBar from './sections/demo-bar.js';
import { initNav } from './motion/nav.js';
import { initHero } from './motion/hero.js';

const cfg = await loadConfig();
applyTheme(cfg);
document.title = `${cfg.companyName}${cfg.hero?.headline ? ` | ${cfg.hero.headline}` : ''}`;
const { html, ctx } = renderPage(cfg);
document.getElementById('app').innerHTML = html;
window.__ridgeline = { cfg, ctx };
demoBar.init();
initNav();
initHero(cfg);
document.documentElement.classList.add('is-ready');
