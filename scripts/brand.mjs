/**
 * Vector brand kit, rebuilt from the original raster logo (task T-3).
 * Node positions, sizes and links were traced from the raster (source pixel coordinates);
 * "GF" and "SNOWBALL EFFECT" are constructed geometric glyphs matched to its letterforms.
 *
 *   npm run brand
 *
 * Writes public/brand/*.svg|png, the favicon set, site.webmanifest and favicon.ico.
 * Deterministic: re-running produces the same files.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const OUT = 'public/brand';
const NAVY = '#050F24';
const INK = '#F4F8FF';
const CYAN = '#22D3EE';

// ---------------------------------------------------------------------------------------------
// Sphere icon: [x, y, radius, traced colour] in raster pixels, and links between node indices.
// ---------------------------------------------------------------------------------------------
const NODES = [[556, 278.6, 8.9, '#01e7ec'], [404, 292, 5.1, '#15b8f8'], [453.4, 293.8, 6.3, '#01ccf2'], [350.9, 303.8, 6.9, '#f7f8fa'], [513.5, 314.5, 7.4, '#00d6eb'], [352.4, 333.3, 10.2, '#eff7fc'], [298.1, 332.4, 6.4, '#f9f9fa'], [461.5, 337.3, 6.3, '#05caf7'], [562, 344.2, 9.7, '#01e6ec'], [406.5, 353.5, 15.5, '#04c6f8'], [303.2, 351.8, 4.7, '#42bbf7'], [264.4, 369.4, 7.3, '#f9fafb'], [474, 370.6, 5.3, '#02bdf0'], [313, 390.1, 13.9, '#e7f4fd'], [518.6, 389.3, 11.4, '#01e0ec'], [600.5, 382, 3.3, '#02d2e5'], [370.5, 412.5, 10.8, '#e4f1fb'], [579.7, 408.9, 7.4, '#00e0e7'], [466.7, 414.5, 10.9, '#4abafa'], [240.5, 423.3, 8.9, '#fafafb'], [416.5, 419.3, 6.1, '#14b0f7'], [505.7, 434.8, 5.8, '#01d7e8'], [544.3, 438, 8.7, '#00e0ec'], [592.8, 456.3, 5.6, '#00dbef'], [324, 469.9, 18.0, '#fdfcfd'], [267.1, 463.5, 7.2, '#f9fafa'], [474.7, 464, 4.0, '#03b3eb'], [427.4, 481.3, 18.9, '#2993fd'], [509.5, 476.1, 7.2, '#02d3e6'], [560, 479.1, 5.1, '#01bfee'], [242.7, 501.9, 9.6, '#fbfbfc'], [486.7, 507.8, 8.4, '#02cfee'], [534.5, 511.1, 7.7, '#01c0f1'], [278.5, 512.5, 7.5, '#f7f9fa'], [588.6, 516.6, 9.4, '#02c2f6'], [379.8, 539.8, 13.0, '#ecf5fd'], [551.7, 544.7, 4.3, '#08adf3'], [447.1, 556, 11.6, '#40abfa'], [322.8, 564.4, 12.0, '#ebf5fc'], [272.7, 563.4, 9.0, '#ebf5fc'], [503.9, 574.1, 11.7, '#10a6f9'], [549.5, 583, 3.3, '#0baef5'], [398.2, 605.5, 11.5, '#3fa7fb'], [316.4, 605.7, 7.1, '#e5f1fc'], [465.9, 611.1, 8.8, '#21a4fc'], [365.1, 627.4, 6.7, '#e7f1fb'], [418.5, 632.9, 5.4, '#30a4f9']];
const EDGES = [[1,3],[3,5],[3,6],[5,9],[5,10],[5,11],[5,13],[5,16],[6,11],[6,13],[7,9],[9,16],[9,18],[10,11],[10,13],[10,24],[11,13],[13,19],[13,24],[13,25],[14,17],[16,24],[16,27],[18,21],[18,27],[19,25],[21,28],[24,25],[24,27],[24,33],[24,35],[24,38],[25,30],[25,33],[27,31],[27,35],[28,31],[28,37],[30,33],[31,37],[33,38],[33,39],[35,37],[35,38],[35,40],[35,42],[36,40],[37,40],[37,42],[38,39],[38,42],[38,43],[38,45],[40,44],[42,44],[42,45],[42,46],[43,45],[44,46]];
/** Outer rim of the sphere, drawn as a smooth curve through these nodes. */
const RIM = [1, 3, 6, 11, 19, 30, 39, 43, 45, 46, 44, 40];

