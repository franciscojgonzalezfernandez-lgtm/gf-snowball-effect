import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { localeMeta, locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import {
  formatChf,
  serviceAlternates,
  serviceIds,
  servicePath,
  servicePrices,
  services,
  servicesShared,
} from '../src/i18n/services';
import { serviceFromParam } from '../src/lib/lead/schema';
import { ui } from '../src/i18n/ui';
import { wizard } from '../src/i18n/wizard';

const SITE = 'https://gf-snowball-effect.ch';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** All JSON-LD graphs on the page, parsed. */
async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((b) => JSON.parse(b));
}

/** Text as rendered, with non-breaking spaces normalized. */
const plain = (s: string) => s.replace(/ /g, ' ');

test.describe('pricing data', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  test('prices are formatted in each locale style', () => {
    expect(plain(formatChf(4900, 'en'))).toBe('CHF 4,900');
    expect(plain(formatChf(4900, 'de'))).toBe('CHF 4’900');
    expect(plain(formatChf(4900, 'es'))).toBe('CHF 4.900');
    expect(plain(formatChf(160, 'de'))).toBe('CHF 160');
  });

  test('every service slug is understood by the wizard', () => {
    for (const locale of locales) {
      for (const id of serviceIds) {
        const slug = servicePath(id, locale).split('/').at(-2);
        expect(serviceFromParam(slug!)).toBe(id);
      }
    }
  });

  test('copy that mentions the price matches the configured starting price', () => {
    for (const locale of locales) {
      for (const id of serviceIds) {
        const price = plain(formatChf(servicePrices[id].amount, locale));
        const c = services[locale][id];
        for (const text of [c.title, c.description, c.answer]) expect(plain(text)).toContain(price);
      }
    }
  });
});

for (const locale of locales) {
  test.describe(`${locale}: services overview`, () => {
    test('lists every service with its price and links to its page', async ({ page }) => {
      const s = servicesShared[locale];
      await page.goto(pathFor('services', locale));
      await expect(page.locator('h1')).toHaveText(ui[locale].pages.services.heading);
      const cards = page.locator('[data-service-grid] > li');
      await expect(cards).toHaveCount(serviceIds.length);

      for (const [i, id] of serviceIds.entries()) {
        const card = cards.nth(i);
        const c = services[locale][id];
        await expect(card.getByRole('heading', { level: 2 })).toHaveText(c.name);
        await expect(card.locator('[data-price]')).toContainText(plain(formatChf(servicePrices[id].amount, locale)), {
          useInnerText: true,
        });
        await expect(card.locator('[data-price]')).toContainText(s.price.units[servicePrices[id].unit]);
        await expect(card.getByRole('link', { name: c.name })).toHaveAttribute('href', servicePath(id, locale));
      }
      // The scope-review disclaimer sits next to the prices.
      await expect(page.getByText(s.price.note)).toBeVisible();
    });

    test('the whole card is clickable', async ({ page }) => {
      await page.goto(pathFor('services', locale));
      const card = page.locator('[data-service-grid] > li').nth(2);
      await card.scrollIntoViewIfNeeded();
      const box = (await card.boundingBox())!;
      // Click the card body (the summary), not the heading link itself.
      await page.mouse.click(box.x + box.width / 2, box.y + box.height - 20);
      await expect(page).toHaveURL(new RegExp(`${servicePath(serviceIds[2], locale)}$`));
    });
  });
}

test.describe('home page services section', () => {
  for (const locale of locales) {
    test(`${locale}: lists every service under an h2 and links to the overview`, async ({ page }) => {
      const s = servicesShared[locale];
      await page.goto(pathFor('home', locale));
      const section = page.locator('[data-home-services]');
      await expect(section.getByRole('heading', { level: 2 })).toHaveText(s.home.heading);
      const cards = section.locator('[data-service-grid] > li');
      await expect(cards).toHaveCount(serviceIds.length);
      for (const [i, id] of serviceIds.entries()) {
        const c = services[locale][id];
        // h3 under the section h2 keeps the home outline valid.
        await expect(cards.nth(i).getByRole('heading', { level: 3 })).toHaveText(c.name);
        await expect(cards.nth(i).getByRole('link', { name: c.name })).toHaveAttribute('href', servicePath(id, locale));
      }
      await expect(section.locator('[data-all-services]')).toHaveAttribute('href', pathFor('services', locale));
    });
  }

  test('a home service card opens its page', async ({ page }) => {
    await page.goto(pathFor('home', 'es'));
    const card = page.locator('[data-home-services] [data-service-grid] > li').first();
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 20);
    await expect(page).toHaveURL(new RegExp(`${servicePath(serviceIds[0], 'es')}$`));
  });
});

