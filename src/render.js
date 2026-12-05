// config → page HTML. Sections are added here one at a time as they're approved.
import { contactInfo } from './lib/contact.js';
import * as demoBar from './sections/demo-bar.js';
import * as nav from './sections/nav.js';
import * as hero from './sections/hero.js';

export function renderPage(cfg) {
  const ctx = { contact: contactInfo(cfg) };
  return {
    ctx,
    html: `${demoBar.render(cfg)}
<a class="skip" href="#main">Skip to content</a>
${nav.render(cfg, ctx)}
<main id="main" tabindex="-1">
${hero.render(cfg, ctx)}
</main>`
  };
}
