import { esc } from '../lib/dom.js';
import { steps } from '../components/quote/steps.js';
import { sectionHead } from './_shared.js';

export const enabled = () => true;

export function render(cfg, ctx) {
  const first = steps(cfg)[0];
  const { contact } = ctx;
  const firstBody =
    first.type === 'choice'
      ? `<div class="q-options" role="group" aria-labelledby="quote-inline-q">
          ${first.options
            .map(
              (o, i) => `<button type="button" class="q-opt" data-inline-answer="${esc(o)}"><span class="q-opt__key tnum" aria-hidden="true">${i + 1}</span><span class="q-opt__text">${esc(o)}</span></button>`
            )
            .join('')}
        </div>`
      : `<a class="btn btn--primary" href="#quote" data-quote-open><span>Start</span></a>`;
  return `
<section class="quote section" id="quote" aria-labelledby="quote-title">
  <div class="wrap grid">
    <div class="quote__head">
      ${sectionHead({ num: ctx.num('quote'), label: 'Quote', title: 'Get a quote in under a <em>minute</em>', id: 'quote-title' })}
      <p class="quote__intro">Six quick questions, then your message opens ready to send. Nothing is sent until you press send.</p>
    </div>
    <div class="quote__inline" data-quote-inline>
      <p class="label tnum quote__step">Step 1 of ${steps(cfg).length}</p>
      <h3 class="display-m quote__q" id="quote-inline-q">${esc(first.title)}</h3>
      ${firstBody}
      ${contact.tel ? `<p class="quote__call">Prefer to talk? <a class="ilink" href="${contact.tel}" data-track="call_click">Call ${esc(contact.phoneDisplay)}</a></p>` : ''}
    </div>
  </div>
</section>`;
}