test.describe('service detail pages', () => {
  test.skip(({ isMobile }) => isMobile, 'content and metadata are viewport-independent');

  for (const locale of locales) {
    for (const id of serviceIds) {
      const path = servicePath(id, locale);

      test(`${path} has content, price, FAQ, CTA and SEO metadata`, async ({ page }) => {
        const c = services[locale][id];
        const s = servicesShared[locale];
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);

        // Content
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('h1')).toHaveText(c.name);
        await expect(page.locator('[data-answer]')).toHaveText(c.answer);
        const card = page.locator('[data-price-card]');
        await expect(card).toContainText(plain(formatChf(servicePrices[id].amount, locale)), { useInnerText: true });
        await expect(card).toContainText(s.price.vat);
        await expect(card.locator('[data-price-note]')).toHaveText(s.price.note);
        if (id === 'marketing') await expect(card).toContainText(s.price.adSpend);
        await expect(page.locator('[data-faq] details')).toHaveCount(c.faq.length);

        // Every CTA pre-selects this service in the wizard.
        const slug = path.split('/').at(-2);
        for (const href of await page.locator(`a[href^="${pathFor('start', locale)}"]`).evaluateAll((as) =>
          as.map((a) => a.getAttribute('href')),
        )) {
          if (href?.includes('?')) expect(href).toBe(`${pathFor('start', locale)}?service=${slug}`);
        }

        // Other services are cross-linked, this one is not.
        const others = page.locator('#others-title + ul a');
        await expect(others).toHaveCount(serviceIds.length - 1);

        // Head
        await expect(page.locator('html')).toHaveAttribute('lang', localeMeta[locale].htmlLang);
        await expect(page).toHaveTitle(`${c.title} · GF Snowball Effect`);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', c.description);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
        const alternates = serviceAlternates(id);
        for (const l of locales) {
          await expect(page.locator(`link[rel="alternate"][hreflang="${localeMeta[l].hreflang}"]`)).toHaveAttribute(
            'href',
            SITE + alternates[l],
          );
        }

        // Structured data: Service with a CHF offer, FAQPage and BreadcrumbList.
        const graphs = await jsonLd(page);
        const service = graphs.find((g) => g['@type'] === 'Service')!;
        expect(service.name).toBe(c.name);
        expect(service.provider['@id']).toMatch(/#organization$/);
        expect(service.offers.priceSpecification).toMatchObject({
          minPrice: servicePrices[id].amount,
          priceCurrency: 'CHF',
          valueAddedTaxIncluded: false,
        });
        const faq = graphs.find((g) => g['@type'] === 'FAQPage')!;
        expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(c.faq.map((f) => f.q));
        const crumbs = graphs.find((g) => g['@type'] === 'BreadcrumbList')!;
        expect(crumbs.itemListElement.map((i: { item: string }) => i.item)).toEqual([
          SITE + pathFor('home', locale),
          SITE + pathFor('services', locale),
          SITE + path,
        ]);
      });
    }
  }

  test('the services link in the header marks the section, not the page', async ({ page }) => {
    await page.goto(servicePath('seo', 'en'));
    const nav = page.getByRole('navigation', { name: ui.en.landmarks.main }).first();
    await expect(nav.getByRole('link', { name: ui.en.nav.services })).toHaveAttribute('aria-current', 'true');
    await page.goto(pathFor('services', 'en'));
    await expect(nav.getByRole('link', { name: ui.en.nav.services })).toHaveAttribute('aria-current', 'page');
  });

  test('the language switcher keeps the same service', async ({ page }) => {
    await page.goto(servicePath('ai', 'en'));
    await page.getByRole('link', { name: 'Deutsch' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${servicePath('ai', 'de')}$`));
    await expect(page.locator('h1')).toHaveText(services.de.ai.name);
  });

  test('the overview exposes all services as structured data', async ({ page }) => {
    await page.goto(pathFor('services', 'de'));
    const list = (await jsonLd(page)).find((g) => g['@type'] === 'ItemList')!;
    expect(list.itemListElement).toHaveLength(serviceIds.length);
    expect(list.itemListElement[0].item.offers.priceSpecification.minPrice).toBe(servicePrices.web.amount);
  });

  test('sitemap lists every service page', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    for (const locale of locales) {
      for (const id of serviceIds) expect(sitemap).toContain(`<loc>${SITE}${servicePath(id, locale)}</loc>`);
    }
  });
});

test('the FAQ opens with keyboard', async ({ page }) => {
  const c = services.en.geo;
  await page.goto(servicePath('geo', 'en'));
  const first = page.locator('[data-faq] details').first();
  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('open', '');
  await expect(first.getByText(c.faq[0]!.a)).toBeVisible();
});

test('the detail CTA opens the wizard with the service pre-selected', async ({ page }) => {
  await page.goto(servicePath('consulting', 'de'));
  await page.locator('[data-price-card]').getByRole('link', { name: servicesShared.de.cta.button }).click();
  await expect(page).toHaveURL(/\/de\/projekt-starten\/\?service=it-beratung$/);
  await expect(
    page.getByRole('checkbox', { name: new RegExp(wizard.de.services.consulting.label) }),
  ).toBeChecked();
});

for (const locale of locales) {
  test(`${servicePath('web', locale)} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(servicePath('web', locale));
    // Open an FAQ so the expanded state is checked too.
    await page.locator('[data-faq] summary').first().click();
    await settleReveals(page);
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}
