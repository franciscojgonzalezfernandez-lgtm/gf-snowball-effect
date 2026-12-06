/**
 * Generates the Insights cover images: on-brand, language-neutral art built from the logo's
 * node sphere plus a visual metaphor per article. Rendered as SVG in headless Chromium and
 * saved as src/assets/insights/<key>.jpg (1600×900); Astro then serves AVIF/WebP sizes.
 *
 *   npm run covers                 # all covers
 *   npm run covers -- what-is-geo  # one cover
 *
 * Seeded randomness: the same script always produces the same images.
 */
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { C, particles, rng, sphere } from './lib/art.mjs';

const W = 1600;
const H = 900;
const OUT = 'src/assets/insights';

const defs = `
<defs>
  <radialGradient id="bgA" cx="30%" cy="40%" r="75%"><stop offset="0" stop-color="#10275a"/><stop offset="0.55" stop-color="#071533"/><stop offset="1" stop-color="${C.deep}"/></radialGradient>
  <radialGradient id="bgB" cx="85%" cy="15%" r="50%"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0.16"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <radialGradient id="sphereGlow"><stop offset="0" stop-color="${C.blue}" stop-opacity="0.38"/><stop offset="0.6" stop-color="${C.blue}" stop-opacity="0.08"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
  <radialGradient id="cyanGlow"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0.7"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
  <linearGradient id="lineGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
  <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0.2"/></linearGradient>
  <linearGradient id="glass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#16306a" stop-opacity="0.75"/><stop offset="1" stop-color="#0a1a3a" stop-opacity="0.55"/></linearGradient>
  <linearGradient id="glassStroke" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0.6"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0.15"/></linearGradient>
  <filter id="blur20"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#8fa3c4" stroke-opacity="0.06"/></pattern>
</defs>`;

const background = (seed) => `
<rect width="${W}" height="${H}" fill="url(#bgA)"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<rect width="${W}" height="${H}" fill="url(#bgB)"/>
${particles({ seed, count: 120, x0: 0, x1: W, y0: 0, y1: H, maxR: 1.6 })}`;

const pill = (x, y, label, { active = false, size = 30 } = {}) => {
  const w = label.length * size * 0.62 + size * 1.4;
  const h = size * 1.9;
  return `<g>
    ${active ? `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="${h}" fill="${C.cyan}" opacity="0.25" filter="url(#blur6)"/>` : ''}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${active ? C.cyan : '#0a1a3a'}" stroke="${active ? C.cyan : 'url(#glassStroke)'}" stroke-width="2"/>
    <text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" text-anchor="middle" font-family="Sora" font-weight="700" font-size="${size}" fill="${active ? C.deep : C.ink}" letter-spacing="1">${label}</text>
  </g>`;
};

