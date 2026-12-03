import { expect, test } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor, routeKeys } from '../src/i18n/routes';

const SITE = 'https://gf-snowball-effect.ch';

test.skip(({ isMobile }) => isMobile, 'static files, run once');

test('robots.txt allows search and AI crawlers and links the sitemap', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  const body = await res.text();
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
    expect(body).toContain(`User-agent: ${bot}`);
  }
  expect(body).not.toMatch(/Disallow:\s*\/\s*$/m);
  expect(body).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});

test('sitemap lists every localized page and not the redirecting root', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  for (const locale of locales) {
    for (const key of routeKeys) {
      expect(sitemap).toContain(`<loc>${SITE}${pathFor(key, locale)}</loc>`);
    }
  }
  expect(sitemap).not.toContain(`<loc>${SITE}/</loc>`);
});

test('every page in the sitemap has a share image that loads', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.slice(SITE.length));
  expect(paths.length).toBeGreaterThan(30);
  const missing: string[] = [];
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (!image?.startsWith(`${SITE}/`)) {
      missing.push(`${path}: no og:image`);
      continue;
    }
    const res = await request.get(image.slice(SITE.length));
    if (res.status() !== 200 || !/^image\//.test(res.headers()['content-type'] ?? '')) {
      missing.push(`${path}: ${image} → ${res.status()} (run \`npm run og\`)`);
    }
  }
  expect(missing).toEqual([]);
});

test('generated share cards are 1200×630 JPEGs with alt text', async ({ page }) => {
  await page.goto(pathFor('contact', 'de'));
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/og/de-kontakt.jpg`);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Kontakt/);
  const size = await page.evaluate(async () => {
    const img = new Image();
    img.src = '/og/de-kontakt.jpg';
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  });
  expect(size).toEqual([1200, 630]);
});
