// Dev helper: fast wheel scroll down then up; reports long frames, errors, and final state.
// node scripts/dev/fastscroll.mjs <url> [width=390]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, wArg = '390'] = process.argv.slice(2);
const w = Number(wArg);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: w < 768 ? 844 : 900 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(m.text()));
page.on('pageerror', (e) => logs.push(e.message));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
await page.evaluate(() => {
  window.__frames = [];
  let last = performance.now();
  const loop = (t) => { window.__frames.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
await page.mouse.move(w / 2, 400);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let i = 0; i < H / 1200 + 2; i++) { await page.mouse.wheel(0, 1200); await page.waitForTimeout(40); }
await page.waitForTimeout(1500);
const bottom = await page.evaluate(() => scrollY);
for (let i = 0; i < H / 1200 + 2; i++) { await page.mouse.wheel(0, -1200); await page.waitForTimeout(40); }
await page.waitForTimeout(2000);
const res = await page.evaluate(() => {
  const f = window.__frames.slice(2);
  const hidden = [...document.querySelectorAll('.after-hero *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && getComputedStyle(el).visibility === 'hidden' && !el.closest('[hidden],.svc-cursor,.anatomy__end,.anatomy__steps,.menu');
  }).map((el) => el.tagName + "<" + (el.parentElement.className?.baseVal ?? el.parentElement.className)).reduce((a, c) => ((a[c] = (a[c] || 0) + 1), a), {});
  return { top: scrollY, frames: f.length, over20: f.filter((x) => x > 20).length, max: Math.round(Math.max(...f)), hidden };
});
console.log(JSON.stringify({ w, H, bottom, ...res }), logs.join(' | '));
await page.screenshot({ path: `/tmp/claude-0/s/015700203262/scratchpad/fast-${w}.png` });
await browser.close();
