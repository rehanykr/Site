import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { picture } from '../lib/media.js';

export const slideCaption = (p) => [p.town, [p.roofType, p.material].filter(Boolean).join(', ')].filter(Boolean).join(' · ');

export function render(cfg, ctx) {
  const h = cfg.hero || {};
  const { contact } = ctx;
  const slides = (cfg.projects || []).filter((p) => p.hero).slice(0, 6);
  const both = contact.tel && contact.whatsapp;
  const second = both
    ? `<button class="tlink hero__more" type="button" aria-expanded="false" aria-controls="hero-contact" data-hero-more>Call or WhatsApp${icons.chevron('tlink__chev')}</button>`
    : contact.tel
      ? `<a class="tlink" href="${contact.tel}" data-track="call_click">Call ${esc(contact.phoneDisplay)}${icons.chevron('tlink__chev')}</a>`
      : contact.whatsapp
        ? `<a class="tlink" href="${contact.whatsapp}" data-track="whatsapp_click">WhatsApp us${icons.chevron('tlink__chev')}</a>`
        : '';
  return `
<section class="hero" id="top" aria-labelledby="hero-title">
  <div class="hero__copy wrap">
    ${h.label ? `<p class="label hero__label" data-hero-in>${esc(h.label)}</p>` : ''}
    <h1 class="hero__title" id="hero-title" data-hero-in>${esc(h.headline || cfg.companyName)}</h1>
    ${h.support ? `<p class="hero__support" data-hero-in>${esc(h.support)}</p>` : ''}
    <div class="hero__actions" data-hero-in>
      ${cfg.sections?.quote !== false ? `<a class="pill pill--fill" href="#quote" data-quote-open>Get a Quote</a>` : ''}
      ${second}
    </div>
    ${
      both
        ? `<div class="hero__contact" id="hero-contact" hidden data-hero-contact>
        <a class="pill pill--light" href="${contact.tel}" data-track="call_click">${icons.phone()}<span>Call ${esc(contact.phoneDisplay)}</span></a>
        <a class="pill pill--light" href="${contact.whatsapp}" target="_blank" rel="noopener" data-track="whatsapp_click">${icons.whatsapp()}<span>WhatsApp</span></a>
      </div>`
        : ''
    }
  </div>
  ${
    slides.length
      ? `<div class="hero__show" data-hero-in>
    <div class="show" role="region" aria-roledescription="carousel" aria-label="Recent projects" tabindex="0" data-show>
      ${slides
        .map(
          (p, i) => `<figure class="show__slide${i === 0 ? ' is-active' : ''}${p.image ? '' : ' show__slide--empty'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}: ${esc(slideCaption(p))}" ${i ? 'aria-hidden="true"' : ''} data-slide>
          ${picture({ src: p.image, alt: p.alt || slideCaption(p), sizes: '(min-width: 1440px) 1376px, calc(100vw - 32px)', eager: i === 0, cls: 'show__media' })}
          <figcaption class="show__cap">${esc(slideCaption(p))}</figcaption>
        </figure>`
        )
        .join('')}
      <span class="chip show__chip">Recent projects</span>
      ${
        slides.length > 1
          ? `<div class="show__dots" role="group" aria-label="Choose a project">${slides
              .map((p, i) => `<button type="button" class="show__dot" aria-label="Show ${esc(slideCaption(p))}" aria-current="${i === 0}" data-dot="${i}"></button>`)
              .join('')}</div>`
          : ''
      }
    </div>
  </div>`
      : ''
  }
</section>`;
}
