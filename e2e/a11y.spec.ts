import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';

/** WCAG 2.2 AA (PRD §13) on representative pages in every language. */
for (const locale of locales) {
  for (const key of ['home', 'services', 'imprint'] as const) {
    test(`${pathFor(key, locale)} has no WCAG A/AA violations`, async ({ page }) => {
      // Scroll reveals fade content in; axe would measure contrast mid-fade. Reduced motion shows it all at once.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(pathFor(key, locale));
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`),
      ).toEqual([]);
    });
  }
}
