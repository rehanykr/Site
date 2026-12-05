// Hero: load choreography (≤1.6s), State B pin + frame expansion + curtain (desktop, framed), mobile wipe + parallax,
// full-bleed variant. Everything is built inside gsap.matchMedia() so resizing never breaks the pin.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitLines } from '../lib/split.js';

gsap.registerPlugin(ScrollTrigger);

const lerp = (a, b, t) => a + (b - a) * t;

/** object-fit: cover rectangle for an image of aspect `a` inside `box`, with object-position percentages. */
function cover(box, a, px = 0.5, py = 0.5) {
  const boxA = box.w / box.h;
  const w = a > boxA ? box.h * a : box.w;
  const h = a > boxA ? box.h : box.w / a;
  return { x: box.x + (box.w - w) * px, y: box.y + (box.h - h) * py, w, h };
}

const parsePos = (s = '50% 50%') => {
  const [x = '50%', y = '50%'] = String(s).split(/\s+/);
  return [parseFloat(x) / 100 || 0.5, parseFloat(y) / 100 || 0.5];
};

function whenImageReady(img) {
  if (!img) return Promise.resolve();
  if (img.complete && img.naturalWidth) return img.decode?.().catch(() => {}) ?? Promise.resolve();
  return new Promise((res) => {
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
  }).then(() => img.decode?.().catch(() => {}));
}

/** Fonts ready, or 300ms — whichever comes first. */
const fontsOrTimeout = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 300))]);

export function initHero(cfg) {
  const hero = document.querySelector('[data-hero]');
  const boot = document.querySelector('.boot');
  if (!hero) return;
  const variant = hero.dataset.hero;
  const title = hero.querySelector('[data-split-lines]');
  const fades = hero.querySelectorAll('[data-hero-fade]');
  const late = hero.querySelectorAll('[data-hero-late]');
  const media = hero.querySelector('[data-hero-media]');
  const img = media?.querySelector('img');
  const nav = document.querySelector('[data-nav]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ready = () => document.documentElement.classList.add('is-ready');

  if (reduce) {
    ready();
    whenImageReady(img).then(() => ScrollTrigger.refresh());
    return;
  }

  // Hide what the intro reveals (the boot cover is still up, so nothing flashes).
  gsap.set(fades, { autoAlpha: 0, y: 12 });
  gsap.set(late, { autoAlpha: 0 });
  if (nav) gsap.set(nav.querySelector('.nav__inner'), { autoAlpha: 0, y: -8 });
  if (title) gsap.set(title, { autoAlpha: 0 });
  if (variant === 'framed') hero.style.setProperty('--rv', '0');

  fontsOrTimeout().then(() => {
    const split = title ? splitLines(title) : null;
    if (split) {
      gsap.set(title, { autoAlpha: 1 });
      gsap.set(split.lines, { yPercent: 110 });
    }
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => {
        split?.revert();
        ScrollTrigger.refresh();
      }
    });
    // pitch-line mark (boot cover) drew in from 0.1s; it fades as the headline arrives
    if (boot) tl.to(boot, { autoAlpha: 0, duration: 0.45, ease: 'power2.out', onComplete: ready }, 0.25);
    else ready();
    if (split) tl.to(split.lines, { yPercent: 0, duration: 1.0, stagger: 0.09 }, 0.25);

    if (variant === 'framed') {
      tl.to(hero, { '--rv': 1, duration: 1.1, ease: 'expo.inOut' }, 0.45);
      if (img) tl.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0.45);
    } else if (img) {
      tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 2, ease: 'power2.out' }, 0);
    }
    tl.to(fades, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.8);
    if (nav) tl.to(nav.querySelector('.nav__inner'), { autoAlpha: 1, y: 0, duration: 0.6 }, 0.86);
    tl.to(late, { autoAlpha: 1, duration: 0.6 }, 1.0);
  });

  whenImageReady(img).then(() => ScrollTrigger.refresh());
  if (variant === 'framed') scrollFramed(hero, cfg, img);
  else scrollFullbleed(hero, img);
}

