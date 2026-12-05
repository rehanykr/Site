import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { picture } from '../lib/media.js';
import { sectionHead } from './_shared.js';

export const enabled = (cfg) => cfg.sections?.materials !== false && cfg.materials?.length > 0;

export function render(cfg, ctx) {
  const items = cfg.materials.slice(0, 6);
  const controls = `<div class="materials__controls" aria-label="Scroll materials">
      <button class="icon-btn" type="button" data-mat-prev aria-label="Previous materials">${icons.arrowLeft()}</button>
      <button class="icon-btn" type="button" data-mat-next aria-label="Next materials">${icons.arrow()}</button>
    </div>`;
  return `
<section class="materials section section--deep" id="materials" aria-labelledby="materials-title">
  <div class="wrap">
    ${sectionHead({ num: ctx.num('materials'), label: 'Materials', title: 'Materials we <em>install</em>', id: 'materials-title', aside: controls })}
  </div>
  <ul class="materials__track" data-mat-track data-lenis-prevent-horizontal tabindex="0" aria-label="Materials">
    ${items
      .map(
        (m) => `<li class="mat">
        <div class="mat__media">${picture({ src: m.image, alt: m.alt || m.name, sizes: '(min-width: 1024px) 24vw, 72vw', width: 1024, height: 1536 })}</div>
        <h3 class="mat__name">${esc(m.name)}</h3>
        <p class="mat__desc">${esc(m.description || '')}</p>
      </li>`
      )
      .join('')}
  </ul>
</section>`;
}
