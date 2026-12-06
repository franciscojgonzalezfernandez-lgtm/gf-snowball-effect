import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';

const navKeys = ['services', 'work', 'about', 'blog', 'contact'] as const;

test.describe('desktop navigation', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout only');

  test('header nav is visible and the menu button is hidden', async ({ page }) => {
    const t = ui.en;
    await page.goto(pathFor('home', 'en'));
    const nav = page.getByRole('navigation', { name: t.landmarks.main });
    for (const k of navKeys) await expect(nav.getByRole('link', { name: t.nav[k] })).toBeVisible();
    await expect(page.getByRole('button', { name: t.menu.open })).toBeHidden();
  });

  // Tablet widths where the inline nav first appears: the longest labels (es/de) must still fit.
  test('header nav fits at tablet widths in every language', async ({ page }) => {
    for (const width of [768, 820, 1023]) {
      await page.setViewportSize({ width, height: 900 });
      for (const locale of locales) {
        for (const key of ['home', 'blog'] as const) {
          await page.goto(pathFor(key, locale));
          const where = `${locale} ${key} @${width}px`;
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(overflow, `${where}: page scrolls sideways`).toBeLessThanOrEqual(0);
          const switcher = (await page.getByRole('list', { name: ui[locale].languageSwitcher }).boundingBox())!;
          expect(switcher.x + switcher.width, `${where}: language switcher off-screen`).toBeLessThanOrEqual(width);
        }
      }
    }
  });
});

test.describe('mobile menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone layout only');

  for (const locale of locales) {
    test(`${locale}: opens, lists every page and closes with Escape`, async ({ page }) => {
      const t = ui[locale];
      await page.goto(pathFor('services', locale));
      const toggle = page.getByRole('button', { name: t.menu.open });
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');

      await toggle.click();
      const menu = page.getByRole('dialog', { name: t.menu.title });
      await expect(menu).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      for (const k of navKeys) {
        await expect(menu.getByRole('link', { name: t.nav[k] })).toHaveAttribute('href', pathFor(k, locale));
      }
      await expect(menu.getByRole('link', { name: t.nav.services })).toHaveAttribute('aria-current', 'page');
      await expect(menu.getByRole('link', { name: t.cta.start })).toHaveAttribute('href', pathFor('start', locale));
      // The page behind the modal does not scroll.
      await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
    });
  }

  test('close button closes the menu and links navigate', async ({ page }) => {
    const t = ui.en;
    await page.goto(pathFor('home', 'en'));
    const toggle = page.getByRole('button', { name: t.menu.open });
    const menu = page.getByRole('dialog', { name: t.menu.title });

    await toggle.click();
    await menu.getByRole('button', { name: t.menu.close }).click();
    await expect(menu).toBeHidden();

    await toggle.click();
    await menu.getByRole('link', { name: t.nav.about }).click();
    await expect(page).toHaveURL(new RegExp(`${pathFor('about', 'en')}$`));
    await expect(page.getByRole('dialog', { name: t.menu.title })).toBeHidden();
  });

  test('language links inside the menu keep the equivalent page', async ({ page }) => {
    await page.goto(pathFor('services', 'en'));
    await page.getByRole('button', { name: ui.en.menu.open }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Deutsch' }).click();
    await expect(page).toHaveURL(new RegExp(`${pathFor('services', 'de')}$`));
  });

  // Pixel 7 (412px, the project default), a common iPhone (390px) and a small Android (360px).
  for (const width of [undefined, 390, 360]) {
    test(`header fits on one line without overflow${width ? ` at ${width}px` : ''}`, async ({ page }) => {
      if (width) await page.setViewportSize({ width, height: 640 });
      for (const locale of locales) {
        for (const key of ['home', 'contact', 'faq'] as const) {
          await page.goto(pathFor(key, locale));
          const where = `${locale} ${key} @${page.viewportSize()!.width}px`;
          const logo = page.locator('header a:has([data-logo-icon])');
          const box = (await logo.boundingBox())!;
          // One line of the display font is well under 40px tall.
          expect(box.height, `${where}: logo wraps`).toBeLessThan(40);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(overflow, `${where}: page scrolls sideways`).toBeLessThanOrEqual(0);
          // The menu button must be fully on screen, not just "not causing scroll".
          const toggle = (await page.locator('header .menu-toggle').boundingBox())!;
          expect(toggle.x + toggle.width, `${where}: menu button off-screen`).toBeLessThanOrEqual(page.viewportSize()!.width);
        }
      }
    });
  }

  test('open menu has no WCAG A/AA violations', async ({ page }) => {
    await page.goto(pathFor('home', 'de'));
    await page.getByRole('button', { name: ui.de.menu.open }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    // Let the entrance transition finish so contrast is measured at rest.
    await page.waitForTimeout(800);
    await settleReveals(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
});
