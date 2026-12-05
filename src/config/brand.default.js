// Sample brand: Lamdec Roofings (Oakmint's own reference client). Every fact here is real and public on
// lamdecroofings.com. A prospect file overrides only what differs; anything left empty is hidden, never faked.
export default {
  companyName: 'Lamdec Roofings',
  logo: { src: '', alt: '' }, // SVG/PNG; empty → generated wordmark
  accent: '#99193A',
  locale: 'en-IN',
  demoMode: false,

  hero: {
    label: 'Lamdec Roofing · Kerala, India',
    headline: 'The Complete Roofing Solution',
    support: 'Shingle and stone-coated roofing, supplied and installed by our own skilled team across South India.'
  },

  contact: {
    phoneE164: '+917306156061',
    whatsappNumber: '917306156061', // digits only, with country code
    email: 'lamdecroofings@gmail.com'
  },
  quoteChannel: 'whatsapp', // 'whatsapp' | 'sms' | 'email'

  // Projects feed the hero carousel (hero: true) and, later, Our work. image: '' shows a labelled empty slot.
  projects: [
    { image: '', town: 'Tirur, Malappuram', roofType: 'Sloped roof', material: 'Shingles', hero: true },
    { image: '', town: 'Mayanad, Calicut', roofType: 'Sloped roof', material: 'Stone-coated', hero: true },
    { image: '', town: 'Panangangara, Malappuram', roofType: 'Flat roof', material: 'Stone-coated', hero: true },
    { image: '', town: 'Aluva, Ernakulam', roofType: 'Sloped roof', material: 'Shingles', hero: true }
  ],

  // Nav links point at these sections; a section switched off here drops out of the nav.
  sections: { services: true, materials: true, process: true, work: true, quote: true, locations: true },

  oakmint: { contactUrl: '' }
};