const PALETTE = { W: INK, B: '#2F8BFF', S: '#4DADFB', A: '#08C4F4', C: '#14DDEA' };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const nearest = (c) =>
  Object.entries(PALETTE)
    .map(([k, v]) => [k, rgb(v).reduce((s, x, i) => s + (x - rgb(c)[i]) ** 2, 0)])
    .sort((a, b) => a[1] - b[1])[0][0];
const nodes = NODES.map(([x, y, r, c]) => ({ x, y, r, k: nearest(c) }));

/** Catmull-Rom → cubic Bézier through the points. */
function smooth(pts) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const f = (v) => +v.toFixed(1);
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * Colour schemes. `full`: the original colours for dark backgrounds. `light`: for white/light
 * backgrounds (white nodes become navy). `mono`: one colour for everything.
 */
const schemes = {
  dark: { node: (k) => PALETTE[k], line: (ks) => (ks === 'WW' ? '#E3EEFF' : /[AC]/.test(ks) ? '#1EB6EC' : '#3D8EF7'), rim: ['#A9CCFF', '#2F8BFF'], gf: INK, snow: INK, effect: CYAN, divider: CYAN },
  light: { node: (k) => (k === 'W' ? '#0A1A3A' : k === 'C' || k === 'A' ? '#0AA5C8' : '#1F6FE5'), line: (ks) => (ks === 'WW' ? '#0A1A3A' : /[AC]/.test(ks) ? '#0AA5C8' : '#1F6FE5'), rim: ['#0A1A3A', '#1F6FE5'], gf: NAVY, snow: NAVY, effect: '#0A8FB0', divider: '#0AA5C8' },
  white: { node: () => '#FFFFFF', line: () => '#FFFFFF', rim: ['#FFFFFF', '#FFFFFF'], gf: '#FFFFFF', snow: '#FFFFFF', effect: '#FFFFFF', divider: '#FFFFFF' },
  navy: { node: () => NAVY, line: () => NAVY, rim: [NAVY, NAVY], gf: NAVY, snow: NAVY, effect: NAVY, divider: NAVY },
};

const rimPairs = new Set(RIM.slice(1).map((v, i) => [RIM[i], v].sort((a, b) => a - b).join('-')));

/** The sphere as SVG markup in raster coordinates. `minR` drops tiny particles (small sizes). */
function sphere(scheme, { id = 'g', minR = 0, line = 2.2 } = {}) {
  const s = schemes[scheme];
  const keep = (n) => n.r >= minR;
  const lines = EDGES.filter(([i, j]) => !rimPairs.has(`${i}-${j}`) && keep(nodes[i]) && keep(nodes[j]))
    .map(([i, j]) => {
      const a = nodes[i], b = nodes[j];
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${s.line(a.k + b.k)}"/>`;
    })
    .join('');
  const dots = nodes.filter(keep).map((n) => `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${s.node(n.k)}"/>`).join('');
  return (
    `<defs><linearGradient id="${id}-rim" x1="0" x2="1"><stop offset="0" stop-color="${s.rim[0]}"/><stop offset="1" stop-color="${s.rim[1]}"/></linearGradient></defs>` +
    `<path d="${smooth(RIM.map((i) => nodes[i]))}" fill="none" stroke="url(#${id}-rim)" stroke-width="${line + 0.2}" stroke-linecap="round"/>` +
    `<g stroke-width="${line}" stroke-linecap="round">${lines}</g><g>${dots}</g>`
  );
}

// ---------------------------------------------------------------------------------------------
// Wordmark. "GF": heavy geometric caps (stroke 31 on a 189 cap height). Small caps: monoline,
// stroke 3.6 on a 39 cap height, positioned exactly where the raster has them.
// ---------------------------------------------------------------------------------------------
const GF_X = 721, GF_Y = 339;
const GF = [
  // G: flat top bar, rounded left side, square bottom-right corner, stem up to the crossbar.
  'M179 15.5H84A68.5 68.5 0 0 0 15.5 84V105A68.5 68.5 0 0 0 84 173.5H163.5V98.5H90',
  // F
  'M246.5 189V15.5H372M246.5 98.5H364',
];

