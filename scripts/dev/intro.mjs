// Capture the load choreography at fixed times: node scripts/dev/intro.mjs <url> <out> <width>
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out, w = '1440'] = process.argv.slice(2);
const W = +w, H = W < 768 ? 844 : 900;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, isMobile: W < 768, hasTouch: W < 768 });
await page.goto(url, { waitUntil: 'domcontentloaded' });
const t0 = Date.now();
for (const t of [150, 450, 750, 1050, 1400, 2000]) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}-t${t}.png` });
}
await browser.close();
