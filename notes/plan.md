# Ridgeline build plan

## Skills loaded
- `frontend-design` ✓ (plugin installed)
- `lenis-smooth-scroll` ✓ (`.claude/skills/lenis-smooth-scroll/SKILL.md` already existed)
- Apple-style design skill: **not found** in this session's skill list. Working from brief §5 and §9 instead.
- GSAP / ScrollTrigger skill: **not found** in this session's skill list. Working from brief §9 instead.

Where `frontend-design` conflicts with the brief (uppercase labels, the "01 — Services" pattern, the one-italic-word headline, the warm stone background, hairlines), **the brief wins**, as instructed.

## Constraints discovered
- **No outbound web** except npm. The reference sites and image hosts are blocked.
- **Higgsfield has 0 credits**, so there is no AI image generation.
- **Sample imagery plan:** I render the sample images locally in headless Chromium with three.js. That means a procedural pitched-roof house with slate, tile, metal or shingle coverings, low raking sun and soft sky, plus canvas-made material macros. They are architectural-model-style stand-ins, all `isSample: true`, and they go through the same `npm run images` pipeline (sharp → AVIF/WebP/JPG at 640/1024/1600/2400). Real or AI photographs dropped into `/media-src` replace them with no code change.

## Design decisions (all fixed by the brief, summarised)
| Axis | Decision |
|---|---|
| Colour | stone `#EEE9E1`, stone-deep `#DDD5C8`, stone-line `#CFC6B8`, charcoal `#1F1E1C`, charcoal-soft `#5C5850`, accent from config (<5% of the screen) |
| Type | Fraunces variable (300–400, SOFT 30–50, WONK 0, one italic word per major headline); Inter Tight 400/500 for body and UI |
| Grid | 12 columns (max 1440, margin clamp(20,5vw,80), 24px gutter) on desktop; 4 on mobile; headings at col 1, body at col 7 |
| Texture | static feTurbulence grain at 3.5%; the pitch-line ∧ at about 26° is the only roof graphic |
| Motion | two pins (hero A, Anatomy) on desktop only; everything else is a line reveal, fade-up, clip reveal or ≤10% image parallax |

Hero layout (desktop, State A):
```
┌───────────────────────────────────────────────────────────────┐
│ [demo bar 36px — charcoal]                                     │
│ ∧ Ashvale Roofing Co.     Services Our work Process FAQ [Quote]│
│                                                                │
│ YOUR CITY · ROOFING SINCE 1999                    ┌─────────┐  │
│ Roofs built to                                    │         │  │
│ *outlast*                                         │  4:5    │  │
│ the weather.                                      │  photo  │  │
│ Replacements, repairs and flat roofs…             │         │  │
│ [Get a quote →] [Call +1 555…]                    └─────────┘  │
│ ─────────────────────────────────────────────────────────────── │
│ 27 YEARS ON THE TOOLS                                 SCROLL │  │
└───────────────────────────────────────────────────────────────┘
   cols 1–7                                          cols 9–12
```

## Architecture
- **Boot order** (`main.js`): `load.js` (fetch the prospect when `?p=`, deep-merge) → `theme/apply.js` (CSS variables) → `sections/*.render(config)` into `#app` → `document.documentElement.classList.add('is-ready')` (removes the stone cover) → `motion/*`.
- **No default-brand flash:** `index.html` ships with an inline stone cover and the pitch-line mark, and `#app` is empty. Content only renders after the merged config exists. Baked prospect builds (`npm run brand`) pre-render real HTML, and JS then hydrates it by re-rendering from the baked config, so the HTML and the JS match.
- **Sections** export `render(cfg) → html string` and `animate(ctx)` (optional). Shared helpers live in `src/lib/` (escape, `phone` formatting, `el`, icons, the pitch mark).
- **Motion** lives inside a single `gsap.matchMedia()` with three branches: `(min-width:1024px) and (prefers-reduced-motion:no-preference)`, `(max-width:1023px) and (prefers-reduced-motion:no-preference)`, and `(prefers-reduced-motion:reduce)`.
- **Accent maths** in `theme/apply.js` uses OKLCH conversion in JS for contrast and a darker `--accent-ink`, plus CSS `color-mix(in oklch, …)` for hover, pressed and tint.
- **Bundle budget** (≤120KB gz JS): gsap core + ScrollTrigger (~45KB gz) + lenis (~5KB) + app code (target <30KB).

## Phases
1. Study ✓
2. Foundation: config, theme, tokens, type, grid, grain, mark, all sections static, sample image renders + images script
3. Hero: A + B, load choreography, State B pin + curtain, mobile, reduced motion
4. Motion: Lenis, reveals, word-fill, Anatomy pin, process line, gallery reveals, services cursor image
5. Conversion: quote sheet (3 channels), floating contact, demo bar, tracking; URL log check
6. Re-brand: test-navy / test-yellow / test-minimal, plus `brand` and `new-prospect` scripts
7. Polish + QA + README

Screenshots go in `notes/screens/<phase>-<width>.png`.
