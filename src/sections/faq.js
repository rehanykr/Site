import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { sectionHead } from './_shared.js';

/** FAQ items whose answer depends on a business fact are hidden unless that fact is set. */
export function faqItems(cfg) {
  return (cfg.faq || [])
    .filter((f) => f?.q && f?.a)
    .filter((f) => !f.requires || !!cfg[f.requires])
    .map((f) => ({ q: f.q, a: f.a.replace(/\{(\w+)\}/g, (_, k) => cfg[k] ?? '') }))
    .slice(0, 6);
}

export const enabled = (cfg) => cfg.sections?.faq !== false && faqItems(cfg).length > 0;

export function render(cfg, ctx) {
  const items = faqItems(cfg);
  return `
<section class="faq section" id="faq" aria-labelledby="faq-title">
  <div class="wrap grid">
    <div class="faq__head">${sectionHead({ num: ctx.num('faq'), label: 'FAQ', title: 'Good <em>questions</em>', id: 'faq-title' })}</div>
    <div class="faq__list" data-faq>
      ${items
        .map(
          (f, i) => `<div class="faq__item">
        <h3 class="faq__q">
          <button type="button" class="faq__btn" id="faq-q${i}" aria-expanded="false" aria-controls="faq-a${i}">
            <span>${esc(f.q)}</span>${icons.plus('faq__icon')}
          </button>
        </h3>
        <div class="faq__a" id="faq-a${i}" role="region" aria-labelledby="faq-q${i}">
          <div class="faq__a-inner"><p>${esc(f.a)}</p></div>
        </div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>`;
}