const CAP = 39, T = 1.8; // cap height, half stroke
const glyphs = {
  S: (w) => `M${w - T} ${CAP * 0.2}C${w - T} ${CAP * 0.06} ${w * 0.76} ${T} ${w / 2} ${T}C${w * 0.22} ${T} ${T} ${CAP * 0.1} ${T} ${CAP * 0.27}C${T} ${CAP * 0.46} ${w * 0.3} ${CAP * 0.48} ${w / 2} ${CAP * 0.5}C${w * 0.74} ${CAP * 0.52} ${w - T} ${CAP * 0.58} ${w - T} ${CAP * 0.74}C${w - T} ${CAP * 0.92} ${w * 0.76} ${CAP - T} ${w / 2} ${CAP - T}C${w * 0.22} ${CAP - T} ${T} ${CAP * 0.92} ${T} ${CAP * 0.78}`,
  N: (w) => `M${T} ${CAP}V${T}L${w - T} ${CAP - T}V0`,
  O: (w) => `M${w / 2} ${T}A${w / 2 - T} ${CAP / 2 - T} 0 1 0 ${w / 2} ${CAP - T}A${w / 2 - T} ${CAP / 2 - T} 0 1 0 ${w / 2} ${T}Z`,
  W: (w) => `M${T} 0L${w * 0.25} ${CAP - T}L${w / 2} ${T * 2}L${w * 0.75} ${CAP - T}L${w - T} 0`,
  B: (w) => {
    const r1 = (CAP * 0.47 - T) / 2, r2 = (CAP - T - CAP * 0.47) / 2;
    const x1 = w - T - r1 - 1.5, x2 = w - T - r2;
    return `M${T} ${CAP * 0.47}H${x1}A${r1} ${r1} 0 0 0 ${x1} ${T}H${T}V${CAP - T}H${x2}A${r2} ${r2} 0 0 0 ${x2} ${CAP * 0.47}H${T}`;
  },
  A: (w) => {
    const y = CAP * 0.7, k = (CAP - y) / CAP;
    return `M${T} ${CAP}L${w / 2} ${T}L${w - T} ${CAP}M${T + (w / 2 - T) * k} ${y}H${w - T - (w / 2 - T) * k}`;
  },
  L: (w) => `M${T} 0V${CAP - T}H${w}`,
  E: (w) => `M${w} ${T}H${T}V${CAP - T}H${w}M${T} ${CAP / 2}H${w * 0.9}`,
  F: (w) => `M${w} ${T}H${T}V${CAP}M${T} ${CAP / 2}H${w * 0.9}`,
  C: (w) => {
    const r = CAP / 2 - T, cx = CAP / 2, cy = CAP / 2, a = (50 * Math.PI) / 180;
    const p = (s) => `${(cx + r * Math.cos(s * a)).toFixed(2)} ${(cy + r * Math.sin(s * a)).toFixed(2)}`;
    return `M${p(-1)}A${r} ${r} 0 1 0 ${p(1)}`;
  },
  T: (w) => `M0 ${T}H${w}M${w / 2} ${T}V${CAP}`,
};
/** [letter, left x, right x] from the raster's column scan; baseline at y 567. */
const SMALL = [
  ['S', 726, 755], ['N', 780, 814], ['O', 840, 880], ['W', 901, 958], ['B', 982, 1013], ['A', 1034, 1073], ['L', 1096, 1121], ['L', 1145, 1170],
  ['E', 1225, 1252], ['F', 1278, 1303], ['F', 1328, 1354], ['E', 1379, 1406], ['C', 1429, 1462], ['T', 1482, 1513],
];
const SMALL_Y = 567;

