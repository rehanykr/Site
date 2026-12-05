// Locale-driven formatting: phone display from E.164, area labels, unit options.

const REGION_CC = { US: '1', CA: '1', GB: '44', IE: '353', AU: '61', NZ: '64', ZA: '27', DE: '49', FR: '33', NL: '31', ES: '34', IT: '39', AE: '971', IN: '91', SG: '65' };

export const region = (locale = 'en-GB') => (String(locale).split('-')[1] || 'GB').toUpperCase();

/** Split an E.164 number into [countryCode, national digits]. */
function splitE164(e164) {
  const digits = String(e164 || '').replace(/\D/g, '');
  if (!digits) return ['', ''];
  const codes = Object.values(REGION_CC).sort((a, b) => b.length - a.length);
  for (const cc of codes) if (digits.startsWith(cc)) return [cc, digits.slice(cc.length)];
  return [digits.slice(0, 2), digits.slice(2)];
}

const group = (s, sizes) => {
  const out = [];
  let i = 0;
  for (const n of sizes) {
    if (i >= s.length) break;
    out.push(s.slice(i, i + n));
    i += n;
  }
  if (i < s.length) out[out.length - 1] += s.slice(i);
  return out.join(' ');
};

function nationalFormat(cc, n) {
  switch (cc) {
    case '1':
      return n.length === 10 ? `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}` : n;
    case '44':
      if (n.startsWith('7')) return `0${group(n, [4, 6])}`; // 07xxx xxxxxx
      if (n.startsWith('20') || n.startsWith('23') || n.startsWith('24') || n.startsWith('28') || n.startsWith('29'))
        return `0${group(n, [2, 4, 4])}`; // 020 xxxx xxxx
      if (/^1\d1|^11/.test(n)) return `0${group(n, [3, 3, 4])}`; // 0161 xxx xxxx
      return `0${group(n, [4, 6])}`; // 01xxx xxxxxx
    case '61':
      return n.startsWith('4') ? `0${group(n, [3, 3, 3])}` : `0${group(n, [1, 4, 4])}`;
    case '64':
      return n.startsWith('2') ? `0${group(n, [2, 3, 4])}` : `0${group(n, [1, 3, 4])}`;
    case '353':
      return n.startsWith('8') ? `0${group(n, [2, 3, 4])}` : `0${group(n, [1, 3, 4])}`;
    case '27':
      return `0${group(n, [2, 3, 4])}`;
    default:
      return `0${group(n, [3, 3, 4])}`;
  }
}

function internationalFormat(cc, n) {
  if (cc === '1' && n.length === 10) return `+1 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  return `+${cc} ${group(n, [3, 3, 4])}`;
}

/** Display a phone number the way people in the site's locale would write it. */
export function formatPhone(e164, locale) {
  const [cc, n] = splitE164(e164);
  if (!cc) return '';
  const local = REGION_CC[region(locale)];
  return local === cc ? nationalFormat(cc, n) : internationalFormat(cc, n);
}

export function areaLabel(locale) {
  const r = region(locale);
  if (r === 'US') return 'ZIP code';
  if (r === 'CA') return 'Postal code';
  if (r === 'IE') return 'Eircode or area';
  return 'Postcode';
}

export function sizeOptions(units) {
  return units === 'm2'
    ? ['Under 100 m²', '100–200 m²', '200–350 m²', '350+ m²', 'Not sure']
    : ['Under 1,000 sq ft', '1,000–2,000 sq ft', '2,000–3,500 sq ft', '3,500+ sq ft', 'Not sure'];
}

/** Derived, display-ready contact fields. */
export function contactInfo(cfg) {
  const c = cfg.contact || {};
  const phoneDisplay = c.phoneDisplay || formatPhone(c.phoneE164, cfg.locale);
  return {
    ...c,
    phoneDisplay,
    tel: c.phoneE164 ? `tel:${String(c.phoneE164).replace(/[^\d+]/g, '')}` : '',
    whatsappNumber: String(c.whatsappNumber || '').replace(/\D/g, '')
  };
}
