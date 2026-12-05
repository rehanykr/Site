import { esc } from '../lib/dom.js';
import { sectionLabel, textLink } from './_shared.js';

export const enabled = (cfg) => cfg.sections?.statement !== false && !!cfg.statement;

export function render(cfg, ctx) {
  const words = String(cfg.statement).split(/\s+/).filter(Boolean);
  const showLink = cfg.sections?.process !== false && cfg.process?.length;
  return `
<section class="statement section" id="approach" aria-label="Our approach">
  <div class="wrap grid">
    <div class="statement__label">${sectionLabel(ctx.num('statement'), 'Approach')}</div>
    <p class="statement__text" data-word-fill>${words.map((w) => `<span class="w">${esc(w)}</span>`).join(' ')}</p>
    ${showLink ? `<div class="statement__link">${textLink('#process', 'How we work')}</div>` : ''}
  </div>
</section>`;
}
