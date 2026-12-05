import { esc } from '../lib/dom.js';
import { sectionHead } from './_shared.js';

export const enabled = (cfg) => cfg.sections?.process !== false && cfg.process?.length > 0;

export function render(cfg, ctx) {
  return `
<section class="process section" id="process" aria-labelledby="process-title">
  <div class="wrap">
    ${sectionHead({ num: ctx.num('process'), label: 'Process', title: 'How it <em>works</em>', id: 'process-title' })}
    <div class="process__rail">
      <span class="process__line" aria-hidden="true" data-process-line></span>
      <ol class="process__steps" style="--n:${cfg.process.length}">
        ${cfg.process
          .map(
            (p, i) => `<li class="step">
          <span class="step__num tnum" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3 class="step__name">${esc(p.name)}</h3>
          <p class="step__desc">${esc(p.description || '')}</p>
        </li>`
          )
          .join('')}
      </ol>
    </div>
  </div>
</section>`;
}
