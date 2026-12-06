import { expect, test } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';

for (const locale of locales) {
  test(`${locale}: hero shows headline and working CTAs`, async ({ page }) => {
    const t = ui[locale];
    await page.goto(pathFor('home', locale));
    const h1 = page.locator('h1');
    await expect(h1).toContainText(t.hero.lineA);
    await expect(h1).toContainText(t.hero.lineB);
    const hero = page.locator('section[aria-labelledby="hero-title"]');
    await expect(hero.getByRole('link', { name: t.cta.start })).toHaveAttribute('href', pathFor('start', locale));
    await expect(hero.getByRole('link', { name: t.cta.work })).toHaveAttribute('href', pathFor('work', locale));
    await expect(page.locator('[data-story-step]')).toHaveCount(t.story.steps.length);
  });
}

test('3D snowball boots without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // Vercel Web Analytics is only served on Vercel, not by the local static server.
  await page.route('**/_vercel/insights/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));

  await page.goto('/en/');
  const canvas = page.locator('[data-snowball-canvas]');
  await expect(canvas).toHaveAttribute('data-ready', '', { timeout: 15_000 });
  expect(await canvas.evaluate((c: HTMLCanvasElement) => c.width > 0 && c.height > 0)).toBe(true);
  // Decorative layers (canvas + sphere cards) must be hidden from assistive tech.
  await expect(page.locator('[data-snowball] > [aria-hidden="true"]')).toHaveCount(2);
  await expect(page.locator('[aria-hidden="true"] [data-story-visuals]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('scroll story highlights the step in view', async ({ page }) => {
  await page.goto('/en/');
  const steps = page.locator('[data-story-step]');
  for (const i of [0, 2, 4]) {
    // Instant scroll: smooth scrolling under CI load can outlast the assertion timeout.
    await steps.nth(i).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(steps.nth(i)).toHaveAttribute('data-active', '', { timeout: 10_000 });
  }
  await expect(steps.nth(0)).not.toHaveAttribute('data-active', '');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('story is fully visible without motion effects', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('[data-snowball]')).not.toHaveAttribute('data-motion', 'on');
    const steps = page.locator('[data-story-step]');
    for (let i = 0; i < (await steps.count()); i++) {
      await expect(steps.nth(i)).toHaveCSS('opacity', '1');
    }
  });
});

for (const locale of locales) {
  for (const key of ['home', 'services', 'start'] as const) {
    test(`${pathFor(key, locale)} has no horizontal overflow`, async ({ page }) => {
      await page.goto(pathFor(key, locale));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
