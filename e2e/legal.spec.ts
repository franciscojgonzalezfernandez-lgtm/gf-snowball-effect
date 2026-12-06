import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { legal, legalUpdated } from '../src/i18n/legal';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';
import { site } from '../src/site';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

test.describe('legal pages', () => {
  test.skip(({ isMobile }) => isMobile, 'content is viewport-independent');

  test('every locale has the same privacy sections', () => {
    const ids = legal.en.privacy.sections.map((s) => s.id);
    for (const locale of locales) {
      expect(legal[locale].privacy.sections.map((s) => s.id), locale).toEqual(ids);
      expect(legal[locale].imprint.sections.map((s) => s.id), locale).toEqual(legal.en.imprint.sections.map((s) => s.id));
    }
  });

  for (const locale of locales) {
    test(`${locale}: imprint names the legal entity and how to reach it`, async ({ page }) => {
      const res = await page.goto(pathFor('imprint', locale));
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(ui[locale].pages.imprint.heading);
      await expect(page.locator('[data-updated]')).toHaveAttribute('datetime', legalUpdated);
      const entity = page.locator('[data-entity]');
      await expect(entity).toContainText(site.legalName);
      await expect(entity).toContainText(site.legal.owner);
      await expect(entity).toContainText(legal[locale].imprint.form);
      await expect(page.locator('[data-address]')).toContainText(`${site.legal.postalCode} ${site.legal.locality}`);
      await expect(page.locator('[data-email]')).toHaveAttribute('href', `mailto:${site.email}`);
      await expect(page.locator('[data-phone]')).toHaveAttribute('href', `tel:${site.legal.phone.replace(/\s/g, '')}`);
      await expect(page.locator('[data-vat]')).toHaveText(legal[locale].imprint.vat);
    });

    test(`${locale}: privacy policy lists every section with the contact address linked`, async ({ page }) => {
      const res = await page.goto(pathFor('privacy', locale));
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(ui[locale].pages.privacy.heading);
      const sections = page.locator('[data-section]');
      await expect(sections.locator('h2')).toHaveText(legal[locale].privacy.sections.map((s) => s.title));
      // `{email}` placeholders become mailto links, never raw text.
      await expect(page.locator('main')).not.toContainText('{email}');
      await expect(page.locator(`[data-section="rights"] a[href="mailto:${site.email}"]`)).toHaveCount(1);
      await expect(page.locator('[data-section="processors"] li')).toHaveCount(
        legal[locale].privacy.sections.find((s) => s.id === 'processors')!.list!.length,
      );
    });
  }

  test('footer links reach both legal pages', async ({ page }) => {
    await page.goto(pathFor('home', 'de'));
    const footer = page.locator('footer');
    await footer.getByRole('link', { name: ui.de.footer.imprint }).click();
    await expect(page).toHaveURL(new RegExp(`${pathFor('imprint', 'de')}$`));
    await page.locator('footer').getByRole('link', { name: ui.de.footer.privacy }).click();
    await expect(page).toHaveURL(new RegExp(`${pathFor('privacy', 'de')}$`));
  });

  test('Organization JSON-LD carries the registered address and phone', async ({ page }) => {
    await page.goto(pathFor('home', 'en'));
    const org = (await jsonLd(page)).find((g) => g['@id']?.endsWith('#organization'))!;
    expect(org.address).toMatchObject({
      streetAddress: site.legal.streetAddress,
      postalCode: site.legal.postalCode,
      addressLocality: site.legal.locality,
      addressCountry: 'CH',
    });
    expect(org.telephone).toBe(site.legal.phone.replace(/\s/g, ''));
  });
});

for (const locale of locales) {
  for (const key of ['imprint', 'privacy'] as const) {
    test(`${pathFor(key, locale)} has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(pathFor(key, locale));
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
