// The live scene: a place and a moment in, CSS custom properties out.
// Pure functions, shared by the browser (inlined in the page), the build and the tests.

const RAD = Math.PI / 180;
const DAY = 864e5;

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => typeof a === 'number'
  ? a + (b - a) * t
  : '#' + hex(a).map((x, i) => Math.round(x + (hex(b)[i] - x) * t).toString(16).padStart(2, '0')).join('');

// keys: [[position, values], …] in order. Returns the values blended at a position.
const blend = (keys, at) => {
  let i = 0;
  while (i < keys.length - 2 && at >= keys[i + 1][0]) i++;
  const [p, a] = keys[i], [q, b] = keys[i + 1];
  const t = Math.min(1, Math.max(0, (at - p) / (q - p)));
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]));
};

// Clock time at the place, whatever the time zone of the visitor.
// day: 1 to 366. hour: 0 to 24, with decimals.
export function localTime(date, timeZone) {
  const p = {};
  new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(date).forEach((x) => { p[x.type] = Number(x.value); });
  return {
    year: p.year,
    day: Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(p.year, 0, 0)) / DAY),
    hour: p.hour + p.minute / 60,
  };
}

// Sunrise and sunset, in local clock hours, daylight saving time included.
export function sunTimes({ year, day }, { latitude, longitude, timeZone }) {
  const noonUtc = localTime(new Date(Date.UTC(year, 0, day, 12)), timeZone);
  const shift = noonUtc.hour - 12 + (noonUtc.day === day ? 0 : 24);
  const b = 2 * Math.PI * (day - 81) / 364;
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const declination = -23.44 * Math.cos(2 * Math.PI * (day + 10) / 365) * RAD;
  const lat = latitude * RAD;
  const half = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(lat) * Math.sin(declination)) / (Math.cos(lat) * Math.cos(declination))) / RAD / 15;
  const middle = 12 - longitude / 15 - equationOfTime / 60 + shift;
  return { rise: middle - half, set: middle + half };
}

// Light: night, dawn, noon and dusk are key moments, everything between them is blended.
// s sky, h hills and desk, c clouds, r wall, d desk edge, tc/ta tint, st stars, bi brightness, lp lamp, dy daylight
const LIGHT = {
  night: { s1: '#0C1430', s2: '#33497A', sun: '#FFB27A', h0: '#31456F', h3: '#111930', cd: '#2C3D66', ce: '#253459', r1: '#26345A', d1: '#5E4038', tc: '#131C38', ta: 0.8, st: 1, bi: 0.72, lp: 1, dy: 0 },
  dawn: { s1: '#3C5878', s2: '#E0A18A', sun: '#FFE0B0', h0: '#A98592', h3: '#262E3B', cd: '#B8959A', ce: '#A6878F', r1: '#7A6F86', d1: '#9A6A50', tc: '#4B5270', ta: 0.5, st: 0.25, bi: 0.9, lp: 0.5, dy: 0 },
  noon: { s1: '#3F86B4', s2: '#BFDDE4', sun: '#FFF0C2', h0: '#8FB6C2', h3: '#1F3D37', cd: '#B4D3E0', ce: '#A0C5D6', r1: '#7FA7A0', d1: '#B07A54', tc: '#7FA7A0', ta: 0, st: 0, bi: 1, lp: 0, dy: 1 },
  dusk: { s1: '#33365F', s2: '#E08B62', sun: '#FFC98A', h0: '#A9656A', h3: '#2A2538', cd: '#A56F78', ce: '#92626F', r1: '#6A4E68', d1: '#99603F', tc: '#3F2F52', ta: 0.52, st: 0.35, bi: 0.92, lp: 1, dy: 0 },
};

// Project cards: same light, their own colours, no seasons.
// kn stars and moon, kb/kw/ks brightness, kl lamp, csy how low the sun is
const CARDS = {
  night: { k1: '#552B3F', k2: '#743C45', k3: '#D9502E', k4: '#8C5150', k5: '#7C4649', k6: '#FFE9B8', k7: '#2C4A72', k8: '#3A5D8A', k9: '#4F739E', k10: '#44668F', k11: '#213A5E', kn: 1, kb: 0.62, kw: 0.6, ks: 0.84, kl: 1, csy: 120 },
  dawn: { k1: '#EFA682', k2: '#F6BF97', k3: '#FFD79A', k4: '#F8CFB0', k5: '#F1BC9C', k6: '#F3DCAE', k7: '#B7B8D2', k8: '#D2C6D6', k9: '#E0D3DE', k10: '#D0C3D3', k11: '#8894B8', kn: 0, kb: 0.92, kw: 0.9, ks: 0.97, kl: 0.4, csy: 24 },
  noon: { k1: '#F3B173', k2: '#F7C48D', k3: '#FDE4AE', k4: '#F9D2A2', k5: '#F6C48D', k6: '#E8D5B0', k7: '#A8C5DE', k8: '#BDD4E7', k9: '#CFE0ED', k10: '#BFD4E5', k11: '#7FA6C6', kn: 0, kb: 1, kw: 1.06, ks: 1, kl: 0, csy: 0 },
  dusk: { k1: '#DD7A50', k2: '#EC9A63', k3: '#FF7D45', k4: '#F0A67A', k5: '#E08E66', k6: '#FFE2A6', k7: '#9C8DB4', k8: '#C2A2B8', k9: '#D4B6C4', k10: '#BFA0B4', k11: '#6B6C98', kn: 0, kb: 0.86, kw: 0.78, ks: 0.94, kl: 0.9, csy: 30 },
};