function wordmark(scheme) {
  const s = schemes[scheme];
  const gf = `<g transform="translate(${GF_X} ${GF_Y})" fill="none" stroke="${s.gf}" stroke-width="31">${GF.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  const small = SMALL.map(([ch, x0, x1], i) => {
    const color = i < 8 ? s.snow : s.effect;
    return `<path transform="translate(${x0} ${SMALL_Y})" d="${glyphs[ch](x1 - x0)}" stroke="${color}"/>`;
  }).join('');
  return `${gf}<g fill="none" stroke-width="3.6" stroke-linejoin="miter">${small}</g>`;
}

function divider(scheme, id) {
  const c = schemes[scheme].divider;
  return `<defs><linearGradient id="${id}-div" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><rect x="665" y="330" width="2.4" height="282" fill="url(#${id}-div)"/>`;
}

// Bounding boxes in raster coordinates (with a little air).
const ICON_BOX = [226, 264, 386, 386];
const LOCKUP_BOX = [224, 262, 1300, 390];
const svg = (box, body, { title, bg } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}" role="img">${title ? `<title>${title}</title>` : ''}${bg ? `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="${bg}"/>` : ''}${body}</svg>\n`;

/** Icon on a navy tile, for favicons and app icons. `pad` is the share of the tile around the sphere. */
function tile(size, { pad = 0.12, radius = 0.22, small = false } = {}) {
  const [x, y, w] = ICON_BOX;
  const inner = size * (1 - pad * 2);
  const k = inner / w;
  const body = sphere('dark', { id: 't', minR: small ? 6 : 0, line: small ? 4.5 : 2.2 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * radius}" fill="${NAVY}"/><g transform="translate(${size * pad} ${size * pad}) scale(${k}) translate(${-x} ${-y})">${body}</g></svg>\n`;
}

const files = {
  'logo.svg': svg(LOCKUP_BOX, sphere('dark', { id: 'l' }) + divider('dark', 'l') + wordmark('dark'), { title: 'GF Snowball Effect' }),
  'logo-on-light.svg': svg(LOCKUP_BOX, sphere('light', { id: 'l' }) + divider('light', 'l') + wordmark('light'), { title: 'GF Snowball Effect' }),
  'logo-white.svg': svg(LOCKUP_BOX, sphere('white', { id: 'l' }) + divider('white', 'l') + wordmark('white'), { title: 'GF Snowball Effect' }),
  'logo-navy.svg': svg(LOCKUP_BOX, sphere('navy', { id: 'l' }) + divider('navy', 'l') + wordmark('navy'), { title: 'GF Snowball Effect' }),
  'icon.svg': svg(ICON_BOX, sphere('dark', { id: 'i' }), { title: 'GF Snowball Effect' }),
  'icon-on-light.svg': svg(ICON_BOX, sphere('light', { id: 'i' }), { title: 'GF Snowball Effect' }),
  'icon-white.svg': svg(ICON_BOX, sphere('white', { id: 'i' }), { title: 'GF Snowball Effect' }),
  'icon-navy.svg': svg(ICON_BOX, sphere('navy', { id: 'i' }), { title: 'GF Snowball Effect' }),
  // Simplified for 20-40 px (site header): drops the smallest particles, thicker links.
  'icon-small.svg': svg(ICON_BOX, sphere('dark', { id: 's', minR: 6, line: 4.5 })),
};

await mkdir(OUT, { recursive: true });
for (const [name, body] of Object.entries(files)) await writeFile(`${OUT}/${name}`, body);
// Favicon: fewer, bolder nodes so it reads at 16-32 px.
await writeFile('public/favicon.svg', tile(64, { pad: 0.08, small: true }));

// PNGs rendered in Chromium.
const browser = await chromium.launch();
const page = await browser.newPage();
async function png(markup, size, path, { transparent = false } = {}) {
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size[0]}px;height:${size[1]}px}</style>${markup}`);
  return page.screenshot({ path, omitBackground: transparent, type: 'png' });
}
await png(tile(180, { pad: 0.1, radius: 0 }), [180, 180], 'public/apple-touch-icon.png');
await png(tile(192), [192, 192], `${OUT}/icon-192.png`, { transparent: true });
await png(tile(512), [512, 512], `${OUT}/icon-512.png`, { transparent: true });
// Maskable: full-bleed tile, sphere inside the 80 % safe zone.
await png(tile(512, { pad: 0.18, radius: 0 }), [512, 512], `${OUT}/icon-maskable-512.png`);
// Square logo for Organization JSON-LD (Google wants ≥ 112 px, raster).
await png(tile(512, { pad: 0.14, radius: 0 }), [512, 512], `${OUT}/logo-square.png`);
// Lockup rasters for documents, email signatures and press.
await png(files['logo.svg'].replace('<svg ', `<svg style="background:${NAVY}" `), [1300, 390], `${OUT}/logo-1300.png`);
await png(files['logo-on-light.svg'], [1300, 390], `${OUT}/logo-on-light-1300.png`, { transparent: true });

// favicon.ico: 16, 32 and 48 px PNGs in one ICO container.
const sizes = [16, 32, 48];
const images = [];
for (const s of sizes) images.push(await png(tile(64, { pad: 0.08, small: true }).replace('width="64" height="64"', `width="${s}" height="${s}"`), [s, s], undefined, { transparent: true }));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...images]));
await browser.close();

await writeFile(
  'public/site.webmanifest',
  JSON.stringify(
    {
      name: 'GF Snowball Effect',
      short_name: 'GF Snowball',
      start_url: '/',
      display: 'browser',
      background_color: NAVY,
      theme_color: NAVY,
      icons: [
        { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log('✓ brand kit written to public/brand, favicon.svg/.ico, apple-touch-icon.png, site.webmanifest');
