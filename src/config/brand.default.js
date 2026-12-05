// Ridgeline — the full sample brand.
// Every section reads from this object. Prospect files in /public/prospects/<slug>.json
// hold only the fields that differ and are deep-merged over it (arrays are replaced, not merged).
// Run `npm run new-prospect -- <slug>` for a commented template of every field.

export default {
  companyName: 'Ashvale Roofing Co.',
  logo: { src: '', alt: 'Ashvale Roofing Co.' }, // empty → generated wordmark
  accent: '#A3201B',
  locale: 'en-GB',
  units: 'sqft', // 'sqft' | 'm2'
  city: 'Your City',
  foundedYear: 1999,
  warranty: '', // e.g. '10-year' — only if real; feeds the FAQ warranty answer
  contact: {
    phoneE164: '+15555550123',
    phoneDisplay: '', // auto-formatted when empty
    whatsappNumber: '15555550123', // digits only, with country code
    email: 'hello@example.com',
    address: '',
    hours: 'Mon–Sat, 7am–6pm',
    replyTime: 'a few hours',
    socials: { instagram: '', facebook: '', google: '' }
  },
  quoteChannel: 'whatsapp', // 'whatsapp' | 'sms' | 'email'
  website: { domain: 'example.com', credit: true },
  seo: {
    title: '', // empty → "{companyName} · Roofing in {city}"
    description: '' // empty → hero.support
  },
  hero: {
    variant: 'framed', // 'framed' | 'fullbleed'
    headline: ['Roofs built to', 'outlast', 'the weather.'],
    italicWord: 'outlast',
    support:
      'Replacements, repairs and flat roofs for homes and businesses, done properly the first time.',
    image: '/media/hero', // framed (4:5) photograph
    imageWide: '/media/hero-wide', // full-bleed (16:9) photograph; falls back to image
    imagePosition: '50% 40%',
    alt: 'A detached house with a new charcoal slate roof in low afternoon sun',
    caption: 'Slate re-roof',
    isSample: true
  },
  trust: [
    { value: 'auto', label: 'years on the tools' }, // 'auto' = from foundedYear; '' = hidden
    { value: '', label: 'roofs completed' },
    { value: '', label: 'workmanship warranty' }
  ],
  statement:
    'Every roof starts with a proper look at yours. A written quote before any work begins, a crew that treats your home with care, and a finish we are proud to put our name on.',
  services: [
    {
      name: 'Roof replacement',
      description: 'Stripped back to the deck and rebuilt, layer by layer.',
      image: '/media/services/replacement',
      alt: 'A new ridge line on a freshly laid roof'
    },
    {
      name: 'Repairs & leaks',
      description: 'Leaks traced to the source, then fixed properly.',
      image: '/media/services/repairs',
      alt: 'A repaired valley where two roof slopes meet'
    },
    {
      name: 'Flat & low-slope roofs',
      description: 'Single-ply membranes and built-up systems with clean, sealed seams.',
      image: '/media/services/flat',
      alt: 'A welded seam on a grey flat-roof membrane'
    },
    {
      name: 'Inspections & reports',
      description: 'A clear written report with photos, whether you are buying, selling or worried.',
      image: '/media/services/inspection',
      alt: 'A roof inspection under way on a pitched roof'
    },
    {
      name: 'Gutters, fascia & soffits',
      description: 'New runs that fall the right way, with boards that last.',
      image: '/media/services/gutters',
      alt: 'A new gutter line along the eaves of a house'
    }
  ],
  materials: [
    {
      name: 'Asphalt shingles',
      description: 'Practical, quick to lay and easy to repair.',
      image: '/media/materials/shingles',
      alt: 'Texture of laid asphalt shingles'
    },
    {
      name: 'Clay & concrete tile',
      description: 'Heavy, quiet in the rain and built for decades.',
      image: '/media/materials/tile',
      alt: 'Texture of laid clay roof tiles'
    },
    {
      name: 'Natural slate',
      description: 'Hand-fixed and the longest-lasting covering there is.',
      image: '/media/materials/slate',
      alt: 'Texture of laid natural slate'
    },
    {
      name: 'Standing-seam metal',
      description: 'Light, low-pitch friendly and crisp to look at.',
      image: '/media/materials/metal',
      alt: 'Texture of standing-seam metal roofing'
    },
    {
      name: 'Flat-roof membranes',
      description: 'Seamless single-ply and torch-on systems for low slopes.',
      image: '/media/materials/membrane',
      alt: 'Texture of a single-ply flat-roof membrane'
    }
  ],
  process: [
    { name: 'Message or call', description: 'Tell us about the roof. Photos help.' },
    { name: 'Site visit', description: 'We inspect it properly and measure up.' },
    { name: 'Written quote', description: 'A clear scope and price. No pressure.' },
    { name: 'Build & clean-up', description: 'Work done to schedule, site left tidy.' }
  ],
  projects: [
    {
      image: '/media/projects/metal',
      alt: 'Standing-seam metal roof on a barn-style house',
      location: 'Sample project',
      roofType: 'Standing-seam metal',
      year: 2025,
      isSample: true
    },
    {
      image: '/media/projects/clay',
      alt: 'Terracotta clay tile roof on a white rendered house',
      location: 'Sample project',
      roofType: 'Clay tile',
      year: 2025,
      isSample: true
    },
    {
      image: '/media/projects/flat',
      alt: 'Flat commercial roof with a grey membrane and skylights, seen from above',
      location: 'Sample project',
      roofType: 'Single-ply membrane',
      year: 2024,
      isSample: true
    },
    {
      image: '/media/projects/chimney',
      alt: 'Copper flashing around a brick chimney on a slate roof',
      location: 'Sample project',
      roofType: 'Slate & flashing',
      year: 2024,
      isSample: true
    },
    {
      image: '/media/projects/shingle',
      alt: 'Architectural asphalt shingles on a suburban home at golden hour',
      location: 'Sample project',
      roofType: 'Asphalt shingle',
      year: 2024,
      isSample: true
    },
    {
      image: '/media/projects/slate',
      alt: 'Close view of a newly hung natural slate roof',
      location: 'Sample project',
      roofType: 'Natural slate',
      year: 2023,
      isSample: true
    }
  ],
  beforeAfter: null, // { before, after, caption, beforeAlt, afterAlt }
  reviews: [], // real ones only: { quote, name, suburb, source }
  rating: null, // only from their real Google profile
  reviewCount: null,
  areas: [],
  faq: [
    {
      q: 'How much does a new roof cost?',
      a: 'It depends on size, pitch, access and material. We give a fixed written quote after a site visit.'
    },
    {
      q: 'How long does a replacement take?',
      a: 'Most homes take a few working days once we start. Bigger or more complex roofs take longer, and weather can move the dates. Your quote sets out the expected schedule.'
    },
    {
      q: 'Do you offer a warranty?',
      a: 'Yes. Our workmanship is covered by a {warranty} warranty, in writing. Materials also carry the manufacturer’s own warranty.',
      requires: 'warranty'
    },
    {
      q: 'Can you help with insurance claims?',
      a: 'We can inspect the damage and give you photos and a written report to send to your insurer. The claim itself stays between you and them.'
    },
    {
      q: 'Which material should I choose?',
      a: 'It comes down to the pitch of your roof, the look of the house, local rules and budget. We will talk you through the options on the site visit.'
    },
    {
      q: 'Do I need to be home during the work?',
      a: 'No. We need access to the outside of the property, and we will agree how to reach you if anything comes up.'
    }
  ],
  quote: {
    steps: ['property', 'need', 'size', 'timing', 'area', 'name']
  },
  sections: {
    statement: true,
    services: true,
    anatomy: true,
    materials: true,
    process: true,
    projects: true,
    reviews: true,
    areas: true,
    faq: true
  },
  demoMode: true,
  oakmint: { contactUrl: 'https://instagram.com/oakmint' } // replace with my real contact link
};
