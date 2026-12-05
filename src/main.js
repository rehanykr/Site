// Boot: load config → apply theme → render sections → init behaviour + motion.
import './styles/index.css';
import { loadConfig } from './config/load.js';
import { applyTheme } from './theme/apply.js';
import { renderPage } from './render.js';
import { applyMeta } from './seo.js';
import { init } from './app.js';

async function boot() {
  const cfg = await loadConfig();
  applyTheme(cfg);
  applyMeta(cfg);
  const app = document.getElementById('app');
  const { html, ctx } = renderPage(cfg);
  app.innerHTML = html; // a pre-rendered (baked) page is re-rendered from the same config, so markup matches
  window.__ridgeline = { cfg, ctx };
  init(cfg, ctx);
}

boot();
