import { esc } from '../lib/dom.js';
import { sectionHead } from './_shared.js';

export const enabled = (cfg) => cfg.sections?.areas !== false && cfg.areas?.length > 0;

export function render(cfg, ctx) {
  return `
<section class="areas section section--deep" id="areas" aria-labelledby="areas-title">
  <div class="wrap grid">
    <div class="areas__head">${sectionHead({ num: ctx.num('areas'), label: 'Service area', title: 'Where we <em>work</em>', id: 'areas-title' })}</div>
    <div class="areas__body">
      <ul class="areas__list">${cfg.areas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
      <p class="areas__note">Not sure we cover you? <a class="ilink" href="#quote" data-quote-open>Message us.</a></p>
    </div>
  </div>
</section>`;
}
