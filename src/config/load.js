// Config = default brand deep-merged with a prospect file (/?p=<slug>) or a baked window.__RIDGELINE__.
import base from './brand.default.js';

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Objects merge key by key; arrays and scalars replace. Keys starting with "//" are comments. */
export function deepMerge(a, b) {
  if (!isObj(b)) return b === undefined ? a : b;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (k.startsWith('//')) continue;
    out[k] = isObj(v) && isObj(a?.[k]) ? deepMerge(a[k], v) : v;
  }
  return out;
}

export const slugFromUrl = () => (new URLSearchParams(location.search).get('p') || '').replace(/[^a-z0-9-]/gi, '');

export async function loadConfig() {
  if (window.__RIDGELINE__) return deepMerge(base, window.__RIDGELINE__);
  const slug = slugFromUrl();
  if (!slug) return base;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}prospects/${slug}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    return deepMerge(base, await res.json());
  } catch (e) {
    console.warn(`[ridgeline] prospect "${slug}" not found, using the default brand`, e);
    return base;
  }
}
