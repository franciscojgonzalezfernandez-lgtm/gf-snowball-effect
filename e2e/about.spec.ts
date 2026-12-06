import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { ui } from '../src/i18n/ui';
import { about, certifications, founderProfiles, stackGroups } from '../src/i18n/about';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

test.describe('about copy', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  test('every locale has the same structure and no em/en dashes', () => {
    const en = about.en;
    for (const locale of locales) {
      const a = about[locale];
      expect(a.founder.timeline, `${locale} timeline`).toHaveLength(en.founder.timeline.length);
      expect(a.principles.items, `${locale} principles`).toHaveLength(en.principles.items.length);
      expect(a.markets.items, `${locale} markets`).toHaveLength(en.markets.items.length);
      const words = a.lead.split(/\s+/).length;
      expect(words, `${locale} lead is answer-first (40-70 words)`).toBeGreaterThanOrEqual(40);
      expect(words).toBeLessThanOrEqual(70);
      expect(JSON.stringify(a), `${locale} copy has no em/en dashes`).not.toMatch(/[–—]/);
    }
  });
});

for (const locale of locales) {
  test(`${locale}: about page shows the founder, story and CTA`, async ({ page }) => {
    const a = about[locale];
    await page.goto(pathFor('about', locale));
    await expect(page.locator('h1')).toHaveText(ui[locale].pages.about.heading);
    await expect(page.locator('[data-about-lead]')).toHaveText(a.lead);

    const founder = page.locator('[data-founder]');
    await expect(founder).toContainText(a.founder.name);
    await expect(founder.locator('[data-timeline] li')).toHaveCount(a.founder.timeline.length);
    for (const [key, href] of Object.entries(founderProfiles)) {
      const link = founder.getByRole('link', { name: a.founder.profiles[key as keyof typeof founderProfiles] });
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('rel', /noopener/);
    }

    const education = founder.locator('[data-education] li');
    await expect(education).toHaveCount(2);
    for (const e of a.founder.education.items) {
      await expect(founder.locator('[data-education]')).toContainText(e.name);
      await expect(founder.locator('[data-education]')).toContainText(e.school);
    }
    await expect(founder.locator('[data-certifications] li')).toHaveCount(certifications.length);

    await expect(page.locator('[data-principles] li')).toHaveCount(a.principles.items.length);
    await expect(page.locator('[data-service-cta]')).toHaveAttribute('href', pathFor('start', locale));
  });
}

test('founder photos load with explicit dimensions and localized alt text', async ({ page }) => {
  await page.goto(pathFor('about', 'de'));
  const photos = page.locator('[data-founder-photo]');
  await expect(photos).toHaveCount(2);
  await photos.evaluateAll((imgs) =>
    Promise.all((imgs as HTMLImageElement[]).map((i) => ((i.loading = 'eager'), i.decode().catch(() => {})))),
  );
  for (const img of await photos.all()) {
    await expect(img).toHaveAttribute('width', /\d+/);
    await expect(img).toHaveAttribute('height', /\d+/);
    await expect(img).toHaveAttribute('srcset', /\d+w/);
    expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(photos.first()).toHaveAttribute('alt', about.de.photoAlt.hero);
});

test('every stack tool shows a logo or monogram', async ({ page }) => {
  await page.goto(pathFor('about', 'en'));
  const tools = Object.values(stackGroups).flat();
  await expect(page.locator('[data-stack] [data-tool]')).toHaveCount(tools.length);
  for (const t of tools) {
    const chip = page.locator(`[data-tool="${t.name}"]`);
    await expect(chip.locator('[data-tool-name]')).toHaveText(t.name);
    await expect(chip.locator(':scope > svg')).toHaveCount(1);
  }
});

test('stack logos keep 3:1 contrast against the light card surface', async ({ page }) => {
  await page.goto(pathFor('about', 'en'));
  const fills = await page.locator('[data-tool] > svg').evaluateAll((svgs) =>
    svgs.map((s) => (s.getAttribute('fill') ?? s.querySelector('rect')!.getAttribute('fill'))!),
  );
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const surface = lum('#f4f6f9');
  for (const f of fills) expect((surface + 0.05) / (lum(f) + 0.05), f).toBeGreaterThanOrEqual(3);
});

test('about page has AboutPage + Person schema linked to the organization', async ({ page }) => {
  await page.goto(pathFor('about', 'en'));
  const graphs = await jsonLd(page);
  const org = graphs.find((g) => g['@type'] === 'ProfessionalService')!;
  const aboutPage = graphs.find((g) => g['@type'] === 'AboutPage')!;
  const person = aboutPage.mainEntity;
  expect(person['@type']).toBe('Person');
  expect(person['@id']).toBe(org.founder['@id']);
  expect(person.worksFor['@id']).toBe(org['@id']);
  expect(org.foundingDate).toBe('2026-07');
  expect(person.sameAs).toEqual(Object.values(founderProfiles));
  expect(person.hasCredential.map((c: { name: string }) => c.name)).toEqual([
    "Bachelor's in Computer Engineering",
    'MBA, specialized in Digital Marketing',
    ...certifications.map((c) => c.name),
  ]);
  expect(person.alumniOf.map((o: { name: string }) => o.name)).toEqual(['University of Granada', 'IMF Business School']);
  expect(person.image).toMatch(/^https:\/\/gf-snowball-effect\.ch\/.+\.jpg$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', person.image);
  expect(graphs.some((g) => g['@type'] === 'BreadcrumbList')).toBe(true);
});

test('about page has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto(pathFor('about', 'es'));
  await settleReveals(page);
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
});
