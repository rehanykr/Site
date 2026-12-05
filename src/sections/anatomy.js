import { esc } from '../lib/dom.js';
import { roofSvg } from '../lib/roof-svg.js';
import { sectionLabel, textLink } from './_shared.js';

export const LAYERS = [
  { name: 'Roof deck', text: 'Solid, dry boards. Anything rotten gets replaced, not covered up.' },
  { name: 'Underlayment', text: 'A waterproof membrane under everything: the second line of defence.' },
  { name: 'Flashing', text: 'Metal at every joint, valley and chimney, where most leaks begin.' },
  { name: 'Roof covering', text: 'Shingles, tile, slate or metal, laid to the manufacturer’s spec.' },
  { name: 'Ridge & ventilation', text: 'Lets the roof breathe, so heat and damp don’t build up underneath.' }
];

export const enabled = (cfg) => cfg.sections?.anatomy !== false;

export function render(cfg, ctx) {
  return `
<section class="anatomy section" id="anatomy" aria-labelledby="anatomy-title">
  <div class="anatomy__pin" data-anatomy-pin>
    <div class="wrap anatomy__grid">
      <header class="anatomy__head">
        ${sectionLabel(ctx.num('anatomy'), 'Anatomy')}
        <h2 class="display-l section-title" id="anatomy-title">Anatomy of a <em>roof</em></h2>
      </header>
      <div class="anatomy__drawing" data-anatomy-drawing>${roofSvg({ upto: 5, active: 0 })}</div>
      <ol class="anatomy__captions" data-anatomy-captions>
        ${LAYERS.map(
          (l, i) => `<li class="anatomy__cap" data-layer="${i + 1}">
            <span class="label tnum anatomy__cap-num">${String(i + 1).padStart(2, '0')}</span>
            <h3 class="anatomy__cap-name">${esc(l.name)}</h3>
            <p class="anatomy__cap-text">${esc(l.text)}</p>
          </li>`
        ).join('')}
      </ol>
      <div class="anatomy__end" data-anatomy-end>
        <p class="display-m anatomy__end-line">Every layer, <em>every</em> time.</p>
        ${textLink('#quote', 'Get a quote', 'data-quote-open')}
      </div>
    </div>
  </div>
  <ol class="anatomy__steps wrap" aria-label="Roof layers, step by step">
    ${LAYERS.map(
      (l, i) => `<li class="anatomy__step">
        <div class="anatomy__step-drawing" data-step-drawing>${roofSvg({ upto: i + 1, active: i + 1, title: `${l.name} added to the roof cross-section`, idSuffix: `-s${i + 1}` })}</div>
        <p class="label tnum">${String(i + 1).padStart(2, '0')} — ${esc(l.name)}</p>
        <p class="anatomy__cap-text">${esc(l.text)}</p>
      </li>`
    ).join('')}
    <li class="anatomy__step anatomy__step--end">
      <p class="display-m anatomy__end-line">Every layer, <em>every</em> time.</p>
      ${textLink('#quote', 'Get a quote', 'data-quote-open')}
    </li>
  </ol>
</section>`;
}