/* ---------- Variant A: State B (desktop) and mobile parallax ---------- */
function scrollFramed(hero, cfg, img) {
  const stage = hero.querySelector('.hero__stage');
  const frame = hero.querySelector('[data-hero-frame]');
  const media = hero.querySelector('[data-hero-media]');
  const pic = media.querySelector('picture');
  const copy = hero.querySelector('.hero__copy');
  const caption = hero.querySelector('[data-hero-caption]');
  const shade = hero.querySelector('.hero__shade');
  const rule = hero.querySelector('.hero__rule');
  const foot = hero.querySelector('.hero__foot');
  const [px, py] = parsePos(cfg.hero?.imagePosition);
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const root = document.documentElement;
    root.classList.add('hero-pinned');
    let geo = null;

    const measure = () => {
      const s = stage.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      const a = img?.naturalWidth ? img.naturalWidth / img.naturalHeight : 0.8;
      const stageBox = { x: 0, y: 0, w: s.width, h: s.height };
      const frameBox = { x: f.left - s.left, y: f.top - s.top, w: f.width, h: f.height };
      geo = { s: stageBox, f: frameBox, c0: cover(frameBox, a, px, py), c1: cover(stageBox, a, px, py) };
      gsap.set(pic, { width: geo.c1.w, height: geo.c1.h });
      hero.style.setProperty('--fh', `${frameBox.h}px`);
      apply(state.p);
    };
    const state = { p: 0 };
    const apply = (p) => {
      if (!geo) return;
      const { s, f, c0, c1 } = geo;
      const t = lerp(f.y, 0, p);
      const r = lerp(s.w - f.x - f.w, 0, p);
      const b = lerp(s.h - f.y - f.h, 0, p);
      const l = lerp(f.x, 0, p);
      hero.style.setProperty('--ct', `${t}px`);
      hero.style.setProperty('--cr', `${r}px`);
      hero.style.setProperty('--cb', `${b}px`);
      hero.style.setProperty('--cl', `${l}px`);
      hero.style.setProperty('--fh', `${lerp(f.h, s.h, p)}px`);
      const k = lerp(c0.w, c1.w, p) / c1.w;
      gsap.set(pic, { x: lerp(c0.x, c1.x, p), y: lerp(c0.y, c1.y, p), scale: k, transformOrigin: '0 0' });
    };
    measure();
    const onResize = () => measure();
    ScrollTrigger.addEventListener('refreshInit', onResize);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: '+=110%',
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });
    tl.to(state, { p: 1, duration: 1, ease: 'power2.inOut', onUpdate: () => apply(state.p) }, 0)
      .to(img, { scale: 1.04, duration: 1 }, 0)
      .to(copy, { yPercent: -30, autoAlpha: 0, duration: 0.5 }, 0)
      .to(shade, { opacity: 1, duration: 0.6 }, 0.25)
      .to(caption, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.7)
      .to(foot, { color: 'var(--stone)', duration: 0.3 }, 0.7)
      .to(rule, { left: 0, right: 0, backgroundColor: 'rgba(238,233,225,.45)', duration: 0.3 }, 0.7);
    gsap.set(caption, { y: 8 });

    // Pin the stage long enough for the expansion (110%) plus the curtain (100%): the next section
    // is pulled up by 100vh (CSS: .hero-pinned .after-hero) and slides over the still full-bleed image.
    const pin = ScrollTrigger.create({ trigger: stage, start: 'top top', end: '+=210%', pin: true, pinSpacing: true, anticipatePin: 1 });

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', onResize);
      root.classList.remove('hero-pinned');
      pin.kill();
      gsap.set([pic, copy, caption, foot, rule, shade], { clearProps: 'all' });
      ['--ct', '--cr', '--cb', '--cl', '--fh'].forEach((v) => hero.style.removeProperty(v));
    };
  });

  mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    // 6% parallax on the photograph while it scrolls through
    const tween = gsap.fromTo(
      img,
      { yPercent: -3 },
      { yPercent: 3, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } }
    );
    gsap.set(img, { height: '106%', top: '-3%', position: 'relative' });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(img, { clearProps: 'all' });
    };
  });
}

/* ---------- Variant B: 8% image parallax, headline lifts and fades. No pin. ---------- */
function scrollFullbleed(hero, img) {
  const copy = hero.querySelector('.hero__copy');
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const isMobile = matchMedia('(max-width: 1023px)').matches;
    const amt = isMobile ? 6 : 8;
    gsap.set(img.closest('picture'), { display: 'block', height: `${100 + amt}%`, y: `-${amt / 2}%` });
    const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    tl.to(img.closest('picture'), { yPercent: amt / 2 + amt / 2, ease: 'none' }, 0).to(copy, { yPercent: -20, autoAlpha: 0, ease: 'none', duration: 0.6 }, 0);
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set([img.closest('picture'), copy], { clearProps: 'all' });
    };
  });
}
