import defaults from './brand.default.js';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Deep-merge `over` onto `base`. Objects merge key by key; arrays and scalars replace. */
export function deepMerge(base, over) {
  if (!isObject(over)) return over === undefined ? base : over;
  const out = isObject(base) ? { ...base } : {};
  for (const [k, v] of Object.entries(over)) {
    if (k.startsWith('//') || k === '$comment') continue; // allow comment keys in prospect JSON
    out[k] = isObject(v) && isObject(base?.[k]) ? deepMerge(base[k], v) : v;
  }
  return out;
}

export function slugFromUrl(url = location.href) {
  const p = new URL(url).searchParams.get('p');
  return p && /^[a-z0-9][a-z0-9-]{0,63}$/i.test(p) ? p.toLowerCase() : '';
}

/**
 * Resolve the config for this page:
 * 1. A baked prospect build injects window.__RIDGELINE__ (already merged).
 * 2. Otherwise ?p=<slug> fetches /prospects/<slug>.json and merges it over the default.
 * 3. Otherwise the default brand.
 */
export async function loadConfig() {
  if (window.__RIDGELINE__) return deepMerge(defaults, window.__RIDGELINE__);
  const slug = slugFromUrl();
  if (!slug) return defaults;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}prospects/${slug}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${res.status}`);
    const prospect = await res.json();
    return deepMerge(defaults, prospect);
  } catch (err) {
    console.warn(`[ridgeline] prospect "${slug}" could not be loaded (${err.message}); using default brand.`);
    return defaults;
  }
}
