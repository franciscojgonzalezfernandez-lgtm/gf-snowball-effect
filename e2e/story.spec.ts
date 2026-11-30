import { expect, test, type Page } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';

/** The scroll scrub is wired after the page goes idle (lazy-loaded GSAP). */
async function waitForScrub(page: Page) {
  await expect(page.locator('[data-story-visuals]')).toHaveAttribute('data-ready', '', { timeout: 20_000 });
}

/** Scrolls so the given story step is centred in the viewport (no smooth scroll). */
async function centreStep(page: Page, index: number) {
  await page.locator('[data-story-step]').nth(index).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

for (const locale of locales) {
  test(`${locale}: every story step has a sphere card with its pitch`, async ({ page }) => {
    const { steps } = ui[locale].story;
    await page.goto(pathFor('home', locale));
    const cards = page.locator('[data-story-visual]');
    await expect(cards).toHaveCount(steps.length);
    for (const [i, step] of steps.entries()) {
      await expect(cards.nth(i).locator('.sv-pitch')).toHaveText(step.pitch);
      // The card is decorative; the pitch stays available to assistive tech in the list.
      await expect(page.locator('[data-story-step]').nth(i).locator('.sr-only')).toHaveText(step.pitch);
    }
  });
}

test('cards hand over to each other as the story scrolls', async ({ page }) => {
  await page.goto('/en/');
  await waitForScrub(page);
  const cards = page.locator('[data-story-visual]');
  // Before the story starts, no card is visible over the hero.
  await expect(cards.first()).toHaveCSS('opacity', '0');

  // Wait for the stack to be sized from the sphere, then its layout must not change
  // while scrolling (a text reflow shows as a visible jump).
  await expect(page.locator('[data-story-visuals]')).toHaveAttribute('style', /--orb-r/, { timeout: 20_000 });
  // Card layout must not change while scrolling (text reflow = visible jump).
  const layout = () =>
    cards.evaluateAll((els) => els.map((el) => `${(el as HTMLElement).offsetWidth}x${(el as HTMLElement).offsetHeight}`));
  const initial = await layout();

  for (let i = 0; i < (await cards.count()); i++) {
    await centreStep(page, i);
    await expect(cards.nth(i)).toHaveAttribute('data-on', '');
    expect(await layout(), `card sizes changed at step ${i}`).toEqual(initial);
    await expect(cards.nth(i)).toHaveCSS('opacity', '1');
    for (let j = 0; j < (await cards.count()); j++) {
      if (j !== i) await expect(cards.nth(j)).not.toHaveAttribute('data-on', '');
    }
    // The card sits fully inside the viewport.
    const box = await cards.nth(i).boundingBox();
    const viewport = page.viewportSize()!;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
  }
});

test('the card does not cover the text of the step in view', async ({ page }) => {
  await page.goto('/en/');
  await waitForScrub(page);
  for (const i of [0, 2, 4]) {
    await centreStep(page, i);
    const card = page.locator('[data-story-visual]').nth(i);
    await expect(card).toHaveCSS('opacity', '1');
    const a = (await card.boundingBox())!;
    const step = page.locator('[data-story-step]').nth(i);
    for (const text of [step.locator('h3'), step.locator('p').first()]) {
      const b = (await text.boundingBox())!;
      const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
      expect(overlap, `card ${i} overlaps its step text`).toBe(false);
    }
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the card for the step in view is shown without scrubbing', async ({ page }) => {
    await page.goto('/en/');
    const cards = page.locator('[data-story-visual]');
    await centreStep(page, 1);
    await expect(cards.nth(1)).toHaveAttribute('data-current', '');
    await expect(cards.nth(1)).toHaveCSS('opacity', '1');
    await expect(cards.nth(0)).toHaveCSS('opacity', '0');
    // No inline scroll-driven transforms.
    expect(await cards.nth(1).getAttribute('style')).toBeNull();
  });
});
