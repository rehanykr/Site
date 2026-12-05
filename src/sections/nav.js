import { esc } from '../lib/dom.js';
import { icons, roofMark } from '../lib/icons.js';

export const NAV = [
  ['services', 'Services', '#services'],
  ['materials', 'Materials', '#materials'],
  ['process', 'How we work', '#how-we-work'],
  ['work', 'Our work', '#our-work'],
  ['quote', 'Quote', '#quote'],
  ['locations', 'Locations', '#locations']
];

export const navItems = (cfg) => NAV.filter(([k]) => cfg.sections?.[k] !== false);

export function brandMark(cfg) {
  if (cfg.logo?.src) return `<img class="brand__logo" src="${esc(cfg.logo.src)}" alt="${esc(cfg.logo.alt || cfg.companyName)}">`;
  return `<span class="brand__word">${roofMark('brand__mark')}<span>${esc(cfg.companyName)}</span></span>`;
}

export function render(cfg, ctx) {
  const items = navItems(cfg);
  const quote = cfg.sections?.quote !== false;
  return `
<header class="nav" data-nav>
  <div class="nav__bar">
    <a class="brand" href="#top" aria-label="${esc(cfg.companyName)}, back to top">${brandMark(cfg)}</a>
    <nav class="nav__links" aria-label="Main">
      ${items.map(([, label, href]) => `<a class="nav__link" href="${href}">${esc(label)}</a>`).join('')}
    </nav>
    ${quote ? `<a class="pill pill--fill nav__cta" href="#quote" data-quote-open>Get a Quote</a>` : ''}
    <button class="pill pill--light nav__menu" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>
      <span data-menu-label>Menu</span><span class="nav__menu-icon">${icons.menu('nav__menu-open')}${icons.close('nav__menu-close')}</span>
    </button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden data-menu>
  <nav class="menu__inner" aria-label="Main">
    <ol class="menu__list">
      ${items
        .map(
          ([, label, href], i) =>
            `<li><a class="menu__link" href="${href}" data-menu-link><span class="menu__text">${esc(label)}</span><span class="menu__num">${String(i + 1).padStart(2, '0')}</span></a></li>`
        )
        .join('')}
    </ol>
    <div class="menu__foot">
      ${quote ? `<a class="pill pill--fill pill--block" href="#quote" data-quote-open data-menu-link>Get a Quote</a>` : ''}
      ${ctx.contact.tel ? `<a class="menu__phone" href="${ctx.contact.tel}" data-track="call_click">Call ${esc(ctx.contact.phoneDisplay)}</a>` : ''}
    </div>
  </nav>
</div>`;
}
