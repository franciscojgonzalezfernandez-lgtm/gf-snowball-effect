import { expect, test, type Page } from '@playwright/test';
import { pathFor } from '../src/i18n/routes';

const SITE = 'https://gf-snowball-effect.ch';

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

test.describe('brand kit', () => {
  test.skip(({ isMobile }) => isMobile, 'static files, run once');

  test('vector logos, icons and favicons are served', async ({ request }) => {
    const files: [string, RegExp][] = [
      ['/brand/logo.svg', /svg/],
      ['/brand/logo-on-light.svg', /svg/],
      ['/brand/logo-white.svg', /svg/],
      ['/brand/logo-navy.svg', /svg/],
      ['/brand/icon.svg', /svg/],
      ['/brand/icon-small.svg', /svg/],
      ['/brand/logo-square.png', /png/],
      ['/brand/logo-1300.png', /png/],
      ['/favicon.svg', /svg/],
      ['/favicon.ico', /icon|ico/],
      ['/apple-touch-icon.png', /png/],
    ];
    for (const [path, type] of files) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type'], path).toMatch(type);
    }
  });

  test('web manifest lists icons that load, including a maskable one', async ({ request }) => {
    const manifest = await (await request.get('/site.webmanifest')).json();
    expect(manifest.name).toBe('GF Snowball Effect');
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  });

  test('head links the icons and the Organization carries the logo', async ({ page }) => {
    await page.goto(pathFor('home', 'es'));
    await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest');
    const org = (await jsonLd(page)).find((g) => g['@id']?.endsWith('#organization'))!;
    expect(org.logo).toMatchObject({ url: `${SITE}/brand/logo-square.png`, width: 512, height: 512 });
  });
});

test('header shows the sphere icon next to the wordmark, hidden from screen readers', async ({ page }) => {
  await page.goto(pathFor('home', 'de'));
  const icon = page.locator('header [data-logo-icon]');
  await expect(icon).toBeVisible();
  await expect(icon).toHaveAttribute('alt', '');
  expect(await icon.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  // The link's accessible name is still the brand name.
  await expect(page.locator('header a').first()).toHaveAccessibleName(/GF\s*Snowball Effect/i);
});
