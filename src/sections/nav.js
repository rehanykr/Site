import { esc } from '../lib/dom.js';
import { pitchMark, icons } from '../lib/icons.js';

/** Logo image, or the generated wordmark (pitch mark + company name in Fraunces). */
export function brandMark(cfg, { cls = '' } = {}) {
  const logo = cfg.logo || {};
  if (logo.src) {
    const img = `<img class="logo__img" src="${esc(logo.src)}" alt="${esc(logo.alt || cfg.companyName)}" height="28" decoding="async">`;
    return `<span class="logo ${logo.chip ? 'logo--chip' : ''} ${cls}">${img}</span>`;
  }
  return `<span class="wordmark ${cls}">${pitchMark({ width: 22, cls: 'wordmark__mark' })}<span class="wordmark__name">${esc(cfg.companyName)}</span></span>`;
}

export function navLinks(cfg) {
  const s = cfg.sections || {};
  return [
    s.services !== false && cfg.services?.length && ['#services', 'Services'],
    s.projects !== false && cfg.projects?.length && ['#work', 'Our work'],
    s.process !== false && cfg.process?.length && ['#process', 'Process'],
    s.faq !== false && cfg.faq?.length && ['#faq', 'FAQ']
  ].filter(Boolean);
}

export function render(cfg, ctx) {
  const links = navLinks(cfg);
  const { contact } = ctx;
  return `
<header class="nav" data-nav>
  <div class="nav__inner wrap">
    <a class="nav__brand" href="#top" aria-label="${esc(cfg.companyName)}, back to top">${brandMark(cfg)}</a>
    <nav class="nav__links" aria-label="Main">
      ${links.map(([href, t]) => `<a class="nav__link" href="${href}"><span>${t}</span></a>`).join('')}
    </nav>
    <a class="btn btn--primary btn--sm nav__cta" href="#quote" data-quote-open data-magnetic><span>Get a quote</span>${icons.arrow('btn__arrow')}</a>
    <button class="nav__menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>Menu</button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden data-lenis-prevent>
  <div class="menu__top wrap">
    <span class="menu__brand">${brandMark(cfg)}</span>
    <button class="menu__close" type="button" data-menu-close>Close</button>
  </div>
  <nav class="menu__links wrap" aria-label="Menu">
    ${links.map(([href, t]) => `<a class="menu__link" href="${href}" data-menu-link><span class="line"><span class="line__inner">${t}</span></span></a>`).join('')}
    <a class="menu__link" href="#quote" data-menu-link><span class="line"><span class="line__inner">Get a quote</span></span></a>
  </nav>
  <div class="menu__foot wrap">
    ${contact.tel ? `<a class="menu__phone" href="${contact.tel}" data-track="call_click">${icons.phone()}<span>${esc(contact.phoneDisplay)}</span></a>` : ''}
    <a class="btn btn--primary menu__quote" href="#quote" data-quote-open><span>Get a quote</span>${icons.arrow('btn__arrow')}</a>
  </div>
</div>`;
}