// Year: h hills, rw vines, lc leaves, sk/sa sky, lv leaves on the branch, bl blossom, sn snow, hi height of the sun,
// wa wall, pg page, tf trees, fp/fc flowers, al falling leaves, su summer
const YEAR = {
  winter: { h1: '#DDE6EA', h2: '#C3D0D7', rw: '#6B5A50', lc: '#C98A4A', sk: '#8DA9BC', sa: 0.45, lv: 0, bl: 0, sn: 1, hi: 100, wa: '#7E98B4', pg: '#1D3049', tf: '#DCE6EA', fp: '#C8403F', fc: '#F2C45A', al: 0, su: 0 },
  spring: { h1: '#93BE8C', h2: '#64A560', rw: '#A8CF93', lc: '#9CCB84', sk: '#5FA3CC', sa: 0.15, lv: 0.4, bl: 1, sn: 0.2, hi: 118, wa: '#8DB893', pg: '#1E4034', tf: '#EDB4C3', fp: '#EE9DB2', fc: '#F6D779', al: 0, su: 0 },
  summer: { h1: '#DDBF6C', h2: '#6F9150', rw: '#A9C270', lc: '#5C9A52', sk: '#2F86C4', sa: 0.35, lv: 1, bl: 0, sn: 0, hi: 132, wa: '#DDB273', pg: '#17424F', tf: '#4F8A4B', fp: '#F6BE3B', fc: '#6B4026', al: 0, su: 1 },
  autumn: { h1: '#C98F52', h2: '#9C5A35', rw: '#DB9150', lc: '#E08A3C', sk: '#7FA3B5', sa: 0.3, lv: 0.86, bl: 0, sn: 0, hi: 112, wa: '#BC7458', pg: '#43271F', tf: '#D8742F', fp: '#E8853A', fc: '#7A3420', al: 1, su: 0 },
};

const percent = (x) => (x * 100).toFixed(2) + '%';

// at: what localTime() returns.
// vars: the custom properties. air: which moving elements show. wall: the colour for the browser bar.
export function sceneAt(at, place) {
  const { day, hour } = at;
  const { rise, set } = sunTimes(at, place);

  const through = ({ night, dawn, noon, dusk }) => blend([
    [-9, night], [rise - 1.1, night], [rise + 0.2, dawn], [rise + 2.2, noon],
    [set - 2, noon], [set, dusk], [set + 1.2, night], [40, night],
  ], hour);
  const L = through(LIGHT), C = through(CARDS);

  // each season holds for a while, then turns into the next
  const { winter, spring, summer, autumn } = YEAR;
  const Y = blend([
    [-21, winter], [51, winter], [84, spring], [115, spring], [166, summer],
    [243, summer], [278, autumn], [312, autumn], [344, winter], [400, winter],
  ], day);

  const lit = (c, k = 1) => mix(c, L.tc, L.ta * k);
  const own = 0.22 + 0.78 * L.dy, soft = 0.45 + 0.55 * L.dy;
  const wall = mix(L.r1, Y.wa, own);
  const snow = Math.max(0, Y.sn * 2 - 1);
  const swifts = Y.su * L.dy;
  const fireflies = Y.su * Math.max(0, L.st * 1.4 - 0.4);

  // sun and moon rise on the left, set on the right, behind the hills
  const arc = (t, height) => {
    const u = Math.min(1.12, Math.max(-0.12, t));
    return [(240 + 320 * u).toFixed(1) + 'px', (234 - height * Math.sin(Math.PI * u)).toFixed(1) + 'px'];
  };
  const [sx, sy] = arc((hour - rise) / (set - rise), Y.hi);
  const [mx, my] = arc((((hour - set) % 24 + 24) % 24) / (24 - (set - rise)), 112);

  const { kn, kb, kw, ks, csy, ...cards } = C;
  const vars = {
    s1: mix(L.s1, Y.sk, Y.sa * L.dy), s2: L.s2, sun: L.sun, cd: L.cd, ce: L.ce,
    h0: L.h0, h1: lit(Y.h1), h2: lit(Y.h2), h3: mix(L.h3, Y.pg, soft),
    r1: wall, d1: L.d1, st: L.st, bi: percent(L.bi), lp: L.lp,
    rw: lit(Y.rw), lc: lit(Y.lc, 0.75), bc: lit('#F6CDD6', 0.6), bd: lit('#DE8CA2', 0.6), bk: lit('#5A3B2E', 0.8),
    sc: lit('#F6F9FB', 0.75), sn: Y.sn, tf: lit(Y.tf, 0.85), cy: lit('#3C6A50', 0.85),
    fp: Y.fp, fc: Y.fc, pi: mix(Y.wa, '#3F6E70', 0.35),
    lv: Math.round(Y.lv * 16), bn: Math.round(Y.bl * 9),
    gs: snow, bl: Y.bl, al: Y.al, sw: swifts, ff: fireflies,
    sx, sy, mx, my,
    ...cards,
    kn: Math.max(0, kn * 2.5 - 1.5), kb: percent(kb), ks: percent(ks),
    kw: percent(kw / 1.06), // the colours in treasure.svg are stored at their brightest, 1.06
    csy: csy.toFixed(1) + 'px',
  };
  const air = Object.entries({ snow, petals: Y.bl, leaves: Y.al, swifts, fireflies })
    .filter(([, shown]) => shown > 0).map(([name]) => name).join(' ');
  return { vars, air, wall };
}
