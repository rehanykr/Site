// Dev helper: node scripts/dev/shot.mjs <url> <outPrefix> [widths=390,1440] [--full] [--scroll=y1,y2]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out, widthsArg = '390,1440', ...flags] = process.argv.slice(2);
const full = flags.includes('--full');
const scrollFlag = flags.find((f) => f.startsWith('--scroll='));
const scrolls = scrollFlag ? scrollFlag.slice(9).split(',').map(Number) : [];
const reduced = flags.includes('--reduced');
const browser = await chromium.launch();
for (const w of widthsArg.split(',').map(Number)) {
  const h = w < 768 ? 844 : 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: w < 768, isMobile: w < 768 });
  const logs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2200);
  if (full) {
    // walk the page so lazy images and scroll reveals settle
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(60); }
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}-${w}-full.png`, fullPage: true });
  }
  await page.screenshot({ path: `${out}-${w}.png` });
  for (const y of scrolls) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}-${w}-s${y}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`${w}px: horizontal overflow=${overflow}px`, logs.length ? '\n  ' + logs.join('\n  ') : '');
  await page.close();
}
await browser.close();
