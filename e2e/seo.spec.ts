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
