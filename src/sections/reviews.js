import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { sectionLabel } from './_shared.js';

const real = (cfg) => (cfg.reviews || []).filter((r) => r && r.quote);

export const enabled = (cfg) => cfg.sections?.reviews !== false && (real(cfg).length > 0 || cfg.demoMode);

export function ratingLine(cfg) {
  const r = Number(cfg.rating);
  const n = Number(cfg.reviewCount);
  if (!r || !n) return '';
  return `${r.toFixed(1)} on Google · ${n.toLocaleString(cfg.locale || 'en-GB')} reviews`;
}

export function render(cfg, ctx) {
  const items = real(cfg);
  const rating = ratingLine(cfg);
  const head = `<div class="reviews__head">${sectionLabel(ctx.num('reviews'), 'Reviews')}${rating ? `<p class="label reviews__rating">${esc(rating)}</p>` : ''}</div>`;

  if (!items.length) {
    // Demo mode only: show the empty slot so the owner can see where their reviews will go.
    return `
<section class="reviews section" id="reviews" aria-label="Reviews">
  <div class="wrap">
    ${head}
    <div class="reviews__placeholder">
      <p class="display-m">Your Google reviews will appear here.</p>
      <p class="reviews__placeholder-note">Shown only in this concept. We add your real reviews, word for word, before the site goes live.</p>
    </div>
  </div>
</section>`;
  }

  return `
<section class="reviews section" id="reviews" aria-label="Reviews" data-reviews>
  <div class="wrap">
    ${head}
    <div class="reviews__stage" aria-roledescription="carousel" aria-label="Customer reviews">
      ${items
        .map(
          (r, i) => `<figure class="review${i === 0 ? ' is-active' : ''}" data-review="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${items.length}" ${i === 0 ? '' : 'hidden'}>
        <blockquote class="review__quote display-m"><span class="review__mark" aria-hidden="true">“</span>${esc(r.quote)}</blockquote>
        <figcaption class="review__by label">${esc([r.name, r.suburb, r.source].filter(Boolean).join(' · '))}</figcaption>
      </figure>`
        )
        .join('')}
    </div>
    ${
      items.length > 1
        ? `<div class="reviews__nav">
      <button class="icon-btn" type="button" data-review-prev aria-label="Previous review">${icons.arrowLeft()}</button>
      <span class="label tnum reviews__count" aria-live="polite"><span data-review-index>1</span> / ${items.length}</span>
      <button class="icon-btn" type="button" data-review-next aria-label="Next review">${icons.arrow()}</button>
    </div>`
        : ''
    }
  </div>
</section>`;
}
