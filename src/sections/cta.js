import { esc } from '../lib/dom.js';
import { icons, channelIcon } from '../lib/icons.js';
import { CHANNEL, channelOf } from '../components/quote/steps.js';

export const enabled = () => true;

export function render(cfg, ctx) {
  const ch = channelOf(cfg);
  const { contact } = ctx;
  return `
<section class="cta" id="contact" aria-labelledby="cta-title" data-cta>
  <svg class="cta__pitch" viewBox="0 0 1000 245" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M-20 255 L500 0 L1020 255" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>
  <div class="wrap cta__inner">
    <h2 class="display-l cta__title" id="cta-title">Let’s look at <em>your</em> roof.</h2>
    <div class="cta__actions">
      <a class="btn btn--on-accent" href="#quote" data-quote-open data-magnetic>${channelIcon(ch, 'btn__icon')}<span>${CHANNEL[ch].band}</span>${icons.arrow('btn__arrow')}</a>
      ${contact.tel ? `<a class="btn btn--secondary btn--on-accent-outline" href="${contact.tel}" data-track="call_click"><span>Call ${esc(contact.phoneDisplay)}</span></a>` : ''}
    </div>
  </div>
</section>`;
}
