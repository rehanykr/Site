# Ridgeline: roofing website template (Oakmint)

Vite + vanilla JS + modern CSS; GSAP/ScrollTrigger + Lenis. Spec: the brief (sections referenced as §n). Plan: `notes/plan.md`.

## Commands
- Dev: `npm run dev` · Build: `npm run build`
- Images: `npm run images` (media-src → public/media)
- Prospects: `npm run new-prospect -- <slug>`, `npm run brand -- <slug>`
- Screenshots: `node scripts/dev/shot.mjs <url> <out> 390,1440 [--full] [--scroll=y1,y2]`

## Map
- `src/config/` brand default + prospect loader · `src/theme/` accent maths
- `src/sections/*.js` render(config) · `src/motion/` hero, nav, Lenis, reveals
- `src/styles/` tokens.css, base.css, sections/*.css

## Replies
Short and on point. Plans max 5 bullets. After changes, one line per change + branch name. Explain only if asked.

## Skills
- Animation code: GSAP skills. Feel: emil-design-eng. Review with review-animations before finishing.
- Design/visual: impeccable. Apple-like feel (spacing, hierarchy, motion): apple-design.
- Glass: liquid-glass, only where I ask.
- Before "done": webapp-testing at 390px in WebKit, incl. fast scroll up/down.
- Performance: animate transform + opacity only; must hold 60fps in Safari.

## Site rules
- Never change text, links, content or layout unless I ask.
- Brand colours via CSS variable tokens only.
- Every change goes on a new branch for Vercel preview.
