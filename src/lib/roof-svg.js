// The Anatomy drawing: a clean cross-section of a pitched roof, generated in code.
// Charcoal hairlines on stone; the accent is applied by CSS to the active layer only.

const TH = (30 * Math.PI) / 180;
const COS = Math.cos(TH);
const SIN = Math.sin(TH);
const CX = 320;
const EY = 300; // eave (rafter tip) height
const EL = { x: 60, y: EY, ux: COS, uy: -SIN, nx: -SIN, ny: -COS }; // left slope: eave → ridge
const ER = { x: 580, y: EY, ux: -COS, uy: -SIN, nx: SIN, ny: -COS }; // right slope
const f = (n) => Math.round(n * 10) / 10;

const P = (side, s, d) => [side.x + s * side.ux + d * side.nx, side.y + s * side.uy + d * side.ny];
// distance along a slope at which an offset line `d` reaches the ridge centre-line
const sRidge = (d) => (CX - EL.x + d * SIN) / COS;
// distance along the right slope where the offset line `d` meets horizontal position x
const sAtX = (x, d) => (ER.x - x + d * SIN) / COS;

const CH = { x0: 432, x1: 470, top: 92 }; // chimney on the right slope

const pts = (arr) => arr.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
const path = (arr, cls = '', extra = '') => `<path class="${cls}" pathLength="1" d="M${pts(arr)}" ${extra}/>`;

/** Offset line along both slopes, interrupted by the chimney on the right. */
function offsetLine(d, s0 = 0, cls = '') {
  const left = path([P(EL, s0, d), P(EL, sRidge(d), d)], cls);
  const rightLow = path([P(ER, s0, d), P(ER, sAtX(CH.x1, d), d)], cls);
  const rightHigh = path([P(ER, sAtX(CH.x0, d), d), P(ER, sRidge(d), d)], cls);
  return left + rightLow + rightHigh;
}

function ticks(d0, d1, every, s0, cls = '') {
  let out = '';
  for (const side of [EL, ER]) {
    for (let s = s0 + every; s < sRidge(d1) - 6; s += every) {
      if (side === ER && s > sAtX(CH.x1, d1) - 3 && s < sAtX(CH.x0, d0) + 3) continue;
      out += path([P(side, s, d0), P(side, s, d1)], cls);
    }
  }
  return out;
}

function courses() {
  // lapped courses: each unit rises from the underlay (d=10) to its butt edge (d=17)
  const step = 21;
  let out = '';
  for (const side of [EL, ER]) {
    const end = sRidge(12) - 10;
    for (let s = -9; s < end; s += step) {
      const s1 = Math.min(s + step + 4, end + 6);
      if (side === ER && s1 > sAtX(CH.x1, 10) - 2 && s < sAtX(CH.x0, 10) + 2) continue;
      out += path([P(side, s, 10), P(side, s, 17), P(side, s1, 11)], 'lay__stroke');
    }
  }
  return out;
}

function context() {
  const rafterDepth = 16;
  const parts = [
    // rafters (top and bottom lines)
    path([P(EL, -4, 0), [CX, EY - (CX - EL.x) * Math.tan(TH)], P(ER, -4, 0)], 'ctx'),
    path([P(EL, 4, -rafterDepth), P(EL, sRidge(-rafterDepth), -rafterDepth)], 'ctx ctx--soft'),
    path([P(ER, 4, -rafterDepth), P(ER, sRidge(-rafterDepth), -rafterDepth)], 'ctx ctx--soft'),
    // rafter tails
    path([P(EL, -4, 0), P(EL, 4, -rafterDepth)], 'ctx'),
    path([P(ER, -4, 0), P(ER, 4, -rafterDepth)], 'ctx'),
    // ceiling joist + walls + ground
    path([[100, 316], [540, 316]], 'ctx'),
    path([[112, 316], [112, 392]], 'ctx'),
    path([[528, 316], [528, 392]], 'ctx'),
    path([[40, 392], [600, 392]], 'ctx ctx--soft'),
    // gutters
    path([[42, 296], [44, 308], [56, 308], [58, 296]], 'ctx'),
    path([[598, 296], [596, 308], [584, 308], [582, 296]], 'ctx'),
    // chimney stack, down into the loft
    path([[CH.x0, CH.top], [CH.x0, 316]], 'ctx'),
    path([[CH.x1, CH.top], [CH.x1, 316]], 'ctx'),
    path([[CH.x0 - 4, CH.top], [CH.x1 + 4, CH.top]], 'ctx'),
    path([[CH.x0 - 4, CH.top - 6], [CH.x1 + 4, CH.top - 6]], 'ctx'),
    path([[CH.x0 - 4, CH.top - 6], [CH.x0 - 4, CH.top]], 'ctx'),
    path([[CH.x1 + 4, CH.top - 6], [CH.x1 + 4, CH.top]], 'ctx')
  ];
  // brick courses above the roof line
  for (let y = CH.top + 9; y < 170; y += 9) parts.push(path([[CH.x0, y], [CH.x1, y]], 'ctx ctx--faint'));
  return parts.join('');
}

