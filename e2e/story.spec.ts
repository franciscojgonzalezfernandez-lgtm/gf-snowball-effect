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

/**
 * Scrolls through the whole hero + story in small steps and checks every frame, not just
 * the moment a step is centred: no visible sphere card may sit over a heading, paragraph
 * or link. (Checking only centred steps missed cards covering text mid-transition.)
 */
async function expectNoCardOverText(page: Page) {
  // Dozens of scroll positions with software WebGL: allow 3× the default timeout.
  test.slow();
  await waitForScrub(page);
  const end = await page.locator('[data-story]').evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
  const step = Math.round(page.viewportSize()!.height / 8);
  for (let y = 0; y < end; y += step) {
    await page.evaluate(async (top) => {
      window.scrollTo({ top, behavior: 'instant' });
      // Two frames: ScrollTrigger scrubs the cards on the next one.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, y);
    const hits = await page.evaluate(() => {
      const stack = document.querySelector<HTMLElement>('[data-story-visuals]')!;
      const stackOpacity = Number(getComputedStyle(stack).opacity);
      const texts = [...document.querySelectorAll<HTMLElement>('[data-snowball] section :is(h1, h2, h3, p:not(.sr-only), a)')];
      const found: string[] = [];
      for (const card of document.querySelectorAll<HTMLElement>('[data-story-visual]')) {
        const opacity = Number(getComputedStyle(card).opacity) * stackOpacity;
        if (opacity < 0.05) continue;
        const a = card.getBoundingClientRect();
        for (const t of texts) {
          const b = t.getBoundingClientRect();
          // Only what is on screen can be covered: a scaled card may poke past the viewport
          // edge over text that has already scrolled out of view.
          const top = Math.max(a.top, b.top, 0);
          const bottom = Math.min(a.bottom, b.bottom, window.innerHeight);
          if (a.left < b.right && b.left < a.right && top < bottom) {
            found.push(`${card.dataset.storyVisual} (opacity ${opacity.toFixed(2)}) over <${t.tagName.toLowerCase()}> "${t.textContent!.trim().slice(0, 30)}"`);
          }
        }
      }
      return found;
    });
    expect(hits, `at scrollY ${y}`).toEqual([]);
  }
}

test('no card covers any text at any point of the scroll', async ({ page }) => {
  await page.goto('/de/'); // German: longest words and texts
  await expectNoCardOverText(page);
});

test.describe('tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 } });
  test('no card covers any text at any point of the scroll', async ({ page }) => {
    await page.goto('/es/');
    await expectNoCardOverText(page);
  });
});

test.describe('small phone', () => {
  test.use({ viewport: { width: 360, height: 640 } });
  test('no card covers any text at any point of the scroll', async ({ page }) => {
    await page.goto('/en/');
    await expectNoCardOverText(page);
  });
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
