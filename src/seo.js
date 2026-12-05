// Title, description and JSON-LD from config. Used at runtime and by the brand pre-render.
import { contactInfo } from './lib/locale.js';
import { jpgUrl } from './lib/media.js';

export function seoTitle(cfg) {
  return cfg.seo?.title || [cfg.companyName, cfg.city && cfg.city !== 'Your City' ? `Roofing in ${cfg.city}` : 'Roofing'].join(' · ');
}

export const seoDescription = (cfg) => cfg.seo?.description || cfg.hero?.support || '';

export function jsonLd(cfg, origin = '') {
  const c = contactInfo(cfg);
  const url = origin || (cfg.website?.domain ? `https://${cfg.website.domain}` : '');
  const data = {
    '@context': 'https://schema.org',
    '@type': 'RoofingContractor',
    name: cfg.companyName,
    ...(c.phoneE164 && { telephone: c.phoneE164 }),
    ...(c.email && { email: c.email }),
    ...(url && { url }),
    ...(cfg.hero?.image && { image: `${url}${jpgUrl(cfg.hero.image)}` }),
    ...(c.address && { address: { '@type': 'PostalAddress', streetAddress: c.address } }),
    ...((cfg.areas?.length || (cfg.city && cfg.city !== 'Your City')) && {
      areaServed: (cfg.areas?.length ? cfg.areas : [cfg.city]).map((name) => ({ '@type': 'Place', name }))
    }),
    ...(c.hours && { openingHours: c.hours })
  };
  const same = Object.values(c.socials || {}).filter(Boolean);
  if (same.length) data.sameAs = same;
  // Only real values, copied from their Google profile.
  if (Number(cfg.rating) && Number(cfg.reviewCount)) {
    data.aggregateRating = { '@type': 'AggregateRating', ratingValue: Number(cfg.rating), reviewCount: Number(cfg.reviewCount) };
  }
  return data;
}

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyMeta(cfg) {
  document.title = seoTitle(cfg);
  document.documentElement.lang = cfg.locale || 'en';
  setMeta('name', 'description', seoDescription(cfg));
  let ld = document.getElementById('ld-json');
  if (!ld) {
    ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.id = 'ld-json';
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(jsonLd(cfg, location.origin));
}
