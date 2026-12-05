// Dev helper: screenshots of the scroll motion at given section positions.
// node scripts/dev/phase4.mjs <url> <outPrefix> [widths] [--webkit]
import { createRequire } from 'module';
const pw = createRequire(import.meta.url)('playwright');
const [url, out, widthsArg = '390,1440', ...flags] = process.argv.slice(2);
const engine = flags.includes('--webkit') ? pw.webkit : pw.chromium;
const browser = await engine.launch();
// [name, selector, fraction of the element's scroll range (0 = top at viewport top)]
const STOPS = [
  ['statement', '.statement', -0.35],
  ['services', '.services', 0.05],
  ['anatomy-1', '.anatomy', 0.18],
  ['anatomy-3', '.anatomy', 0.42],
  ['anatomy-end', '.anatomy', 0.97],
  ['process', '.process', -0.15],
  ['work', '.work', 0.02]
];
for (const w of widthsArg.split(',').map(Number)) {
  const h = w < 768 ? 844 : 900;
  const mobile = w < 768;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...(mobile && engine !== pw.webkit ? { isMobile: true, hasTouch: true } : {}) });
  const logs = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  for (const [name, sel, f] of STOPS) {
    const y = await page.evaluate(([sel, f]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      // the pin spacer wraps a pinned element; measure the outer box
      const box = (el.closest('.pin-spacer') || el).getBoundingClientRect();
      const top = box.top + scrollY;
      return Math.round(top + f * Math.max(box.height - innerHeight, innerHeight));
    }, [sel, f]);
    if (y == null) continue;
    // step there in chunks so scrubbed timelines and once-triggers fire as they would for a reader
    await page.evaluate(async (y) => {
      const l = window.__ridgeline?.lenis;
      if (l) l.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
    }, y);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}-${w}-${name}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(`${w}px overflow=${overflow}`, logs.join('\n  '));
  await page.close();
}
await browser.close();
