/**
 * Generates the social share cards (1200×630 JPEG) for every page that has no image of its own.
 * Reads the built site, so the copy (h1, description, section) always matches the page:
 *
 *   npm run build && npm run og      # then rebuild so the images ship
 *
 * Output: public/og/<path>.jpg, matching the fallback og:image in BaseLayout.astro.
 * Seeded art: the same page always produces the same image.
 */
import { spawn } from 'node:child_process';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { C, particles, sphere } from './lib/art.mjs';

const W = 1200;
const H = 630;
const STATIC = '.vercel/output/static';
const OUT = 'public/og';
const SITE = 'https://gf-snowball-effect.ch';
const PORT = 4398;

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

/** Pages whose og:image points at a generated card, as [url path, output file]. */
async function targets() {
  const list = [];
  for (const file of await htmlFiles(STATIC)) {
    const html = await readFile(file, 'utf8');
    const m = html.match(/<meta property="og:image" content="([^"]+)"/);
    if (!m || !m[1].startsWith(`${SITE}/og/`)) continue;
    const path = file.slice(STATIC.length).replace(/index\.html$/, '');
    list.push([path, m[1].slice(SITE.length + 1)]);
  }
  return list.sort();
}

const seedOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;

function art(seed) {
  const s = sphere({ cx: 960, cy: 300, r: 230, n: 150, seed, rotY: 0.4 + (seed % 10) / 12, hot: 0.14 });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bgA" cx="25%" cy="35%" r="80%"><stop offset="0" stop-color="#0f2556"/><stop offset="0.55" stop-color="#071533"/><stop offset="1" stop-color="${C.deep}"/></radialGradient>
    <radialGradient id="sphereGlow"><stop offset="0" stop-color="${C.blue}" stop-opacity="0.4"/><stop offset="0.6" stop-color="${C.blue}" stop-opacity="0.08"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
    <linearGradient id="lineGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${C.muted}" stroke-opacity="0.06"/></pattern>
    <linearGradient id="fade" x1="0" x2="1"><stop offset="0.38" stop-color="${C.deep}" stop-opacity="0.9"/><stop offset="0.62" stop-color="${C.deep}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bgA)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  ${particles({ seed: seed + 3, count: 70, x0: 0, x1: W, y0: 0, y1: H, maxR: 1.5 })}
  ${s.svg}
  ${particles({ seed: seed + 5, count: 26, x0: 620, x1: 1200, y0: 40, y1: 600, toward: { x: 960, y: 300 }, maxR: 2 })}
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
</svg>`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function card({ eyebrow, title, description, path, fonts }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Sora;src:url(data:font/woff2;base64,${fonts.sora}) format('woff2');font-weight:100 900}
  @font-face{font-family:Inter;src:url(data:font/woff2;base64,${fonts.inter}) format('woff2');font-weight:100 900}
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:${C.deep}}
  .bg{position:absolute;inset:0}
  .col{position:absolute;left:72px;top:64px;bottom:60px;width:640px;display:flex;flex-direction:column}
  .brand svg{display:block;height:92px;width:auto;margin:-10px 0 0 -6px}
  .eyebrow{margin-top:auto;font:500 18px Inter;letter-spacing:.3em;text-transform:uppercase;color:${C.cyan}}
  h1{margin:14px 0 0;font:600 ${title.length > 60 ? 46 : title.length > 34 ? 54 : 64}px/1.08 Sora;letter-spacing:-.02em;color:${C.ink};
     display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
  p{margin:20px 0 0;font:400 24px/1.4 Inter;color:${C.muted};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .url{margin-top:28px;font:500 18px Inter;color:${C.muted};letter-spacing:.02em}
  .url span{color:${C.ink}}
</style></head><body>
<div class="bg">${art(seedOf(path))}</div>
<div class="col">
  <div class="brand">${fonts.logo}</div>
  ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : '<div class="eyebrow"></div>'}
  <h1>${esc(title)}</h1>
  <p>${esc(description)}</p>
  <div class="url"><span>gf-snowball-effect.ch</span>${esc(path.replace(/\/$/, ''))}</div>
</div>
</body></html>`;
}

const only = process.argv.slice(2);
const pages = (await targets()).filter(([path]) => !only.length || only.includes(path));
if (!pages.length) throw new Error(`No pages to render. Run \`npm run build\` first.`);

const fonts = {
  sora: (await readFile('node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2')).toString('base64'),
  inter: (await readFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).toString('base64'),
  /** The vector lockup from `npm run brand`. */
  logo: (await readFile('public/brand/logo.svg', 'utf8')).replace(/<title>.*?<\/title>/, ''),
};

const server = spawn('npx', ['http-server', STATIC, '-p', String(PORT), '-a', '127.0.0.1', '-s', '-c-1'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  const site = await browser.newPage();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [path, file] of pages) {
    await site.goto(`http://127.0.0.1:${PORT}${path}`, { waitUntil: 'domcontentloaded' });
    const data = await site.evaluate(() => ({
      title: document.querySelector('main h1')?.innerText.replace(/\s+/g, ' ').trim() ?? document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      eyebrow: document.querySelector('header nav [aria-current]')?.textContent?.trim() ?? '',
    }));
    await page.setContent(card({ ...data, path, fonts }));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `public/${file}`, type: 'jpeg', quality: 82 });
    console.log(`✓ public/${file}  ${data.title}`);
  }
} finally {
  await browser.close();
  server.kill();
}
