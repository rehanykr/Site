// Procedural material textures (colour + height → normal) drawn on canvas.
// Each texture tiles and represents `size` metres square.
import * as THREE from 'three';

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const clamp = (v, a = 0, b = 255) => Math.max(a, Math.min(b, v));

function canvas(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}

/** Add per-pixel noise to a canvas (granular texture). */
function grain(ctx, n, amount, r, mono = true) {
  const img = ctx.getImageData(0, 0, n, n);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = (r() - 0.5) * amount;
    d[i] = clamp(d[i] + k);
    d[i + 1] = clamp(d[i + 1] + (mono ? k : (r() - 0.5) * amount));
    d[i + 2] = clamp(d[i + 2] + (mono ? k : (r() - 0.5) * amount));
  }
  ctx.putImageData(img, 0, 0);
}

/** Smooth value noise blotches for weathering. */
function blotches(ctx, n, count, rMin, rMax, colour, alpha, r) {
  for (let i = 0; i < count; i++) {
    const x = r() * n;
    const y = r() * n;
    const rad = rMin + r() * (rMax - rMin);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, colour.replace('A', String(alpha * (0.4 + r() * 0.6))));
    g.addColorStop(1, colour.replace('A', '0'));
    ctx.fillStyle = g;
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      ctx.restore();
    }
  }
}

