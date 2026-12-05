import { esc, italicise } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { picture } from '../lib/media.js';
import { sampleTag } from './_shared.js';

export function trustFacts(cfg) {
  return (cfg.trust || [])
    .map((t) => {
      if (!t || t.value === '' || t.value == null) return '';
      if (t.value === 'auto') {
        const y = Number(cfg.foundedYear);
        if (!y) return '';
        const years = new Date().getFullYear() - y;
        return years > 0 ? `${years} ${t.label}` : '';
      }
      return `${t.value} ${t.label}`.trim();
    })
    .filter(Boolean)
    .slice(0, 3);
}

export const heroLabel = (cfg) =>
  [cfg.city, cfg.foundedYear ? `Roofing since ${cfg.foundedYear}` : ''].filter(Boolean).join(' · ');

export const headlineText = (cfg) => (Array.isArray(cfg.hero.headline) ? cfg.hero.headline.join(' ') : String(cfg.hero.headline || ''));

function actions(cfg, ctx, { dark = false } = {}) {
  const { contact } = ctx;
  return `<div class="hero__actions" data-hero-fade>
    <a class="btn btn--primary" href="#quote" data-quote-open data-magnetic><span>Get a quote</span>${icons.arrow('btn__arrow')}</a>
    ${contact.tel ? `<a class="btn btn--secondary${dark ? ' btn--on-dark' : ''}" href="${contact.tel}" data-track="call_click"><span>Call ${esc(contact.phoneDisplay)}</span></a>` : ''}
  </div>`;
}

function foot(cfg, { dark = false } = {}) {
  const facts = trustFacts(cfg);
  return `<div class="hero__foot wrap${dark ? ' hero__foot--dark' : ''}" data-hero-late>
    <span class="hero__rule" aria-hidden="true"></span>
    <ul class="hero__trust label" aria-label="About us">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
    <span class="hero__cue label" aria-hidden="true">Scroll<span class="hero__cue-line"></span></span>
  </div>`;
}

function framed(cfg, ctx) {
  const h = cfg.hero;
  const label = heroLabel(cfg);
  return `
<section class="hero hero--framed" id="top" aria-labelledby="hero-title" data-hero="framed">
  <div class="hero__stage">
    <div class="hero__grid wrap">
      <div class="hero__copy">
        ${label ? `<p class="label hero__label" data-hero-fade>${esc(label)}</p>` : ''}
        <h1 class="display-xl hero__title" id="hero-title" data-split-lines>${italicise(headlineText(cfg), h.italicWord)}</h1>
        ${h.support ? `<p class="hero__support" data-hero-fade>${esc(h.support)}</p>` : ''}
        ${actions(cfg, ctx)}
      </div>
      <figure class="hero__frame" data-hero-frame>
        <div class="hero__media" data-hero-media>
          ${picture({ src: h.image, alt: h.alt || '', eager: true, position: h.imagePosition, sizes: '(min-width: 1024px) 100vw, 100vw', width: 1600, height: 2000, cls: 'hero__picture', imgCls: 'hero__img' })}
          <span class="hero__shade" aria-hidden="true"></span>
        </div>
        ${h.caption ? `<figcaption class="hero__caption label" data-hero-caption>Recent project — ${esc(h.caption)}</figcaption>` : ''}
        ${sampleTag(cfg, h)}
      </figure>
    </div>
    ${foot(cfg)}
  </div>
</section>`;
}

function fullbleed(cfg, ctx) {
  const h = cfg.hero;
  const label = heroLabel(cfg);
  return `
<section class="hero hero--fullbleed" id="top" aria-labelledby="hero-title" data-hero="fullbleed">
  <figure class="hero__bg" data-hero-frame>
    <div class="hero__media" data-hero-media>
      ${picture({ src: h.imageWide || h.image, alt: h.alt || '', eager: true, position: h.imagePosition, sizes: '100vw', width: 2400, height: 1350, cls: 'hero__picture', imgCls: 'hero__img' })}
      <span class="hero__shade" aria-hidden="true"></span>
    </div>
    ${sampleTag(cfg, h)}
  </figure>
  <div class="hero__grid wrap">
    <div class="hero__copy">
      ${label ? `<p class="label hero__label" data-hero-fade>${esc(label)}</p>` : ''}
      <h1 class="display-xl hero__title" id="hero-title" data-split-lines>${italicise(headlineText(cfg), h.italicWord)}</h1>
      ${h.support ? `<p class="hero__support" data-hero-fade>${esc(h.support)}</p>` : ''}
      ${actions(cfg, ctx, { dark: true })}
    </div>
  </div>
  ${foot(cfg, { dark: true })}
</section>`;
}

export function render(cfg, ctx) {
  return cfg.hero?.variant === 'fullbleed' ? fullbleed(cfg, ctx) : framed(cfg, ctx);
}
