// Pure render: config → page HTML. Used by the browser (main.js) and by `npm run brand` (pre-render).
import { contactInfo } from './lib/locale.js';
import * as demoBar from './components/demo-bar.js';
import * as nav from './sections/nav.js';
import * as hero from './sections/hero.js';
import * as statement from './sections/statement.js';
import * as services from './sections/services.js';
import * as anatomy from './sections/anatomy.js';
import * as materials from './sections/materials.js';
import * as processSection from './sections/process.js';
import * as projects from './sections/projects.js';
import * as reviews from './sections/reviews.js';
import * as areas from './sections/areas.js';
import * as quote from './sections/quote.js';
import * as faq from './sections/faq.js';
import * as cta from './sections/cta.js';
import * as footer from './sections/footer.js';

// Numbered sections, in page order. Labels number only the sections that are shown.
export const ORDER = [
  ['statement', statement],
  ['services', services],
  ['anatomy', anatomy],
  ['materials', materials],
  ['process', processSection],
  ['projects', projects],
  ['reviews', reviews],
  ['areas', areas],
  ['quote', quote],
  ['faq', faq]
];

export function buildContext(cfg) {
  const shown = ORDER.filter(([, m]) => m.enabled(cfg)).map(([k]) => k);
  return {
    contact: contactInfo(cfg),
    shown,
    num: (key) => shown.indexOf(key) + 1
  };
}

export function renderPage(cfg) {
  const ctx = buildContext(cfg);
  const main = ORDER.filter(([k]) => ctx.shown.includes(k))
    .map(([, m]) => m.render(cfg, ctx))
    .join('');
  return {
    ctx,
    html: `${demoBar.render(cfg)}
<a class="skip-link" href="#main">Skip to content</a>
${nav.render(cfg, ctx)}
<main id="main" tabindex="-1">
${hero.render(cfg, ctx)}
<div class="after-hero" data-after-hero>
${main}
${cta.render(cfg, ctx)}
</div>
</main>
${footer.render(cfg, ctx)}`
  };
}