const bars = (x, y, widths, { gap = 26, h = 12, color = C.muted, opacity = 0.35 } = {}) =>
  widths.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="${h}" rx="${h / 2}" fill="${color}" opacity="${opacity}"/>`).join('');

const covers = {
  /** GEO: an AI answer panel whose citation [2] beams back to a node on the brand sphere. */
  'what-is-geo': () => {
    const s = sphere({ cx: 470, cy: 470, r: 300, n: 170, seed: 11, rotY: 0.9 });
    const target = s.pts.filter((p) => p.z > 0.6 && p.x > 560).sort((a, b) => b.x - a.x)[0];
    const px = 860;
    const py = 170;
    return `${background(3)}
      ${particles({ seed: 5, count: 70, x0: 1100, x1: 1600, y0: 100, y1: 800, toward: { x: 470, y: 470 }, maxR: 2.6 })}
      ${s.svg}
      <path d="M${target.x},${target.y} C ${target.x + 180},${target.y - 40} ${px - 40},${py + 330} ${px + 318},${py + 312}" fill="none" stroke="url(#beam)" stroke-width="4" stroke-linecap="round"/>
      <path d="M${target.x},${target.y} C ${target.x + 180},${target.y - 40} ${px - 40},${py + 330} ${px + 318},${py + 312}" fill="none" stroke="${C.cyan}" stroke-width="12" stroke-opacity="0.18" filter="url(#blur6)"/>
      <circle cx="${target.x}" cy="${target.y}" r="34" fill="url(#cyanGlow)"/>
      <circle cx="${target.x}" cy="${target.y}" r="10" fill="${C.cyan}"/>
      <g>
        <rect x="${px}" y="${py}" width="620" height="560" rx="36" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="2"/>
        <rect x="${px + 330}" y="${py + 40}" width="250" height="56" rx="28" fill="${C.blue}" opacity="0.85"/>
        ${bars(px + 356, py + 62, [190], { color: C.ink, opacity: 0.7, h: 12 })}
        <g transform="translate(${px + 44},${py + 128})">
          <path d="M18 0 L23 13 L36 18 L23 23 L18 36 L13 23 L0 18 L13 13 Z" fill="${C.cyan}"/>
        </g>
        ${bars(px + 100, py + 136, [400, 470, 330], { color: C.ink, opacity: 0.55, gap: 32, h: 13 })}
        ${pill(px + 445, py + 222, '1', { size: 20 })}
        ${bars(px + 44, py + 300, [500, 270], { color: C.ink, opacity: 0.45, gap: 32, h: 13 })}
        ${pill(px + 332, py + 288, '2', { size: 22, active: true })}
        ${bars(px + 44, py + 396, [520, 420, 300], { color: C.ink, opacity: 0.35, gap: 32, h: 13 })}
        ${pill(px + 360, py + 452, '3', { size: 20 })}
      </g>`;
  },

  /** Multilingual SEO: four language spheres linked to each other (hreflang mesh). */
  'multilingual-seo-switzerland': () => {
    const nodes = [
      { x: 520, y: 300, code: 'de-CH', seed: 21 },
      { x: 1080, y: 290, code: 'fr-CH', seed: 22 },
      { x: 560, y: 660, code: 'it-CH', seed: 23 },
      { x: 1090, y: 640, code: 'en', seed: 24 },
    ];
    let arcs = '';
    nodes.forEach((a, i) =>
      nodes.slice(i + 1).forEach((b) => {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const d = `M${a.x},${a.y} Q${mx + (my - 470) * 0.25},${my - (mx - 800) * 0.25} ${b.x},${b.y}`;
        arcs += `<path d="${d}" fill="none" stroke="${C.cyan}" stroke-width="10" stroke-opacity="0.12" filter="url(#blur6)"/><path d="${d}" fill="none" stroke="url(#lineGrad)" stroke-width="2.5" stroke-opacity="0.8"/><path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-dasharray="2 18" stroke-linecap="round" opacity="0.7"/>`;
      }),
    );
    return `${background(7)}
      <circle cx="800" cy="470" r="420" fill="url(#sphereGlow)"/>
      ${arcs}
      ${nodes.map((n) => sphere({ cx: n.x, cy: n.y, r: 120, n: 70, seed: n.seed, rotY: n.seed / 5, hot: 0.18 }).svg).join('')}
      ${nodes.map((n, i) => pill(n.x - (n.code.length * 18.6 + 42) / 2, n.y + (i < 2 ? -205 : 145), n.code, { size: 30, active: i === 0 })).join('')}
      <circle cx="800" cy="470" r="16" fill="${C.cyan}"/><circle cx="800" cy="470" r="44" fill="url(#cyanGlow)"/>`;
  },

  /** Core Web Vitals: a speed gauge with the needle in the good zone, three metric pills. */
  'core-web-vitals': () => {
    const cx = 800;
    const cy = 640;
    const arc = (r, from, to) => {
      const p = (t) => [cx + Math.cos(Math.PI * (1 - t)) * r, cy - Math.sin(Math.PI * (1 - t)) * r];
      const [x1, y1] = p(from);
      const [x2, y2] = p(to);
      return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}`;
    };
    let ticks = '';
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * (1 - i / 40);
      const r1 = 470;
      const r2 = i % 5 ? 452 : 436;
      ticks += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy - Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy - Math.sin(a) * r2}" stroke="${C.muted}" stroke-opacity="${i % 5 ? 0.25 : 0.6}" stroke-width="${i % 5 ? 2 : 3}"/>`;
    }
    const needleA = Math.PI * (1 - 0.2);
    const rand = rng(101);
    const streaks = Array.from({ length: 18 }, () => {
      const y = 80 + rand() * 740;
      const x = rand() * 500;
      return `<line x1="${x}" y1="${y}" x2="${x + 160 + rand() * 260}" y2="${y}" stroke="${C.cyan}" stroke-opacity="${0.08 + rand() * 0.2}" stroke-width="${1 + rand() * 2}" stroke-linecap="round"/>`;
    }).join('');
    return `${background(9)}
      ${streaks}
      <circle cx="${cx}" cy="${cy}" r="520" fill="url(#sphereGlow)"/>
      ${ticks}
      <g fill="none" stroke-linecap="round">
        <path d="${arc(400, 0.02, 0.4)}" stroke="${C.cyan}" stroke-width="34" stroke-opacity="0.25" filter="url(#blur6)"/>
        <path d="${arc(400, 0.02, 0.4)}" stroke="${C.cyan}" stroke-width="26"/>
        <path d="${arc(400, 0.43, 0.7)}" stroke="${C.blue}" stroke-width="26" stroke-opacity="0.75"/>
        <path d="${arc(400, 0.73, 0.98)}" stroke="${C.muted}" stroke-width="26" stroke-opacity="0.3"/>
        <path d="${arc(330, 0.02, 0.98)}" stroke="${C.blue}" stroke-width="2" stroke-opacity="0.35" stroke-dasharray="3 12"/>
      </g>
      ${sphere({ cx, cy, r: 150, n: 90, seed: 31, glow: false }).svg}
      <line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(needleA) * 380}" y2="${cy - Math.sin(needleA) * 380}" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${cx + Math.cos(needleA) * 380}" cy="${cy - Math.sin(needleA) * 380}" r="30" fill="url(#cyanGlow)"/>
      <circle cx="${cx}" cy="${cy}" r="26" fill="${C.ink}"/><circle cx="${cx}" cy="${cy}" r="11" fill="${C.deep}"/>
      ${pill(1140, 150, 'LCP', { size: 34, active: true })}
      ${pill(1230, 260, 'INP', { size: 34 })}
      ${pill(1150, 370, 'CLS', { size: 34 })}`;
  },

  /** WordPress vs custom: a fork; left a leaning tower of plugin blocks, right a lean block crowned by the sphere. */
  'wordpress-vs-custom-website': () => {
    const fork = { x: 800, y: 800 };
    const left = { x: 430, y: 560 };
    const right = { x: 1170, y: 560 };
    const road = (to) =>
      `<path d="M${fork.x},${fork.y + 60} C ${fork.x},${fork.y - 40} ${to.x},${fork.y - 20} ${to.x},${to.y + 150}" fill="none" stroke="${C.muted}" stroke-opacity="0.18" stroke-width="56" stroke-linecap="round"/>`;
    const rand = rng(71);
    /** A plugin tile: glass block with a puzzle tab on top. */
    const tile = (x, y, w, rot, hot) => `<g transform="rotate(${rot.toFixed(1)} ${x + w / 2} ${y + 34})">
      <rect x="${x}" y="${y}" width="${w}" height="68" rx="12" fill="url(#glass)" stroke="${hot ? C.blue : 'url(#glassStroke)'}" stroke-width="2"/>
      <circle cx="${x + w / 2}" cy="${y - 2}" r="13" fill="#0e2556" stroke="url(#glassStroke)" stroke-width="2"/>
      ${bars(x + 20, y + 22, [w * 0.5, w * 0.32], { gap: 18, h: 8, color: C.ink, opacity: 0.35 })}
    </g>`;
    let tower = '';
    let ty = left.y + 90;
    for (let i = 0; i < 7; i++) {
      const w = 230 - i * 8 + rand() * 30;
      const drift = i * i * 2.2;
      tower += tile(left.x - w / 2 + drift + (rand() - 0.5) * 24, ty, w, i * 1.6 + (rand() - 0.5) * 3, i === 6);
      ty -= 84;
    }
    const block = `<g>
      <rect x="${right.x - 150}" y="${right.y - 20}" width="300" height="190" rx="28" fill="url(#glass)" stroke="${C.cyan}" stroke-opacity="0.8" stroke-width="2.5"/>
      <rect x="${right.x - 112}" y="${right.y + 22}" width="224" height="56" rx="12" fill="${C.blue}" opacity="0.4"/>
      ${bars(right.x - 112, right.y + 104, [200, 150], { gap: 24, h: 10, color: C.ink, opacity: 0.45 })}
    </g>`;
    return `${background(37)}
      <circle cx="${right.x}" cy="${right.y - 120}" r="380" fill="url(#sphereGlow)"/>
      ${road(left)}${road(right)}
      <path d="M${fork.x},${fork.y + 60} C ${fork.x},${fork.y - 40} ${right.x},${fork.y - 20} ${right.x},${right.y + 150}" fill="none" stroke="url(#beam)" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round"/>
      <circle cx="${fork.x}" cy="${fork.y}" r="40" fill="url(#cyanGlow)"/><circle cx="${fork.x}" cy="${fork.y}" r="12" fill="${C.cyan}"/>
      ${tower}
      ${block}
      <ellipse cx="${right.x}" cy="${right.y - 30}" rx="120" ry="34" fill="${C.cyan}" opacity="0.22" filter="url(#blur20)"/>
      ${sphere({ cx: right.x, cy: right.y - 170, r: 130, n: 110, seed: 73, hot: 0.22 }).svg}
      ${particles({ seed: 39, count: 50, x0: 900, x1: 1500, y0: 80, y1: 700, toward: { x: right.x, y: right.y - 170 }, maxR: 2.2 })}
      ${pill(left.x - 330, 170, 'CMS', { size: 34 })}
      ${pill(right.x + 150, 170, '___', { size: 34, active: true }).replace('___', '&lt;/&gt;')}`;
  },

  /** AI automation: messy inputs flow through an AI core and come out as approved, sorted work. */
  'ai-automation-smes': () => {
    const core = { x: 800, y: 470 };
    const rand = rng(41);
    const docs = Array.from({ length: 5 }, (_, i) => {
      const x = 120 + rand() * 80;
      const y = 170 + i * 120 + rand() * 30;
      const rot = (rand() - 0.5) * 26;
      return `<g transform="rotate(${rot.toFixed(1)} ${x + 100} ${y + 40})">
        <rect x="${x}" y="${y}" width="200" height="84" rx="16" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="1.5"/>
        <path d="M${x + 22} ${y + 26} l22 16 l22 -16" fill="none" stroke="${C.muted}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="${x + 22}" y="${y + 24}" width="44" height="34" rx="5" fill="none" stroke="${C.muted}" stroke-width="3"/>
        ${bars(x + 84, y + 28, [90, 64], { gap: 20, h: 9, color: C.ink, opacity: 0.4 })}
      </g>`;
    }).join('');
    const flowsIn = Array.from({ length: 5 }, (_, i) => {
      const y = 210 + i * 120;
      return `<path d="M330,${y} C 520,${y} 600,${core.y} ${core.x - 170},${core.y}" fill="none" stroke="url(#beam)" stroke-width="2.5" stroke-dasharray="3 12" stroke-linecap="round"/>`;
    }).join('');
    const outs = Array.from({ length: 3 }, (_, i) => {
      const y = 270 + i * 140;
      return `<path d="M${core.x + 170},${core.y} C 1060,${core.y} 1040,${y + 42} 1170,${y + 42}" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-opacity="0.7"/>
        <rect x="1170" y="${y}" width="300" height="84" rx="18" fill="url(#glass)" stroke="${C.cyan}" stroke-opacity="${i === 1 ? 1 : 0.5}" stroke-width="2"/>
        <circle cx="1214" cy="${y + 42}" r="22" fill="${C.cyan}" opacity="${i === 1 ? 1 : 0.85}"/>
        <path d="M1203 ${y + 42} l8 8 l15 -17" fill="none" stroke="${C.deep}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        ${bars(1256, y + 30, [170, 120], { gap: 20, h: 10, color: C.ink, opacity: 0.55 })}`;
    }).join('');
    const human = `<g>
      <path d="M${core.x},${core.y - 150} L${core.x},${core.y - 240}" stroke="${C.cyan}" stroke-width="2" stroke-dasharray="4 8"/>
      <circle cx="${core.x}" cy="${core.y - 290}" r="52" fill="#0a1a3a" stroke="${C.cyan}" stroke-width="2.5"/>
      <circle cx="${core.x}" cy="${core.y - 304}" r="15" fill="${C.ink}"/>
      <path d="M${core.x - 26},${core.y - 260} a26,22 0 0 1 52,0" fill="${C.ink}"/>
      <circle cx="${core.x + 40}" cy="${core.y - 326}" r="17" fill="${C.cyan}"/>
      <path d="M${core.x + 32} ${core.y - 326} l6 6 l10 -12" fill="none" stroke="${C.deep}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
    return `${background(13)}
      ${flowsIn}${docs}${outs}
      ${sphere({ cx: core.x, cy: core.y, r: 150, n: 120, seed: 43, hot: 0.25 }).svg}
      <circle cx="${core.x}" cy="${core.y}" r="60" fill="url(#cyanGlow)" opacity="0.6"/>
      ${human}`;
  },

  /** Compounding: a snowball of nodes growing as it climbs an exponential curve. */
  'compounding-marketing': () => {
    const x = (t) => 140 + t * 1260;
    const yC = (t) => 800 - (Math.pow(4.72, t) - 1) / 3.72 * 560;
    const yL = (t) => 800 - t * 0.42 * 560;
    const path = (f) => Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 100).toFixed(1)},${f(i / 100).toFixed(1)}`).join('');
    const balls = [0.1, 0.26, 0.42, 0.57, 0.71]
      .map((t, i) => sphere({ cx: x(t), cy: yC(t) - (12 + i * 14), r: 14 + i * 14, n: 18 + i * 14, seed: 50 + i, hot: 0.2, glow: i > 3 }).svg)
      .join('');
    const big = sphere({ cx: x(1) - 40, cy: yC(1) - 40, r: 150, n: 150, seed: 59, hot: 0.18 });
    return `${background(17)}
      <path d="${path(yC)}L${x(1)},800L${x(0)},800Z" fill="${C.cyan}" opacity="0.06"/>
      <path d="${path(yL)}" fill="none" stroke="${C.muted}" stroke-width="3" stroke-dasharray="10 12" stroke-opacity="0.55"/>
      <path d="${path(yC)}" fill="none" stroke="${C.cyan}" stroke-width="16" stroke-opacity="0.18" filter="url(#blur6)"/>
      <path d="${path(yC)}" fill="none" stroke="url(#lineGrad)" stroke-width="5" stroke-linecap="round"/>
      <line x1="140" y1="800" x2="1460" y2="800" stroke="${C.muted}" stroke-opacity="0.3" stroke-width="2"/>
      ${particles({ seed: 19, count: 60, x0: 140, x1: 1300, y0: 520, y1: 820, toward: { x: 1380, y: 220 }, maxR: 2.4 })}
      ${balls}${big.svg}`;
  },

  /** Website cost: the layers a site is built from, stacked into a block with the sphere on top. */
  'website-cost-switzerland': () => {
    const iso = (cx, cy, w, d, h, top, side, front, stroke) => {
      const a = [cx, cy - d * 0.5];
      const b = [cx + w, cy];
      const c = [cx, cy + d * 0.5];
      const e = [cx - w, cy];
      const up = (p) => [p[0], p[1] - h];
      const poly = (ps, fill, op = 1) => `<polygon points="${ps.map((p) => p.join(',')).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-opacity="0.55" stroke-width="2"/>`;
      return poly([e, c, up(c), up(e)], side, 0.9) + poly([c, b, up(b), up(c)], front, 0.9) + poly([up(a), up(b), up(c), up(e)], top, 0.95);
    };
    const layers = [
      { h: 70, top: '#123067', side: '#0b1d44', front: '#0e2556', stroke: C.blue },
      { h: 70, top: '#163a7c', side: '#0d2250', front: '#112b62', stroke: C.blue },
      { h: 70, top: '#1b4a9b', side: '#10295e', front: '#153677', stroke: C.cyan },
      { h: 70, top: '#1f6fd8', side: '#12357a', front: '#1a4fa8', stroke: C.cyan },
    ];
    let y = 700;
    let stack = '';
    layers.forEach((l, i) => {
      stack += iso(800, y, 380 - i * 30, 420 - i * 34, l.h, l.top, l.side, l.front, l.stroke);
      y -= l.h + 22;
    });
    const browser = (bx, by, w, h, op) => `<g opacity="${op}">
      <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="18" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="2"/>
      <circle cx="${bx + 26}" cy="${by + 24}" r="6" fill="${C.cyan}"/><circle cx="${bx + 46}" cy="${by + 24}" r="6" fill="${C.blue}"/><circle cx="${bx + 66}" cy="${by + 24}" r="6" fill="${C.muted}" opacity="0.6"/>
      <rect x="${bx + 24}" y="${by + 56}" width="${w - 48}" height="${h * 0.32}" rx="10" fill="${C.blue}" opacity="0.35"/>
      ${bars(bx + 24, by + 70 + h * 0.32, [w * 0.6, w * 0.75, w * 0.45], { gap: 22, h: 9, color: C.ink, opacity: 0.4 })}
    </g>`;
    return `${background(23)}
      <circle cx="800" cy="520" r="480" fill="url(#sphereGlow)"/>
      ${browser(110, 200, 330, 250, 0.85)}${browser(1170, 380, 330, 250, 0.85)}
      ${stack}
      <ellipse cx="800" cy="${y + 22}" rx="120" ry="44" fill="${C.cyan}" opacity="0.25" filter="url(#blur20)"/>
      <circle cx="800" cy="${y - 100}" r="104" fill="${C.deep}" opacity="0.55"/>
      ${sphere({ cx: 800, cy: y - 100, r: 110, n: 90, seed: 61, hot: 0.2 }).svg}
      ${pill(1180, 170, 'CHF', { size: 38, active: true })}
      ${particles({ seed: 29, count: 40, x0: 400, x1: 1200, y0: 60, y1: 300, toward: { x: 800, y: y - 100 }, maxR: 2 })}`;
  },

  /** Alternatives compared: a comparison matrix of seven options rated on four criteria, one row in focus. */
  'alternatives-compared': () => {
    const s = sphere({ cx: 420, cy: 480, r: 250, n: 150, seed: 71, rotY: 1.2 });
    const px = 780;
    const py = 170;
    const pw = 700;
    const rowH = 76;
    const focus = 4;
    const rand = rng(73);
    const rows = Array.from({ length: 7 }, (_, i) => {
      const y = py + 120 + i * rowH;
      const on = i === focus;
      const dots = Array.from({ length: 4 }, (_, j) => {
        const level = on ? [3, 3, 2, 3][j] : 1 + Math.floor(rand() * 3);
        const cx = px + 360 + j * 86;
        const fill = level === 3 ? C.cyan : level === 2 ? C.blue : 'none';
        return `<circle cx="${cx}" cy="${y + 26}" r="15" fill="${fill}" fill-opacity="${on ? 1 : 0.75}" stroke="${level === 1 ? C.muted : fill}" stroke-opacity="${level === 1 ? 0.6 : 1}" stroke-width="3"/>`;
      }).join('');
      return `${on ? `<rect x="${px + 22}" y="${y - 8}" width="${pw - 44}" height="${rowH - 8}" rx="20" fill="${C.cyan}" fill-opacity="0.1" stroke="${C.cyan}" stroke-width="2.5"/>` : ''}
        ${bars(px + 50, y + 14, [120 + Math.round(rand() * 120)], { h: 12, color: C.ink, opacity: on ? 0.85 : 0.4 })}
        ${bars(px + 50, y + 34, [90 + Math.round(rand() * 80)], { h: 8, color: C.muted, opacity: on ? 0.6 : 0.3 })}
        ${dots}`;
    }).join('');
    const fy = py + 120 + focus * rowH + 26;
    const target = s.pts.filter((p) => p.z > 0.5 && p.x > 520).sort((a, b) => b.x - a.x)[0];
    return `${background(37)}
      ${s.svg}
      <path d="M${target.x},${target.y} C ${target.x + 160},${target.y} ${px - 100},${fy} ${px + 22},${fy}" fill="none" stroke="${C.cyan}" stroke-width="12" stroke-opacity="0.18" filter="url(#blur6)"/>
      <path d="M${target.x},${target.y} C ${target.x + 160},${target.y} ${px - 100},${fy} ${px + 22},${fy}" fill="none" stroke="url(#beam)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${target.x}" cy="${target.y}" r="30" fill="url(#cyanGlow)"/>
      <circle cx="${target.x}" cy="${target.y}" r="9" fill="${C.cyan}"/>
      <rect x="${px}" y="${py}" width="${pw}" height="${120 + 7 * rowH + 24}" rx="36" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="2"/>
      ${Array.from({ length: 4 }, (_, j) => `<rect x="${px + 336 + j * 86}" y="${py + 56}" width="48" height="12" rx="6" fill="${C.muted}" opacity="0.5"/>`).join('')}
      ${bars(px + 50, py + 56, [150], { h: 12, color: C.muted, opacity: 0.5 })}
      <line x1="${px + 36}" y1="${py + 96}" x2="${px + pw - 36}" y2="${py + 96}" stroke="${C.cyan}" stroke-opacity="0.45" stroke-width="2"/>
      ${rows}
      ${pill(px + pw - 150, py - 40, 'VS', { size: 36, active: true })}
      ${particles({ seed: 39, count: 50, x0: 80, x1: 760, y0: 120, y1: 840, toward: { x: 420, y: 480 }, maxR: 2.2 })}`;
  },
  /** AI governance hot take: the brand sphere takes the central seat of an empty parliament, a balance hangs above. */
  'should-ai-govern': () => {
    const c = { x: 800, y: 560 };
    const rand = rng(53);
    const rows = [190, 270, 350, 430];
    const seats = rows
      .map((r, ri) => {
        const n = 9 + ri * 4;
        return Array.from({ length: n }, (_, i) => {
          const a = Math.PI + (Math.PI * (i + 0.5)) / n;
          const x = c.x + Math.cos(a) * r * 1.55;
          const y = c.y + Math.sin(a) * r;
          const lit = rand() < 0.18;
          return `<rect x="${(x - 16).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="32" height="22" rx="7" fill="${lit ? C.cyan : '#0e2350'}" fill-opacity="${lit ? 0.8 : 1}" stroke="url(#glassStroke)" stroke-width="1.5"/>`;
        }).join('');
      })
      .join('');
    const arcs = rows
      .map((r) => `<path d="M${c.x - r * 1.55},${c.y} A ${r * 1.55} ${r} 0 0 1 ${c.x + r * 1.55},${c.y}" fill="none" stroke="#8fa3c4" stroke-opacity="0.12" stroke-width="2"/>`)
      .join('');
    const by = 120;
    const scale = `<g>
      <line x1="${c.x}" y1="${by - 30}" x2="${c.x}" y2="${by + 10}" stroke="${C.cyan}" stroke-width="3"/>
      <line x1="${c.x - 190}" y1="${by + 10}" x2="${c.x + 190}" y2="${by + 10}" stroke="${C.cyan}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${c.x}" cy="${by + 10}" r="9" fill="${C.cyan}"/>
      ${[-1, 1]
        .map(
          (s) => `<line x1="${c.x + s * 190}" y1="${by + 10}" x2="${c.x + s * 150}" y2="${by + 80}" stroke="${C.muted}" stroke-width="2"/>
      <line x1="${c.x + s * 190}" y1="${by + 10}" x2="${c.x + s * 230}" y2="${by + 80}" stroke="${C.muted}" stroke-width="2"/>
      <path d="M${c.x + s * 190 - 52},${by + 80} a52,22 0 0 0 104,0 z" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="2"/>`,
        )
        .join('')}
      <circle cx="${c.x - 190}" cy="${by + 70}" r="12" fill="${C.ink}" opacity="0.8"/>
      <path d="M${c.x + 178},${by + 76} l12 -22 l12 22 z" fill="${C.cyan}" opacity="0.9"/>
    </g>`;
    return `${background(51)}
      ${arcs}${seats}
      <ellipse cx="${c.x}" cy="${c.y + 150}" rx="380" ry="46" fill="${C.blue}" opacity="0.12" filter="url(#blur20)"/>
      <rect x="${c.x - 170}" y="${c.y + 70}" width="340" height="70" rx="20" fill="url(#glass)" stroke="url(#glassStroke)" stroke-width="2"/>
      ${bars(c.x - 120, c.y + 98, [240], { h: 12, color: C.ink, opacity: 0.45 })}
      <circle cx="${c.x}" cy="${c.y - 60}" r="200" fill="url(#sphereGlow)"/>
      ${sphere({ cx: c.x, cy: c.y - 60, r: 120, n: 120, seed: 57, hot: 0.3 }).svg}
      <circle cx="${c.x}" cy="${c.y - 60}" r="46" fill="url(#cyanGlow)" opacity="0.55"/>
      ${scale}
      ${particles({ seed: 59, count: 60, x0: 200, x1: 1400, y0: 60, y1: 800, toward: { x: c.x, y: c.y - 60 }, maxR: 2.2 })}`;
  },
};

const only = process.argv.slice(2);
const keys = only.length ? only : Object.keys(covers);
const font = (await readFile('node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2')).toString('base64');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const key of keys) {
  if (!covers[key]) throw new Error(`Unknown cover ${key}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${covers[key]()}</svg>`;
  await page.setContent(
    `<style>@font-face{font-family:Sora;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}html,body{margin:0;background:${C.deep}}</style>${svg}`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/${key}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`✓ ${OUT}/${key}.jpg`);
}
await browser.close();
