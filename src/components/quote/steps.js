import { areaLabel, sizeOptions } from '../../lib/locale.js';

export const CHANNEL = {
  whatsapp: { send: 'Send on WhatsApp', short: 'WhatsApp quote', band: 'Quote on WhatsApp', pill: 'Quote' },
  sms: { send: 'Send by text', short: 'Text us', band: 'Quote by text', pill: 'Quote' },
  email: { send: 'Send by email', short: 'Email us', band: 'Quote by email', pill: 'Quote' }
};

export const channelOf = (cfg) => (CHANNEL[cfg.quoteChannel] ? cfg.quoteChannel : 'whatsapp');

/** All available steps. Config `quote.steps` chooses and orders them. */
export function stepDefs(cfg) {
  return {
    property: {
      id: 'property',
      type: 'choice',
      title: 'What’s the property?',
      key: 'Property',
      options: ['Home', 'Commercial', 'Industrial', 'Other']
    },
    need: {
      id: 'need',
      type: 'choice',
      title: 'What do you need?',
      key: 'Need',
      options: ['New roof / replacement', 'Repair or leak', 'Inspection', 'Gutters & fascia', 'Not sure']
    },
    size: {
      id: 'size',
      type: 'choice',
      title: 'Roughly how big is the roof?',
      key: 'Roof size',
      options: sizeOptions(cfg.units)
    },
    timing: {
      id: 'timing',
      type: 'choice',
      title: 'How soon?',
      key: 'Timing',
      options: ['Urgent (it’s leaking)', 'Within a month', 'In the next few months', 'Just planning']
    },
    area: {
      id: 'area',
      type: 'text',
      title: 'Where’s the property?',
      key: 'Area',
      label: areaLabel(cfg.locale),
      placeholder: '',
      autocomplete: 'postal-code',
      required: true
    },
    name: {
      id: 'name',
      type: 'name',
      title: 'Your name',
      key: 'Name',
      label: 'Your name',
      autocomplete: 'name',
      required: true
    }
  };
}

export function steps(cfg) {
  const defs = stepDefs(cfg);
  const order = (cfg.quote?.steps || Object.keys(defs)).filter((id) => defs[id]);
  // area and name are needed for the message; keep them even if a config removes them
  for (const must of ['area', 'name']) if (!order.includes(must)) order.push(must);
  return order.map((id) => defs[id]);
}

/** Map a service row name to the closest "What do you need?" option. */
export function needFromService(name = '') {
  const n = name.toLowerCase();
  if (n.includes('replace') || n.includes('new')) return 'New roof / replacement';
  if (n.includes('repair') || n.includes('leak')) return 'Repair or leak';
  if (n.includes('inspect') || n.includes('report')) return 'Inspection';
  if (n.includes('gutter') || n.includes('fascia') || n.includes('soffit')) return 'Gutters & fascia';
  return '';
}
