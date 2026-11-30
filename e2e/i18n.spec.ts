import { expect, test } from '@playwright/test';
import { localeMeta, locales, negotiateLocale } from '../src/i18n/config';
import { alternatesFor, pathFor, routeKeys } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';

const SITE = 'https://gf-snowball-effect.ch';

test.describe('language negotiation (root redirect)', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  const cases: [string | null, string][] = [
    [null, 'en'],
    ['', 'en'],
    ['de-CH,de;q=0.9,en;q=0.8', 'de'],
    ['es-ES,es;q=0.9', 'es'],
    ['fr-CH,fr;q=0.9,de;q=0.7,en;q=0.5', 'de'],
    ['en;q=0.4,es;q=0.8', 'es'],
    ['it-IT,ja;q=0.5', 'en'],
  ];
  for (const [header, expected] of cases) {
    test(`"${header}" → ${expected}`, () => {
      expect(negotiateLocale(header)).toBe(expected);
    });
  }
});

test.describe('every localized page', () => {
  test.skip(({ isMobile }) => isMobile, 'metadata is viewport-independent');

  for (const locale of locales) {
    for (const key of routeKeys) {
      const path = pathFor(key, locale);

      test(`${path} renders with complete SEO metadata`, async ({ page }) => {
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);

        await expect(page.locator('html')).toHaveAttribute('lang', localeMeta[locale].htmlLang);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('h1')).toBeVisible();
        await expect(page).toHaveTitle(/GF Snowball Effect/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          'content',
          ui[locale].pages[key].description,
        );

        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
        const alternates = alternatesFor(key);
        for (const l of locales) {
          await expect(page.locator(`link[rel="alternate"][hreflang="${localeMeta[l].hreflang}"]`)).toHaveAttribute(
            'href',
            SITE + alternates[l],
          );
        }
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
          'href',
          SITE + alternates.en,
        );

        await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', localeMeta[locale].ogLocale);
        // The organization graph comes first; pages may add more (Service, FAQPage…).
        const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
        expect(jsonLd['@type']).toBe('ProfessionalService');
        expect(jsonLd.url).toBe(SITE);
      });
    }
  }
});

test('language switcher keeps the equivalent page', async ({ page }) => {
  await page.goto('/en/services/');
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/leistungen\/$/);
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es\/servicios\/$/);
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/services\/$/);
});

test('no broken internal links from any home page', async ({ page, request }) => {
  test.setTimeout(60_000);
  const hrefs = new Set<string>();
  for (const locale of locales) {
    // Links are static HTML: no need to wait for the 3D scene to load.
    await page.goto(pathFor('home', locale), { waitUntil: 'domcontentloaded' });
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      hrefs.add(href.split('#')[0]!);
    }
  }
  expect(hrefs.size).toBeGreaterThan(10);
  const statuses = await Promise.all([...hrefs].map(async (href) => [href, (await request.get(href)).status()] as const));
  expect(statuses.filter(([, status]) => status !== 200)).toEqual([]);
});

test('unknown URLs return the localized 404 page', async ({ page }) => {
  const res = await page.goto('/en/this-page-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('404', { exact: true })).toBeVisible();
  for (const l of locales) {
    await expect(page.getByRole('link', { name: localeMeta[l].label })).toHaveAttribute('href', pathFor('home', l));
  }
});
