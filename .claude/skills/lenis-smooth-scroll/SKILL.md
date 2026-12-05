---
name: lenis-smooth-scroll
description: Use whenever building or editing scroll behaviour, scroll animations, or GSAP ScrollTrigger on a website. Sets up Lenis smooth scrolling correctly synced with GSAP.
---
# Lenis smooth scroll

- Install: `npm i lenis gsap`. Import `Lenis from 'lenis'` and `import 'lenis/dist/lenis.css'`.
- Init ONCE: `new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: false })`.
- Always drive Lenis from GSAP's ticker, never a second requestAnimationFrame loop:
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
- Anchor links: intercept clicks and use `lenis.scrollTo(target, { offset: -80, duration: 1.4 })`.
- Modals/menus that scroll internally get `data-lenis-prevent`. Call `lenis.stop()` when they open and `lenis.start()` when they close.
- If `prefers-reduced-motion: reduce`, do not create Lenis. Use native scroll and skip scrubbed animations.
- Touch devices: keep `syncTouch` false (native momentum feels best on phones).
- Never put `scroll-behavior: smooth` on html when Lenis is active.
