import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';

export function render(cfg) {
  if (!cfg.demoMode) return '';
  const link = cfg.oakmint?.contactUrl;
  return `<div class="demo" role="note" data-demo>
  <p>A concept website made for ${esc(cfg.companyName)} by Oakmint.${link ? ` <a href="${esc(link)}" target="_blank" rel="noopener">Make it yours</a>` : ''}</p>
  <button class="demo__close" type="button" aria-label="Hide this note" data-demo-close>${icons.close()}</button>
</div>`;
}

export function init() {
  const bar = document.querySelector('[data-demo]');
  if (!bar) return;
  const hide = () => {
    bar.remove();
    document.documentElement.classList.remove('has-demo');
  };
  try {
    if (sessionStorage.getItem('ridgeline:demo-hidden')) return hide();
  } catch {}
  document.documentElement.classList.add('has-demo');
  bar.querySelector('[data-demo-close]').addEventListener('click', () => {
    try {
      sessionStorage.setItem('ridgeline:demo-hidden', '1');
    } catch {}
    hide();
  });
}