function normalFromHeight(hctx, n, strength = 2) {
  const src = hctx.getImageData(0, 0, n, n).data;
  const [c, ctx] = canvas(n);
  const out = ctx.createImageData(n, n);
  const h = (x, y) => src[(((y + n) % n) * n + ((x + n) % n)) * 4] / 255;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * n + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function blurCanvas(c, px) {
  const [o, ctx] = canvas(c.width);
  ctx.filter = `blur(${px}px)`;
  // tile so the blur wraps
  for (const dx of [-c.width, 0, c.width]) for (const dy of [-c.width, 0, c.width]) ctx.drawImage(c, dx, dy);
  return o;
}

function toMaps({ color, height, size, normalStrength = 2, roughness = 0.85, metalness = 0, rough }) {
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  const nmap = new THREE.CanvasTexture(normalFromHeight(height.getContext('2d'), height.width, normalStrength));
  for (const t of [map, nmap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  }
  const mat = new THREE.MeshStandardMaterial({ map, normalMap: nmap, roughness, metalness });
  if (rough) {
    const rt = new THREE.CanvasTexture(rough);
    rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
    mat.roughnessMap = rt;
  }
  mat.userData.size = size;
  return mat;
}

const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;

/* ---------------- Roof coverings ---------------- */

export function slate({ seed = 3, n = 1024, size = 2.4, hue = 215, sat = 6, light = 22, courses = 12 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(hue, sat, light - 8);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = '#000';
  hctx.fillRect(0, 0, n, n);
  const ch = n / courses;
  const perRow = 8;
  const sw = n / perRow;
  for (let row = 0; row < courses; row++) {
    const off = (row % 2) * sw * 0.5;
    for (let k = -1; k <= perRow; k++) {
      const x = k * sw + off + (r() - 0.5) * 3;
      const y = row * ch;
      const l = light + (r() - 0.5) * 3.2;
      const hh = hue + (r() - 0.5) * 10;
      ctx.fillStyle = hsl(hh, sat + r() * 4, l);
      ctx.fillRect(x + 1.5, y, sw - 3, ch - 1);
      // subtle split-face texture streaks
      ctx.globalAlpha = 0.12;
      for (let s = 0; s < 6; s++) {
        ctx.fillStyle = r() > 0.5 ? '#fff' : '#000';
        ctx.fillRect(x + 2 + r() * (sw - 6), y + r() * ch, 1 + r() * 8, 0.6);
      }
      ctx.globalAlpha = 1;
      // height: each slate thickens toward its tail (bottom edge) — raking light catches the courses
      const g = hctx.createLinearGradient(0, y, 0, y + ch);
      const base = 60 + r() * 40;
      g.addColorStop(0, `rgb(${base},${base},${base})`);
      g.addColorStop(0.92, `rgb(${base + 120},${base + 120},${base + 120})`);
      g.addColorStop(1, `rgb(${base + 60},${base + 60},${base + 60})`);
      hctx.fillStyle = g;
      hctx.fillRect(x + 1.5, y, sw - 3, ch - 1);
    }
    // shadow line under each course tail
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, (row + 1) * ch - 2, n, 2);
  }
  blotches(ctx, n, 40, 20, 90, 'rgba(120,125,118,A)', 0.08, r);
  grain(ctx, n, 14, r);
  return toMaps({ color: c, height: blurCanvas(hc, 0.6), size, normalStrength: 3, roughness: 0.72 });
}

export function clayTile({ seed = 5, n = 1024, size = 2.4, rows = 7, cols = 7 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  const rh = n / rows;
  const cw = n / cols;
  for (let row = 0; row < rows; row++) {
    for (let k = 0; k < cols; k++) {
      const x = k * cw;
      const y = row * rh;
      const l = 40 + (r() - 0.5) * 9;
      const h = 14 + (r() - 0.5) * 8;
      // barrel profile across the tile width
      for (let i = 0; i < cw; i++) {
        const t = i / cw;
        const prof = Math.sin(t * Math.PI);
        ctx.fillStyle = hsl(h, 48 + r() * 4, l * (0.72 + prof * 0.36));
        ctx.fillRect(x + i, y, 1, rh);
        const hv = Math.round(prof * 200 + 20);
        const g = hctx.createLinearGradient(0, y, 0, y + rh);
        g.addColorStop(0, `rgb(${hv * 0.7},${hv * 0.7},${hv * 0.7})`);
        g.addColorStop(0.94, `rgb(${hv},${hv},${hv})`);
        g.addColorStop(1, `rgb(${hv * 0.5},${hv * 0.5},${hv * 0.5})`);
        hctx.fillStyle = g;
        hctx.fillRect(x + i, y, 1, rh);
      }
      ctx.fillStyle = 'rgba(30,10,5,0.4)';
      ctx.fillRect(x, y + rh - 3, cw, 3);
    }
  }
  blotches(ctx, n, 60, 15, 70, 'rgba(70,60,40,A)', 0.12, r);
  blotches(ctx, n, 30, 10, 40, 'rgba(230,200,160,A)', 0.08, r);
  grain(ctx, n, 16, r, false);
  return toMaps({ color: c, height: blurCanvas(hc, 1), size, normalStrength: 3.5, roughness: 0.82 });
}

export function shingle({ seed = 7, n = 1024, size = 2.4, courses = 16, hue = 30, sat = 6, light = 22 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(hue, sat, light);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = '#555';
  hctx.fillRect(0, 0, n, n);
  const ch = n / courses;
  for (let row = 0; row < courses; row++) {
    let x = -r() * 60;
    while (x < n) {
      const w = 24 + r() * 70;
      const l = light + (r() - 0.5) * 9;
      ctx.fillStyle = hsl(hue + (r() - 0.5) * 12, sat + r() * 4, l);
      ctx.fillRect(x, row * ch, w - 2, ch * (0.9 + r() * 0.1));
      const g = hctx.createLinearGradient(0, row * ch, 0, row * ch + ch);
      g.addColorStop(0, 'rgb(70,70,70)');
      g.addColorStop(0.9, `rgb(${170 + r() * 50},${170},${170})`);
      g.addColorStop(1, 'rgb(40,40,40)');
      hctx.fillStyle = g;
      hctx.fillRect(x, row * ch, w - 2, ch);
      x += w;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, row * ch + ch - 2, n, 2);
  }
  grain(ctx, n, 46, r, false); // granules
  return toMaps({ color: c, height: blurCanvas(hc, 0.8), size, normalStrength: 2.5, roughness: 0.95 });
}

export function standingSeam({ seed = 9, n = 1024, size = 2.4, seams = 5, hue = 210, sat = 4, light = 24 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(hue, sat, light);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = 'rgb(90,90,90)';
  hctx.fillRect(0, 0, n, n);
  const pw = n / seams;
  for (let k = 0; k < seams; k++) {
    const x = k * pw;
    // pan with very slight oil-canning
    ctx.fillStyle = hsl(hue, sat, light + (r() - 0.5) * 3);
    ctx.fillRect(x + 6, 0, pw - 12, n);
    for (let i = 0; i < 3; i++) {
      hctx.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},0,0,0.05)`;
    }
    // seam rib
    const g = hctx.createLinearGradient(x - 6, 0, x + 6, 0);
    g.addColorStop(0, 'rgb(90,90,90)');
    g.addColorStop(0.5, 'rgb(255,255,255)');
    g.addColorStop(1, 'rgb(90,90,90)');
    hctx.fillStyle = g;
    hctx.fillRect(x - 6, 0, 12, n);
    ctx.fillStyle = hsl(hue, sat, light + 9);
    ctx.fillRect(x - 1, 0, 2, n);
    // stiffening ribs in the pan
    for (const f of [0.33, 0.66]) {
      hctx.fillStyle = 'rgb(120,120,120)';
      hctx.fillRect(x + pw * f - 1, 0, 2, n);
    }
  }
  // faint vertical streaks
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = r() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(r() * n, 0, 1 + r() * 2, n);
  }
  ctx.globalAlpha = 1;
  grain(ctx, n, 6, r);
  return toMaps({ color: c, height: blurCanvas(hc, 1.2), size, normalStrength: 4, roughness: 0.42, metalness: 0.55 });
}

export function membrane({ seed = 11, n = 1024, size = 6, light = 62 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(40, 3, light);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = 'rgb(128,128,128)';
  hctx.fillRect(0, 0, n, n);
  blotches(ctx, n, 50, 40, 160, 'rgba(90,90,85,A)', 0.07, r);
  blotches(hctx, n, 80, 20, 90, 'rgba(255,255,255,A)', 0.08, r);
  // shallow wrinkles across the sheet
  hctx.globalAlpha = 0.18;
  for (let i = 0; i < 40; i++) {
    const y0 = r() * n;
    hctx.strokeStyle = r() > 0.5 ? '#fff' : '#000';
    hctx.lineWidth = 2 + r() * 5;
    hctx.beginPath();
    hctx.moveTo(r() * n, y0);
    hctx.bezierCurveTo(r() * n, y0 + (r() - 0.5) * 60, r() * n, y0 + (r() - 0.5) * 60, r() * n, y0 + (r() - 0.5) * 40);
    hctx.stroke();
  }
  hctx.globalAlpha = 1;
  // welded lap seams
  for (const y of [n * 0.12, n * 0.45, n * 0.78]) {
    ctx.fillStyle = hsl(40, 3, light - 7);
    ctx.fillRect(0, y, n, 3);
    ctx.fillStyle = hsl(40, 3, light + 5);
    ctx.fillRect(0, y + 3, n, 8);
    hctx.fillStyle = 'rgb(190,190,190)';
    hctx.fillRect(0, y, n, 10);
  }
  grain(ctx, n, 8, r);
  return toMaps({ color: c, height: blurCanvas(hc, 3), size, normalStrength: 3, roughness: 0.62 });
}

/* ---------------- Walls & ground ---------------- */

export function brick({ seed = 13, n = 1024, size = 1.6, courses = 22, hue = 14, light = 36 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(35, 12, 62);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = 'rgb(40,40,40)';
  hctx.fillRect(0, 0, n, n);
  const ch = n / courses;
  const bw = n / 4.5;
  for (let row = 0; row < courses; row++) {
    const off = (row % 2) * bw * 0.5;
    for (let k = -1; k < 6; k++) {
      const x = k * bw + off;
      ctx.fillStyle = hsl(hue + (r() - 0.5) * 10, 40 + r() * 12, light + (r() - 0.5) * 12);
      ctx.fillRect(x + 2, row * ch + 2, bw - 4, ch - 4);
      hctx.fillStyle = `rgb(${190 + r() * 40},0,0)`;
      hctx.fillRect(x + 2, row * ch + 2, bw - 4, ch - 4);
    }
  }
  blotches(ctx, n, 30, 20, 80, 'rgba(40,30,25,A)', 0.12, r);
  grain(ctx, n, 26, r, false);
  return toMaps({ color: c, height: blurCanvas(hc, 1), size, normalStrength: 3, roughness: 0.9 });
}

export function render({ seed = 17, n = 512, size = 3, light = 88, hue = 40, sat = 12 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(hue, sat, light);
  ctx.fillRect(0, 0, n, n);
  blotches(ctx, n, 30, 30, 120, 'rgba(120,110,95,A)', 0.06, r);
  grain(ctx, n, 8, r);
  hctx.fillStyle = 'rgb(128,128,128)';
  hctx.fillRect(0, 0, n, n);
  grain(hctx, n, 40, r);
  return toMaps({ color: c, height: blurCanvas(hc, 0.8), size, normalStrength: 1.2, roughness: 0.95 });
}

export function cladding({ seed = 19, n = 1024, size = 2.4, boards = 14, light = 16, hue = 30 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  const bw = n / boards;
  for (let k = 0; k < boards; k++) {
    ctx.fillStyle = hsl(hue, 8, light + (r() - 0.5) * 4);
    ctx.fillRect(k * bw, 0, bw, n);
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = r() > 0.5 ? '#fff' : '#000';
      ctx.fillRect(k * bw + r() * bw, 0, 1, n);
    }
    ctx.globalAlpha = 1;
    const g = hctx.createLinearGradient(k * bw, 0, k * bw + bw, 0);
    g.addColorStop(0, 'rgb(40,40,40)');
    g.addColorStop(0.15, 'rgb(200,200,200)');
    g.addColorStop(0.9, 'rgb(180,180,180)');
    g.addColorStop(1, 'rgb(30,30,30)');
    hctx.fillStyle = g;
    hctx.fillRect(k * bw, 0, bw, n);
  }
  grain(ctx, n, 10, r);
  return toMaps({ color: c, height: blurCanvas(hc, 0.8), size, normalStrength: 2.5, roughness: 0.85 });
}

export function grass({ seed = 23, n = 512, size = 4, hue = 75, light = 30 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(hue, 22, light);
  ctx.fillRect(0, 0, n, n);
  blotches(ctx, n, 60, 20, 90, `hsla(${hue + 15},30%,${light + 10}%,A)`, 0.2, r);
  blotches(ctx, n, 60, 20, 90, `hsla(${hue - 20},25%,${light - 10}%,A)`, 0.2, r);
  grain(ctx, n, 40, r, false);
  hctx.fillStyle = 'rgb(128,128,128)';
  hctx.fillRect(0, 0, n, n);
  grain(hctx, n, 120, r);
  return toMaps({ color: c, height: blurCanvas(hc, 0.5), size, normalStrength: 2, roughness: 1 });
}

export function paving({ seed = 29, n = 512, size = 3, light = 62 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(35, 8, light - 15);
  ctx.fillRect(0, 0, n, n);
  hctx.fillStyle = '#222';
  hctx.fillRect(0, 0, n, n);
  const s = n / 5;
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 5; x++) {
      ctx.fillStyle = hsl(35 + (r() - 0.5) * 10, 8, light + (r() - 0.5) * 8);
      ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      hctx.fillStyle = '#bbb';
      hctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
  grain(ctx, n, 18, r);
  return toMaps({ color: c, height: blurCanvas(hc, 1), size, normalStrength: 2, roughness: 0.9 });
}

export function asphalt({ seed = 31, n = 512, size = 4, light = 30 } = {}) {
  const r = rng(seed);
  const [c, ctx] = canvas(n);
  const [hc, hctx] = canvas(n);
  ctx.fillStyle = hsl(30, 4, light);
  ctx.fillRect(0, 0, n, n);
  blotches(ctx, n, 30, 40, 120, 'rgba(0,0,0,A)', 0.08, r);
  grain(ctx, n, 30, r);
  hctx.fillStyle = 'rgb(128,128,128)';
  hctx.fillRect(0, 0, n, n);
  grain(hctx, n, 80, r);
  return toMaps({ color: c, height: blurCanvas(hc, 0.4), size, normalStrength: 1.5, roughness: 0.95 });
}

/** Set UV repeat on a material clone for a surface w×h metres. */
export function sized(mat, w, h, rot = 0) {
  const m = mat.clone();
  const s = mat.userData.size || 2;
  for (const key of ['map', 'normalMap', 'roughnessMap']) {
    if (!mat[key]) continue;
    const t = mat[key].clone();
    t.needsUpdate = true;
    t.repeat.set(w / s, h / s);
    t.rotation = rot;
    m[key] = t;
  }
  return m;
}
