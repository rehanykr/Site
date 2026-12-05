import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { picture } from '../lib/media.js';
import { sectionHead } from './_shared.js';

export const enabled = (cfg) => cfg.sections?.services !== false && cfg.services?.length > 0;

export function render(cfg, ctx) {
  const items = cfg.services;
  return `
<section class="services section" id="services" aria-labelledby="services-title">
  <div class="wrap">
    ${sectionHead({ num: ctx.num('services'), label: 'Services', title: 'What we <em>do</em>', id: 'services-title' })}
    <ol class="svc-list" data-svc-list>
      ${items
        .map(
          (s, i) => `
      <li class="svc">
        <a class="svc__link" href="#quote" data-quote-open data-service="${esc(s.name)}" data-index="${i}">
          <span class="svc__num label tnum">${String(i + 1).padStart(2, '0')}</span>
          <span class="svc__name display-m">${esc(s.name)}</span>
          <span class="svc__desc">${esc(s.description || '')}</span>
          <span class="svc__thumb" aria-hidden="true">${picture({ src: s.image, alt: '', sizes: '96px', width: 640, height: 800 })}</span>
          <span class="svc__arrow" aria-hidden="true">${icons.arrow()}</span>
        </a>
      </li>`
        )
        .join('')}
    </ol>
  </div>
  <div class="svc-cursor" aria-hidden="true" data-svc-cursor>
    ${items
      .map((s, i) => `<div class="svc-cursor__img" data-index="${i}">${picture({ src: s.image, alt: '', sizes: '280px', width: 640, height: 820 })}</div>`)
      .join('')}
  </div>
</section>`;
}
