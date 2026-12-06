import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { localeMeta, locales } from '../src/i18n/config';
import { faq, faqPlain, faqSegments } from '../src/i18n/faq';
import { alternatesFor, pathFor } from '../src/i18n/routes';
import { formatChf, servicePrices } from '../src/i18n/services';
import { ui } from '../src/i18n/ui';
import { site } from '../src/site';

const SITE = 'https://gf-snowball-effect.ch';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

const items = (locale: (typeof locales)[number]) => faq[locale].sections.flatMap((s) => s.items);

test.describe('faq copy', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  test('every locale has the same sections and questions, answers stay short, no dashes', () => {
    for (const locale of locales) {
      const f = faq[locale];
      expect(f.sections.map((s) => s.items.length), `${locale} structure`).toEqual(
        faq.en.sections.map((s) => s.items.length),
      );
      const ids = items(locale).map((i) => i.id);
      expect(new Set(ids).size, `${locale} unique ids`).toBe(ids.length);
      for (const item of items(locale)) {
        const sentences = faqPlain(item.a).split(/(?<=[.?!])\s+(?=[A-ZÁÉÍÓÚÑÄÖÜ[¿])/).length;
        expect(sentences, `${locale} ${item.id}: 2 to 5 sentences`).toBeGreaterThanOrEqual(2);
        expect(sentences, `${locale} ${item.id}: 2 to 5 sentences`).toBeLessThanOrEqual(5);
        expect(item.a, `${locale} ${item.id}: no unresolved price token`).not.toMatch(/\{chf:/);
      }
      expect(JSON.stringify(f), `${locale} copy has no em/en dashes`).not.toMatch(/[–—]/);
    }
  });

  test('company facts come from site.ts and the price list', () => {
    for (const locale of locales) {
      const text = JSON.stringify(faq[locale]);
      for (const fact of [site.legalName, site.legal.owner, site.legal.streetAddress, site.legal.postalCode, site.founder]) {
        expect(text, `${locale} mentions ${fact}`).toContain(fact);
      }
      for (const { amount } of Object.values(servicePrices)) {
        expect(text, `${locale} lists ${amount}`).toContain(formatChf(amount, locale));
      }
      expect(text, `${locale}: no invented ratings`).not.toMatch(/★|\d(\.\d)?\s*\/\s*5\b/);
    }
  });
});

for (const locale of locales) {
  const path = pathFor('faq', locale);

  test(`${locale}: FAQ page renders every section and question with working links`, async ({ page, request }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(ui[locale].pages.faq.heading);
    await expect(page.locator('[data-faq-section]')).toHaveCount(faq[locale].sections.length);
    await expect(page.locator('[data-faq-item]')).toHaveCount(items(locale).length);
    await expect(page.locator('[data-faq-toc] a')).toHaveCount(faq[locale].sections.length);

    // Answers are in the HTML (crawlable) and open on click.
    const first = page.locator('[data-faq-item]').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await expect(first.locator('[data-faq-answer]')).toHaveText(faqPlain(items(locale)[0]!.a));

    // Every inline link stays inside this locale and resolves.
    const hrefs = await page.locator('[data-faq-answer] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    const expected = items(locale).flatMap((i) => faqSegments(i.a).filter((s) => s.kind)).length;
    expect(hrefs).toHaveLength(expected);
    for (const href of new Set(hrefs)) {
      expect(href, 'link stays in locale').toMatch(new RegExp(`^/${locale}/`));
      expect((await request.get(href)).status(), href).toBe(200);
    }

    // Footer link reaches the page from anywhere.
    await expect(page.locator('footer').getByRole('link', { name: ui[locale].footer.faq })).toHaveAttribute('href', path);
  });

  test(`${locale}: FAQ page has valid FAQPage JSON-LD and hreflang alternates`, async ({ page }) => {
    await page.goto(path);
    const graphs = await jsonLd(page);
    const faqPage = graphs.find((g) => g['@type'] === 'FAQPage');
    expect(faqPage, 'FAQPage present').toBeTruthy();
    expect(faqPage!.url).toBe(SITE + path);
    expect(faqPage!.inLanguage).toBe(localeMeta[locale].htmlLang);
    expect(faqPage!.mainEntity).toHaveLength(items(locale).length);
    items(locale).forEach((item, i) => {
      const q = faqPage!.mainEntity[i];
      expect(q['@type']).toBe('Question');
      expect(q.name).toBe(item.q);
      expect(q.acceptedAnswer['@type']).toBe('Answer');
      expect(q.acceptedAnswer.text).toBe(faqPlain(item.a));
      expect(q.acceptedAnswer.text, 'no link markup in schema').not.toMatch(/\]\(/);
    });
    expect(graphs.some((g) => g['@type'] === 'BreadcrumbList')).toBe(true);

    const alternates = alternatesFor('faq');
    for (const l of locales) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${localeMeta[l].hreflang}"]`)).toHaveAttribute(
        'href',
        SITE + alternates[l],
      );
    }
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', SITE + alternates.en);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
  });

  test(`${locale}: FAQ page has no WCAG A/AA violations, answers open`, async ({ page }) => {
    // Scroll reveals fade content in; axe would measure contrast mid-fade. Reduced motion shows it all at once.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.locator('[data-faq-item]').evaluateAll((els) => els.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    await settleReveals(page);
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}

test('a link to a question opens its answer', async ({ page }) => {
  const item = items('en').find((i) => i.id === 'reviews')!;
  await page.goto(`${pathFor('faq', 'en')}#${item.id}`);
  await expect(page.locator(`#${item.id}`)).toHaveAttribute('open', '');
  await expect(page.locator(`#${item.id} [data-faq-answer]`)).toBeVisible();
});

test('llms.txt lists the FAQ in every locale', async ({ request }) => {
  test.skip(test.info().project.name === 'mobile', 'static file, run once');
  const body = await (await request.get('/llms.txt')).text();
  for (const locale of locales) expect(body).toContain(`${SITE}${pathFor('faq', locale)}`);
  for (const item of items('en')) expect(body).toContain(`${SITE}${pathFor('faq', 'en')}#${item.id}`);
});
