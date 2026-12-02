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

const W = 1600;
const H = 900;
const OUT = 'src/assets/insights';
const C = { deep: '#050f24', navy: '#0a1a3a', blue: '#2f7bff', cyan: '#22d3ee', ink: '#f4f8ff', muted: '#8fa3c4' };

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Fibonacci sphere, rotated and projected; near neighbours linked; depth drives size and opacity. */
function sphere({ cx, cy, r, n = 140, seed = 1, rotY = 0.6, rotX = -0.35, hot = 0.12, lineOpacity = 0.35, glow = true }) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    let x = Math.cos(th) * rad;
    let z = Math.sin(th) * rad;
    let yy = y;
    // rotate Y then X
    [x, z] = [x * Math.cos(rotY) - z * Math.sin(rotY), x * Math.sin(rotY) + z * Math.cos(rotY)];
    [yy, z] = [yy * Math.cos(rotX) - z * Math.sin(rotX), yy * Math.sin(rotX) + z * Math.cos(rotX)];
    pts.push({ x: cx + x * r, y: cy + yy * r, z, hot: rand() < hot });
  }
  let lines = '';
  pts.forEach((a, i) => {
    pts
      .map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.z - b.z) * r * 0.5 }))
      .filter((o) => o.j > i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ b }) => {
        const depth = ((a.z + b.z) / 2 + 1) / 2;
        lines += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="url(#lineGrad)" stroke-opacity="${(0.08 + depth * lineOpacity).toFixed(2)}" stroke-width="${(0.6 + depth * 1.2).toFixed(2)}"/>`;
      });
  });
  const dots = pts
    .sort((a, b) => a.z - b.z)
    .map((p) => {
      const depth = (p.z + 1) / 2;
      const rr = (1.4 + depth * 4.2) * (r / 300);
      const col = p.hot ? C.cyan : depth > 0.55 ? '#cfe0ff' : '#6f8fd8';
      const halo = p.hot && depth > 0.4 ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rr * 4).toFixed(1)}" fill="${C.cyan}" opacity="0.16"/>` : '';
      return `${halo}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${col}" opacity="${(0.35 + depth * 0.65).toFixed(2)}"/>`;
    })
    .join('');
  const g = glow ? `<circle cx="${cx}" cy="${cy}" r="${r * 1.35}" fill="url(#sphereGlow)"/>` : '';
  return { svg: `${g}<g>${lines}</g><g>${dots}</g>`, pts };
}

/** Particles drifting toward a point, like the logo's snowball picking up nodes. */
function particles({ seed, count, x0, x1, y0, y1, toward, maxR = 3 }) {
  const rand = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = 0.6 + rand() * maxR;
    const o = 0.15 + rand() * 0.6;
    if (toward && rand() > 0.6) {
      const len = 18 + rand() * 60;
      const a = Math.atan2(toward.y - y, toward.x - x);
      out += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - Math.cos(a) * len).toFixed(1)}" y2="${(y - Math.sin(a) * len).toFixed(1)}" stroke="${C.cyan}" stroke-opacity="${(o * 0.5).toFixed(2)}" stroke-width="${(r * 0.6).toFixed(2)}" stroke-linecap="round"/>`;
    }
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${rand() > 0.7 ? C.cyan : '#9db8ff'}" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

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
