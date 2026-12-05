// npm run images
// Converts every image in /media-src into AVIF, WebP and JPG at 640, 1024, 1600 and 2400px wide.
//   media-src/<path>.jpg              → public/media/<path>-<w>.<ext>
//   media-src/prospects/<slug>/<x>.jpg → public/prospects/<slug>/<x>-<w>.<ext>
// Reference images in config without an extension, e.g. "/media/hero" or "/prospects/acme/hero".
// Writes public/media/manifest.json and prints width/height attributes for each image.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'media-src';
const WIDTHS = [640, 1024, 1600, 2400];
const EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const force = process.argv.includes('--force');

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (EXT.test(e.name)) out.push(p);
  }
  return out;
}

const target = (rel) => (rel.startsWith(`prospects${path.sep}`) ? path.join('public', rel) : path.join('public', 'media', rel));
const fresh = async (src, dest) => {
  try {
    return (await fs.stat(dest)).mtimeMs >= (await fs.stat(src)).mtimeMs;
  } catch {
    return false;
  }
};

const manifest = {};
const files = await walk(SRC);
if (!files.length) console.log(`No images in /${SRC}.`);

for (const file of files) {
  const rel = path.relative(SRC, file).replace(EXT, '');
  const base = target(rel);
  await fs.mkdir(path.dirname(base), { recursive: true });
  const img = sharp(file).rotate();
  const meta = await img.metadata();
  const ratio = meta.height / meta.width;
  const url = '/' + path.relative('public', base).split(path.sep).join('/');
  manifest[url] = { width: meta.width, height: meta.height, widths: WIDTHS };
  let made = 0;
  for (const w of WIDTHS) {
    const resized = () => sharp(file).rotate().resize({ width: w, withoutEnlargement: true });
    const outs = [
      [`${base}-${w}.avif`, () => resized().avif({ quality: 48, effort: 5, chromaSubsampling: '4:2:0' })],
      [`${base}-${w}.webp`, () => resized().webp({ quality: 74, effort: 5 })],
      [`${base}-${w}.jpg`, () => resized().jpeg({ quality: 78, mozjpeg: true, progressive: true })]
    ];
    for (const [dest, pipe] of outs) {
      if (!force && (await fresh(file, dest))) continue;
      await pipe().toFile(dest);
      made++;
    }
  }
  const h1600 = Math.round(1600 * ratio);
  const avif = (await fs.stat(`${base}-1600.avif`)).size;
  console.log(
    `${url}  ${made ? `(${made} files)` : '(up to date)'}  width="1600" height="${h1600}"  1600w AVIF ${(avif / 1024).toFixed(0)}KB`
  );
}

const mpath = path.join('public', 'media', 'manifest.json');
await fs.mkdir(path.dirname(mpath), { recursive: true });
let previous = {};
try {
  previous = JSON.parse(await fs.readFile(mpath, 'utf8'));
} catch {}
await fs.writeFile(mpath, JSON.stringify({ ...previous, ...manifest }, null, 2));
console.log(`\nManifest: ${mpath}`);
