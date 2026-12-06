import type { Page } from '@playwright/test';

/**
 * Scroll reveals fade content in as it enters the viewport. axe measures contrast on
 * whatever opacity it finds, so show every revealed block and let the fade finish first.
 */
export async function settleReveals(page: Page) {
  await page.evaluate(() => document.querySelectorAll('[data-rise]').forEach((el) => el.setAttribute('data-shown', '')));
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-rise]')].every((el) => getComputedStyle(el).opacity === '1'),
  );
}