function flashing() {
  // apron on the downslope (right) face, back gutter on the upslope (left) face, and eaves drip edges
  const sLow = sAtX(CH.x1, 18);
  const sHigh = sAtX(CH.x0, 18);
  const lowFoot = P(ER, sLow - 22, 18);
  const lowCorner = P(ER, sLow, 18);
  const highCorner = P(ER, sHigh, 18);
  const highFoot = P(ER, sHigh + 22, 18);
  return [
    path([lowFoot, lowCorner, [CH.x1, lowCorner[1] - 26]], 'lay__stroke'),
    path([highFoot, highCorner, [CH.x0, highCorner[1] - 26]], 'lay__stroke'),
    // counter-flashing tucked into the brick joints
    path([[CH.x1 + 3, lowCorner[1] - 30], [CH.x1, lowCorner[1] - 32], [CH.x1, lowCorner[1] - 20]], 'lay__stroke'),
    path([[CH.x0 - 3, highCorner[1] - 30], [CH.x0, highCorner[1] - 32], [CH.x0, highCorner[1] - 20]], 'lay__stroke'),
    // drip edges at both eaves
    path([P(EL, 8, 9), P(EL, -12, 9), P(EL, -12, 1)], 'lay__stroke'),
    path([P(ER, 8, 9), P(ER, -12, 9), P(ER, -12, 1)], 'lay__stroke')
  ].join('');
}

function ridge() {
  const apex = sRidge(0);
  const capL = P(EL, sRidge(22) - 18, 20);
  const capR = P(ER, sRidge(22) - 18, 20);
  const top = [CX, P(EL, sRidge(26), 26)[1]];
  // airflow: in at the soffits, up the rafter void, out at the ridge
  const air = (side) => path([P(side, -2, -8), P(side, sRidge(-8) - 12, -8)], 'lay__air');
  return [
    path([capL, top, capR], 'lay__stroke'),
    path([P(EL, sRidge(22) - 18, 20), P(EL, sRidge(22) - 18, 14)], 'lay__stroke'),
    path([P(ER, sRidge(22) - 18, 20), P(ER, sRidge(22) - 18, 14)], 'lay__stroke'),
    air(EL),
    air(ER),
    path([[CX, EY - apex * SIN + 2], [CX, top[1] - 16]], 'lay__air'),
    path([[CX - 5, top[1] - 11], [CX, top[1] - 17], [CX + 5, top[1] - 11]], 'lay__stroke')
  ].join('');
}

const LEADERS = [
  // [layer, side, s, d at layer, label offset]
  [1, EL, 70, 3],
  [2, EL, 120, 8],
  [3, ER, sAtX(CH.x1, 18) - 12, 18],
  [4, EL, 190, 15],
  [5, EL, sRidge(20) - 16, 21]
];

function leader([n, side, s, d]) {
  const a = P(side, s, d + 2);
  const b = P(side, s, d + 34);
  const lx = b[0] + side.nx * 10;
  const ly = b[1] + side.ny * 10;
  return `<g class="lead lead--${n}">${path([a, b], 'lead__line')}<text x="${f(lx)}" y="${f(ly + 4)}" text-anchor="middle">${n}</text></g>`;
}

/**
 * @param {object} o
 * @param {number} o.upto  layers 1..upto are drawn (5 = complete roof)
 * @param {number} o.active  the accent layer (0 = none)
 * @param {string} o.title  accessible title
 */
export function roofSvg({ upto = 5, active = 0, title = 'Cross-section of a pitched roof', idSuffix = '' } = {}) {
  const layers = [
    ['Roof deck', offsetLine(0, -2, 'lay__stroke') + offsetLine(6, -2, 'lay__stroke') + ticks(0, 6, 34, -2, 'lay__stroke lay__stroke--fine')],
    ['Underlayment', offsetLine(8.5, -10, 'lay__stroke') + ticks(8.5, 6, 58, -10, 'lay__stroke lay__stroke--fine')],
    ['Flashing', flashing()],
    ['Roof covering', courses()],
    ['Ridge & ventilation', ridge()]
  ];
  const groups = layers
    .map(
      ([name, body], i) =>
        `<g class="lay lay--${i + 1}${i + 1 === active ? ' is-active' : ''}${i + 1 > upto ? ' is-hidden' : ''}" data-layer="${i + 1}" aria-label="${name}">${body}${leader(LEADERS[i])}</g>`
    )
    .join('');
  return `<svg class="roof-svg" viewBox="20 60 600 345" role="img" aria-labelledby="roof-title${idSuffix}" preserveAspectRatio="xMidYMid meet"><title id="roof-title${idSuffix}">${title}</title><g class="ctx-g">${context()}</g>${groups}</svg>`;
}
