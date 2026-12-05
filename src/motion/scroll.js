// Scroll motion below the hero (brief §9.3). One gsap.matchMedia() with desktop / mobile / reduced branches;
// triggers are created in page order so refresh (and the Anatomy pin spacing) resolves top to bottom.
// Transform + opacity only.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FADE = [
  '.statement__label',
  '.statement__link',
  '.after-hero .section-head',
  '.svc',
  '.anatomy__head',
  '.anatomy__step',
  '.materials__controls',
  '.mat',
  '.step',
  '.work__cap',
  '.ba',
  '.reviews__head',
  '.reviews__stage',
  '.reviews__nav',
  '.reviews__placeholder',
  '.areas__body',
  '.quote__head',
  '.quote__inline',
  '.faq__head',
  '.faq__item',
  '.cta__inner > *'
].join(',');

export function initScroll() {
  const mm = gsap.matchMedia();
  mm.add(
    {
      desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)'
    },
    (ctx) => {
      const { desktop, mobile } = ctx.conditions;
      if (!desktop && !mobile) return;
      statement();
      fadeUps(); // positions are relative to page order; the Anatomy pin's spacing is picked up on refresh
      if (desktop) anatomyPinned();
      else anatomySteps();
      processLine(desktop);
      workImages();
      return () => document.querySelector('.anatomy')?.classList.remove('is-animated');
    }
  );
}

/* Fade-up for blocks: y 24 → 0, opacity 0 → 1, 0.8s expo.out, once at 85%. */
function fadeUps() {
  const els = gsap.utils.toArray(FADE);
  if (!els.length) return;
  gsap.set(els, { autoAlpha: 0, y: 24 });
  const show = (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, overwrite: true });
  ScrollTrigger.batch(els, {
    start: 'top 85%',
    once: true,
    onEnter: show,
    // already scrolled past (reload mid-page, anchor jump): show at once
    onLeave: (batch) => gsap.set(batch, { autoAlpha: 1, y: 0, overwrite: true })
  });
}

/* Statement: each word fills 25% → 100% in reading order, scrubbed. */
function statement() {
  const text = document.querySelector('[data-word-fill]');
  if (!text) return;
  const words = text.querySelectorAll('.w');
  gsap.set(words, { opacity: 0.25 });
  gsap.to(words, {
    opacity: 1,
    ease: 'none',
    stagger: 0.12,
    duration: 0.3,
    scrollTrigger: { trigger: text, start: 'top 80%', end: 'bottom 45%', scrub: true }
  });
}

/* Anatomy (desktop): pinned ~250vh, scrub 0.8; layers slide in from above in order, earlier ones stay. */
function anatomyPinned() {
  const section = document.querySelector('.anatomy');
  const pin = section?.querySelector('[data-anatomy-pin]');
  if (!pin) return;
  const layers = gsap.utils.toArray(pin.querySelectorAll('.roof-svg .lay'));
  const caps = gsap.utils.toArray(pin.querySelectorAll('.anatomy__cap'));
  const end = pin.querySelector('[data-anatomy-end]');
  section.classList.add('is-animated');

  gsap.set(layers, { autoAlpha: 0, y: -28 });
  gsap.set(caps, { opacity: 0.3, y: 0 });
  gsap.set(end, { autoAlpha: 0, y: 24 });

  let current = -1;
  const setActive = (i) => {
    if (i === current) return;
    current = i;
    layers.forEach((l, k) => l.classList.toggle('is-active', k === i));
    caps.forEach((c, k) => c.classList.toggle('is-active', k === i));
  };

  const n = layers.length;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: '+=250%',
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true
    },
    onUpdate() {
      const t = this.time();
      setActive(t < 0.02 || t >= n ? -1 : Math.min(n - 1, Math.floor(t)));
    }
  });
  layers.forEach((layer, i) => {
    tl.to(layer, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, i);
    tl.to(caps[i], { opacity: 1, duration: 0.35 }, i);
    if (i > 0) tl.to(caps[i - 1], { opacity: 0.3, duration: 0.35 }, i);
  });
  // End state: the whole roof; the captions give way to the closing line
  tl.to(caps[0].parentElement, { autoAlpha: 0, y: -16, duration: 0.45 }, n);
  tl.to(end, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, n + 0.3);
  tl.to({}, { duration: 0.5 }); // short hold before the pin releases
}

/* Anatomy (mobile): no pin; each step's new layer drops into place as the step enters. */
function anatomySteps() {
  document.querySelectorAll('[data-step-drawing]').forEach((d) => {
    const layer = d.querySelector('.lay.is-active');
    if (!layer) return;
    gsap.fromTo(
      layer,
      { autoAlpha: 0, y: -18 },
      { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: 0.15, scrollTrigger: { trigger: d, start: 'top 80%', once: true } }
    );
  });
}

/* Process: the hairline draws across (scaleX desktop, scaleY on the stacked mobile rail). */
function processLine(desktop) {
  const line = document.querySelector('[data-process-line]');
  if (!line) return;
  const axis = desktop ? 'scaleX' : 'scaleY';
  gsap.fromTo(
    line,
    { [axis]: 0 },
    {
      [axis]: 1,
      ease: 'none',
      scrollTrigger: { trigger: line.parentElement, start: desktop ? 'top 75%' : 'top 70%', end: desktop ? 'bottom 55%' : 'bottom 60%', scrub: true }
    }
  );
}

/* Our work: images clip-reveal from the bottom and settle from 1.12 (counter-translated mask, transforms only). */
function workImages() {
  document.querySelectorAll('[data-reveal-img]').forEach((media) => {
    const pic = media.querySelector('picture');
    const img = media.querySelector('img');
    if (!pic || !img) return;
    gsap.set(pic, { yPercent: 100 });
    gsap.set(img, { yPercent: -100, scale: 1.12, transition: 'none' });
    ScrollTrigger.create({
      trigger: media,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(pic, { yPercent: 0, duration: 1.1, ease: 'expo.inOut' });
        gsap.to(img, {
          yPercent: 0,
          duration: 1.1,
          ease: 'expo.inOut'
        });
        gsap.to(img, {
          scale: 1,
          duration: 1.6,
          ease: 'expo.out',
          delay: 0.1,
          onComplete: () => gsap.set(img, { clearProps: 'transform,transition' }) // hand hover back to CSS
        });
      }
    });
  });
}
