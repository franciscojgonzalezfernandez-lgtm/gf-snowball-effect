import { expect, test } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';

/** Hero AI-answer simulation and the before/after impact cards on the home page. */

for (const locale of locales) {
  test(`${locale}: hero simulation is labelled, plays through without layout shift`, async ({ page }) => {
    const s = ui[locale].sim;
    // Count layout shifts of nodes inside the simulation card. A shift of the card itself
    // (e.g. the headline reflowing when web fonts load) is reported on the card, not here.
    await page.addInitScript(() => {
      const w = window as unknown as { __simShifts: number };
      w.__simShifts = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { sources?: { node?: Node }[] }[]) {
          if (e.sources?.some((src) => src.node instanceof Element && !src.node.matches('.sim-card') && src.node.closest('.sim-card'))) w.__simShifts++;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(pathFor('home', locale));
    const sim = page.locator('[data-sim]');
    const card = sim.locator('.sim-card');
    await expect(card).toHaveAttribute('role', 'img');
    await expect(card).toHaveAttribute('aria-label', new RegExp(s.caption));
    await expect(sim).toContainText(s.caption);
    // Phones stack the simulation under the headline: it plays once scrolled into view.
    await sim.scrollIntoViewIfNeeded();

    // The question types out, then every answer line ends up shown with the mark.
    await expect(sim.locator('[data-sim-q]')).toHaveText(s.query, { timeout: 8_000 });
    await expect(sim.locator('[data-sim-line]:not([data-on])')).toHaveCount(0, { timeout: 8_000 });
    await expect(sim.locator('.sim-mark')).toHaveText(s.mark);

    // Lines are hidden with opacity only, so typing and revealing never shift layout.
    const shifts = await page.evaluate(() => (window as unknown as { __simShifts: number }).__simShifts);
    expect(shifts).toBe(0);
  });

  test(`${locale}: impact cards render copy and the illustrative note`, async ({ page }) => {
    const t = ui[locale].impact;
    await page.goto(pathFor('home', locale));
    const section = page.locator('[data-impact]');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(t.heading);
    await expect(section.locator('[data-impact-card]')).toHaveCount(3);
    await expect(section.getByRole('button', { name: t.toggle })).toHaveCount(3);
    await expect(section).toContainText(t.note);
  });
}

test('impact card: toggle pins the "after" state and resets', async ({ page, isMobile }) => {
  await page.goto('/en/');
  const card = page.locator('[data-impact-card]').first();
  await card.scrollIntoViewIfNeeded();
  const toggle = card.getByRole('button', { name: ui.en.impact.toggle });

  // On touch devices the card plays (and pins) itself as it scrolls into view.
  if (isMobile) {
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
  }
  await expect(card).not.toHaveAttribute('data-on', '');
  await expect(card.locator('.impact-big')).toHaveText('1,200');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(card).toHaveAttribute('data-on', '');
  await expect(card.locator('.impact-big')).toHaveText('9,800');
  await expect(card.locator('.impact-state')).toHaveText(ui.en.impact.state.after);

  await toggle.click();
  await expect(card.locator('.impact-big')).toHaveText('1,200');
});

test('impact card: ranking card lifts us to #1', async ({ page, isMobile }) => {
  await page.goto('/en/');
  const card = page.locator('[data-impact-card]').nth(1);
  await card.scrollIntoViewIfNeeded();
  const toggle = card.getByRole('button');
  if (!isMobile) await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.impact-big')).toHaveText('#1');
  const me = card.locator('.impact-result.is-me');
  const first = card.locator('.impact-result').first();
  // Competitor A comes first in the markup; after the flip we sit above it.
  await expect.poll(async () => (await me.boundingBox())!.y - (await first.boundingBox())!.y).toBeLessThan(0);
});

test.describe('pointer devices', () => {
  test.skip(({ isMobile }) => isMobile, 'hover only exists with a fine pointer');

  test('hover previews the "after" state and leaving resets it', async ({ page }) => {
    await page.goto('/en/');
    const card = page.locator('[data-impact-card]').last();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect(card).toHaveAttribute('data-on', '');
    await expect(card.locator('.impact-big')).toHaveText('14');
    await page.mouse.move(0, 0);
    await expect(card).not.toHaveAttribute('data-on', '');
    await expect(card.locator('.impact-big')).toHaveText('2');
  });
});

test.describe('touch devices', () => {
  test.skip(({ isMobile }) => !isMobile, 'in-view autoplay is for touch screens');

  test('cards play once as they scroll into view', async ({ page }) => {
    await page.goto('/en/');
    for (const card of await page.locator('[data-impact-card]').all()) {
      await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(card).toHaveAttribute('data-on', '');
    }
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('hero simulation shows the finished answer at once', async ({ page }) => {
    await page.goto('/en/');
    const sim = page.locator('[data-sim]');
    await expect(sim).not.toHaveAttribute('data-play', '');
    await expect(sim.locator('[data-sim-q]')).toHaveText(ui.en.sim.query);
    for (const line of await sim.locator('[data-sim-line]').all()) {
      await expect(line).toHaveCSS('opacity', '1');
    }
  });
});
