import { esc } from '../lib/dom.js';
import { picture } from '../lib/media.js';
import { sectionHead, sampleTag } from './_shared.js';

export const enabled = (cfg) =>
  cfg.sections?.projects !== false && (cfg.projects?.length > 0 || !!cfg.beforeAfter);

// slot shapes for an asymmetric editorial layout: large 2:3, two stacked 4:3, wide 16:9, then 4:3 + 2:3
const SHAPES = [
  [1600, 2400],
  [1600, 1200],
  [1600, 1200],
  [2400, 1350],
  [1600, 1200],
  [1600, 2400]
];
const SIZES = [
  '(min-width: 1024px) 42vw, 100vw',
  '(min-width: 1024px) 34vw, 100vw',
  '(min-width: 1024px) 34vw, 100vw',
  '(min-width: 1024px) 84vw, 100vw',
  '(min-width: 1024px) 34vw, 100vw',
  '(min-width: 1024px) 34vw, 100vw'
];

export const caption = (p) => [p.location, p.roofType, p.year].filter(Boolean).join(' · ');

function beforeAfter(cfg) {
  const ba = cfg.beforeAfter;
  if (!ba?.before || !ba?.after) return '';
  return `
  <figure class="ba" data-ba>
    <div class="ba__frame" data-ba-frame style="--pos:50%">
      <div class="ba__img ba__img--after">${picture({ src: ba.after, alt: ba.afterAlt || 'After', sizes: '(min-width: 1024px) 84vw, 100vw', width: 2400, height: 1350 })}</div>
      <div class="ba__img ba__img--before" aria-hidden="false">${picture({ src: ba.before, alt: ba.beforeAlt || 'Before', sizes: '(min-width: 1024px) 84vw, 100vw', width: 2400, height: 1350 })}</div>
      <span class="ba__tag ba__tag--before label">Before</span>
      <span class="ba__tag ba__tag--after label">After</span>
      <div class="ba__handle" role="slider" tabindex="0" aria-label="Before and after comparison" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% before" data-ba-handle>
        <span class="ba__knob" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span>
      </div>
    </div>
    ${ba.caption ? `<figcaption class="label work__cap">${esc(ba.caption)}</figcaption>` : ''}
  </figure>`;
}

export function render(cfg, ctx) {
  const items = (cfg.projects || []).slice(0, 6);
  return `
<section class="work section" id="work" aria-labelledby="work-title">
  <div class="wrap">
    ${sectionHead({ num: ctx.num('projects'), label: 'Our work', title: 'Recent <em>roofs</em>', id: 'work-title' })}
    ${
      items.length
        ? `<ul class="work__grid work__grid--n${items.length}">
      ${items
        .map((p, i) => {
          const [w, h] = SHAPES[i];
          return `<li class="work__item work__item--${i + 1}">
          <figure>
            <button class="work__open" type="button" data-lightbox-open="${i}" aria-label="View larger: ${esc(p.roofType || 'project')}${p.location ? `, ${esc(p.location)}` : ''}">
              <span class="work__media" data-reveal-img>${picture({ src: p.image, alt: p.alt || p.roofType || '', sizes: SIZES[i], width: w, height: h })}</span>
            </button>
            <figcaption class="work__cap label">${esc(caption(p))}${sampleTag(cfg, p)}</figcaption>
          </figure>
        </li>`;
        })
        .join('')}
    </ul>`
        : ''
    }
    ${beforeAfter(cfg)}
  </div>
</section>`;
}
