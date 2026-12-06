import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { contact } from '../src/i18n/contact';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';
import { site } from '../src/site';

const SITE = 'https://gf-snowball-effect.ch';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const tel = site.legal.phone.replace(/\s/g, '');

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

test.describe('contact copy', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  test('no em/en dashes in any locale', () => {
    for (const locale of locales) expect(JSON.stringify(contact[locale]), locale).not.toMatch(/[–—]/);
  });
});

for (const locale of locales) {
  test(`${locale}: contact page shows email and phone as links`, async ({ page }) => {
    const c = contact[locale];
    const res = await page.goto(pathFor('contact', locale));
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(ui[locale].pages.contact.heading);
    await expect(page.locator('[data-contact-lead]')).toHaveText(c.lead);

    const email = page.locator('[data-channel="email"]');
    await expect(email).toContainText(c.email.label);
    await expect(email.locator('[data-channel-link]')).toHaveAttribute('href', `mailto:${site.email}`);
    await expect(email.locator('[data-channel-link]')).toHaveText(site.email);

    const phone = page.locator('[data-channel="phone"]');
    await expect(phone).toContainText(c.phone.label);
    await expect(phone.locator('[data-channel-link]')).toHaveAttribute('href', `tel:${tel}`);
    await expect(phone.locator('[data-channel-link]')).toHaveText(site.legal.phone);

    await expect(page.locator('[data-facts] dd')).toHaveText([
      c.facts.languagesValue,
      c.facts.basedValue,
      c.facts.servingValue,
    ]);
    const cta = page.locator('[data-service-cta]');
    await expect(cta).toHaveText(c.cta.button);
    await expect(cta).toHaveAttribute('href', pathFor('start', locale));
  });
}

test('the whole channel card is clickable', async ({ page }) => {
  await page.goto(pathFor('contact', 'en'));
  const card = page.locator('[data-channel="phone"]');
  const link = card.locator('[data-channel-link]');
  // The stretched link covers the hint text, so a click there hits the tel: link.
  const hint = (await card.locator('p').last().boundingBox())!;
  const hit = await page.evaluate(
    ([x, y]) => (document.elementFromPoint(x!, y!)?.closest('a') as HTMLAnchorElement | null)?.href ?? null,
    [hint.x + hint.width / 2, hint.y + hint.height / 2],
  );
  expect(hit).toBe(await link.evaluate((a: HTMLAnchorElement) => a.href));
});

test.describe('contact metadata', () => {
  test.skip(({ isMobile }) => isMobile, 'viewport-independent');

  for (const locale of locales) {
    test(`${locale}: ContactPage JSON-LD carries the contact point and breadcrumbs`, async ({ page }) => {
      const path = pathFor('contact', locale);
      await page.goto(path);
      await expect(page).toHaveTitle(`${ui[locale].pages.contact.title} · GF Snowball Effect`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        ui[locale].pages.contact.description,
      );
      const graphs = await jsonLd(page);
      const cp = graphs.find((g) => g['@type'] === 'ContactPage')!;
      expect(cp.url).toBe(SITE + path);
      expect(cp.mainEntity['@id']).toBe(`${SITE}/#organization`);
      expect(cp.mainEntity.contactPoint).toMatchObject({ email: site.email, telephone: tel });
      const crumbs = graphs.find((g) => g['@type'] === 'BreadcrumbList')!;
      expect(crumbs.itemListElement.map((i: { item: string }) => i.item)).toEqual([
        SITE + pathFor('home', locale),
        SITE + path,
      ]);
    });
  }

  test('header nav reaches the contact page', async ({ page }) => {
    await page.goto(pathFor('home', 'de'));
    await page.locator('header').getByRole('link', { name: ui.de.nav.contact, exact: true }).first().click();
    await expect(page).toHaveURL(new RegExp(`${pathFor('contact', 'de')}$`));
  });
});

for (const locale of locales) {
  test(`${pathFor('contact', locale)} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(pathFor('contact', locale));
    await settleReveals(page);
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}
