import { esc } from '../lib/dom.js';
import { icons } from '../lib/icons.js';
import { brandMark } from './nav.js';

const SOCIAL = { instagram: 'Instagram', facebook: 'Facebook', google: 'Google' };

export const enabled = () => true;

export function render(cfg, ctx) {
  const { contact } = ctx;
  const socials = Object.entries(contact.socials || {}).filter(([k, v]) => v && SOCIAL[k]);
  const year = new Date().getFullYear();
  const col = (title, body) => (body ? `<div class="footer__col"><h2 class="label footer__h">${title}</h2>${body}</div>` : '');
  return `
<footer class="footer" id="footer">
  <div class="wrap">
    <div class="footer__top">
      <a class="footer__brand" href="#top" aria-label="${esc(cfg.companyName)}, back to top">${brandMark(cfg, { cls: 'on-dark' })}</a>
    </div>
    <div class="footer__grid">
      ${col(
        'Contact',
        [
          contact.tel && `<a class="flink" href="${contact.tel}" data-track="call_click">${esc(contact.phoneDisplay)}</a>`,
          contact.email && `<a class="flink" href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>`,
          contact.address && `<p>${esc(contact.address)}</p>`
        ]
          .filter(Boolean)
          .join('')
      )}
      ${col('Hours', contact.hours ? `<p>${esc(contact.hours)}</p>` : '')}
      ${col('Areas', cfg.areas?.length ? `<p>${cfg.areas.map(esc).join(', ')}</p>` : cfg.city ? `<p>${esc(cfg.city)}</p>` : '')}
      ${col(
        'Follow',
        socials.length
          ? `<ul class="footer__social">${socials
              .map(([k, v]) => `<li><a class="flink" href="${esc(v)}" rel="noopener" target="_blank">${icons[k]?.() || ''}<span>${SOCIAL[k]}</span></a></li>`)
              .join('')}</ul>`
          : ''
      )}
    </div>
    <div class="footer__legal">
      <p>© ${year} ${esc(cfg.companyName)}. All rights reserved.</p>
      ${cfg.website?.credit !== false ? `<p>Website by <a class="flink" href="${esc(cfg.oakmint?.contactUrl || '#')}" rel="noopener" target="_blank">Oakmint</a></p>` : ''}
    </div>
  </div>
</footer>`;
}
