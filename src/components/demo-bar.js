import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';

const KEY = 'ridgeline:demo-bar-dismissed';

export function render(cfg) {
  if (!cfg.demoMode) return '';
  return `<div class="demo-bar" role="region" aria-label="About this concept" data-demo-bar>
    <p class="demo-bar__text"><span class="demo-bar__long">A concept website made for ${esc(cfg.companyName)} by Oakmint.</span><span class="demo-bar__short">A concept by Oakmint.</span>
      <a class="demo-bar__link" href="${esc(cfg.oakmint?.contactUrl || '#')}" target="_blank" rel="noopener">Make it yours ${icons.arrow('demo-bar__arrow')}</a></p>
    <button class="demo-bar__close" type="button" aria-label="Dismiss" data-demo-close>${icons.close()}</button>
  </div>`;
}

/** The bar sits in flow at the top of the page, so it never covers content. Dismissal removes it. */
export function init(root = document) {
  const bar = root.querySelector('[data-demo-bar]');
  if (!bar) return;
  try {
    if (sessionStorage.getItem(KEY)) {
      bar.remove();
      document.documentElement.classList.remove('has-demo-bar');
      return;
    }
  } catch {}
  document.documentElement.classList.add('has-demo-bar');
  bar.querySelector('[data-demo-close]')?.addEventListener('click', () => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    bar.remove();
    document.documentElement.classList.remove('has-demo-bar');
    window.dispatchEvent(new Event('ridgeline:layout'));
  });
}
