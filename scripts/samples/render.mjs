// Renders the procedural sample images into /media-src (dev tool; needs `npm run dev` running).
// node scripts/samples/render.mjs [sceneName ...]
// Output: media-src/<path>.jpg — then run `npm run images`.
import { createRequire } from 'module';
import fs from 'node:fs/promises';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.DEV_URL || 'http://127.0.0.1:5173';
// name → [out path, width, height]
export const JOBS = {
  hero: ['hero.jpg', 2400, 3000],
  heroWide: ['hero-wide.jpg', 2400, 1350],
  projMetal: ['projects/metal.jpg', 1600, 2400],
  projClay: ['projects/clay.jpg', 2400, 1800],
  projFlat: ['projects/flat.jpg', 2400, 1800],
  projChimney: ['projects/chimney.jpg', 2400, 1350],
  projShingle: ['projects/shingle.jpg', 2400, 1800],
  projSlate: ['projects/slate.jpg', 1600, 2400],
  svcReplacement: ['services/replacement.jpg', 1024, 1280],
  svcRepairs: ['services/repairs.jpg', 1024, 1280],
  svcFlat: ['services/flat.jpg', 1024, 1280],
  svcInspection: ['services/inspection.jpg', 1024, 1280],
  svcGutters: ['services/gutters.jpg', 1024, 1280],
  matShingles: ['materials/shingles.jpg', 1200, 1800],
  matTile: ['materials/tile.jpg', 1200, 1800],
  matSlate: ['materials/slate.jpg', 1200, 1800],
  matMetal: ['materials/metal.jpg', 1200, 1800],
  matMembrane: ['materials/membrane.jpg', 1200, 1800]
};

const only = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SCALE = Number(process.env.SCALE || 1);
for (const [name, [out, w0, h0]] of Object.entries(JOBS)) {
  const w = Math.round(w0 * SCALE), h = Math.round(h0 * SCALE);
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage({ viewport: { width: Math.min(w, 1600), height: Math.min(h, 1600) } });
  page.on('pageerror', (e) => console.error(name, e.message));
  page.on('console', (m) => m.type() === 'error' && console.error(name, m.text()));
  const t0 = Date.now();
  await page.goto(`${BASE}/scripts/samples/scene.html?scene=${name}&w=${w}&h=${h}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 600000 });
  const dataUrl = await page.evaluate(() => window.__result);
  const file = SCALE === 1 ? path.join('media-src', out) : path.join(process.env.PREVIEW_DIR || '/tmp', out.replace(/\//g, '_'));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(`${name} → ${file} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  await page.close();
}
await browser.close();
