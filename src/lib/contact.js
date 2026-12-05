// Phone display from E.164 by locale, plus tel/WhatsApp links.
const groups = { 91: [5, 5], 44: [4, 6], 1: [3, 3, 4], 61: [3, 3, 3], 64: [2, 3, 4], 971: [2, 3, 4] };

export function formatPhone(e164 = '') {
  const d = String(e164).replace(/\D/g, '');
  if (!d) return '';
  const cc = ['971', '91', '44', '61', '64', '1'].find((c) => d.startsWith(c)) || d.slice(0, 2);
  const rest = d.slice(cc.length);
  const sizes = groups[cc] || [3, 3, 4];
  const parts = [];
  let i = 0;
  for (const n of sizes) if (i < rest.length) parts.push(rest.slice(i, (i += n)));
  if (i < rest.length) parts[parts.length - 1] += rest.slice(i);
  return `+${cc} ${parts.join(' ')}`;
}

export function contactInfo(cfg) {
  const c = cfg.contact || {};
  const digits = String(c.phoneE164 || '').replace(/[^\d+]/g, '');
  const wa = String(c.whatsappNumber || '').replace(/\D/g, '');
  return {
    ...c,
    phoneDisplay: c.phoneDisplay || formatPhone(c.phoneE164),
    tel: digits ? `tel:${digits}` : '',
    whatsapp: wa ? `https://wa.me/${wa}` : ''
  };
}
