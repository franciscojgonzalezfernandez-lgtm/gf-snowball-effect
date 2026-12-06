import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { localeMeta, locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { servicePath, services } from '../src/i18n/services';
import { ui } from '../src/i18n/ui';
import {
  projectAlternates,
  projectIds,
  projectMeta,
  projectPath,
  projects,
  projectsFor,
  workShared,
} from '../src/i18n/work';

const SITE = 'https://gf-snowball-effect.ch';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function jsonLd(page: Page): Promise<Record<string, any>[]> {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
}

/** Forces lazy images to load and waits until every <img> has decoded. */
async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    const imgs = [...document.images];
    imgs.forEach((img) => (img.loading = 'eager'));
    await Promise.all(imgs.map((img) => (img.complete ? img.decode().catch(() => {}) : new Promise((r) => (img.onload = img.onerror = r)))));
  });
}

test.describe('case study data', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  test('every project has complete copy in every locale', () => {
    for (const locale of locales) {
      for (const id of projectIds) {
        const c = projects[locale][id];
        expect(c.results, `${locale}/${id} results`).toHaveLength(4);
        expect(c.approach.length, `${locale}/${id} approach`).toBeGreaterThanOrEqual(3);
        const words = c.summary.split(/\s+/).length;
        expect(words, `${locale}/${id} summary is answer-first (40–70 words)`).toBeGreaterThanOrEqual(40);
        expect(words).toBeLessThanOrEqual(70);
        // Every screenshot has alt text in this locale.
        for (const key of projectMeta[id].shots) {
          expect(c.alts[key as keyof typeof c.alts], `${locale}/${id} alt for ${key}`).toBeTruthy();
        }
      }
    }
  });
});

for (const locale of locales) {
  test(`${locale}: work overview lists every project and links to its case study`, async ({ page }) => {
    const s = workShared[locale];
    await page.goto(pathFor('work', locale));
    await expect(page.locator('h1')).toHaveText(ui[locale].pages.work.heading);
    const cards = page.locator('[data-project-grid] [data-project]');
    await expect(cards).toHaveCount(projectIds.length);
    for (const [i, id] of projectIds.entries()) {
      const card = cards.nth(i);
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(projectMeta[id].name);
      await expect(card).toContainText(projects[locale][id].tagline);
      await expect(card.locator('[data-status]')).toHaveText(s.status[projectMeta[id].status]);
      await expect(card.getByRole('link')).toHaveAttribute('href', projectPath(id, locale));
    }
  });
}

test('every project cover image loads', async ({ page }) => {
  await page.goto(pathFor('work', 'en'));
  await loadAllImages(page);
  const broken = await page
    .locator('[data-project-grid] img')
    .evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);
  // Projects without screenshots show the typographic cover instead.
  for (const id of projectIds.filter((p) => !projectMeta[p].shots.includes('cover'))) {
    await expect(page.locator(`[data-project="${id}"] .typo-cover`)).toBeVisible();
  }
});

test.describe('case study pages', () => {
  test.skip(({ isMobile }) => isMobile, 'content and metadata are viewport-independent');

  for (const locale of locales) {
    for (const id of projectIds) {
      const path = projectPath(id, locale);

      test(`${path} has content, facts, results and SEO metadata`, async ({ page }) => {
        const meta = projectMeta[id];
        const c = projects[locale][id];
        const s = workShared[locale];
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);

        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('h1')).toHaveText(meta.name);
        await expect(page.locator('[data-summary]')).toHaveText(c.summary);

        // Facts: client, year and links to the services involved.
        const facts = page.locator('[data-facts]');
        await expect(facts).toContainText(c.client);
        await expect(facts).toContainText(meta.year);
        for (const sid of meta.services) {
          await expect(facts.getByRole('link', { name: services[locale][sid].name })).toHaveAttribute(
            'href',
            servicePath(sid, locale),
          );
        }

        // External links open safely in a new tab.
        const visit = page.locator('[data-visit]');
        await expect(visit).toHaveAttribute('href', meta.url);
        await expect(visit).toHaveAttribute('target', '_blank');
        await expect(visit).toHaveAttribute('rel', /noopener/);
        if (meta.repo) await expect(page.locator('[data-repo]')).toHaveAttribute('href', meta.repo);

        // Results as a definition list, in order.
        const values = page.locator('[data-results] dd');
        await expect(values).toHaveText(c.results.map((r) => r.value));
        await expect(page.locator('[data-stack] li')).toHaveCount(meta.stack.length);

        // Next project loops through the list.
        const next = projectIds[(projectIds.indexOf(id) + 1) % projectIds.length]!;
        await expect(page.locator('[data-next]')).toHaveAttribute('href', projectPath(next, locale));
        await expect(page.locator('[data-next]')).toContainText(s.labels.next);

        // Head
        await expect(page).toHaveTitle(`${c.title} · GF Snowball Effect`);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', c.description);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
        const alternates = projectAlternates(id);
        for (const l of locales) {
          await expect(page.locator(`link[rel="alternate"][hreflang="${localeMeta[l].hreflang}"]`)).toHaveAttribute(
            'href',
            SITE + alternates[l],
          );
        }
        if (meta.shots.includes('cover')) {
          await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`^${SITE}/`));
        }

        // Structured data
        const graphs = await jsonLd(page);
        const work = graphs.find((g) => g['@type'] === 'CreativeWork')!;
        expect(work.name).toBe(meta.name);
        expect(work.creator['@id']).toMatch(/#organization$/);
        expect(work.sameAs).toContain(meta.url);
        const crumbs = graphs.find((g) => g['@type'] === 'BreadcrumbList')!;
        expect(crumbs.itemListElement.map((i: { item: string }) => i.item)).toEqual([
          SITE + pathFor('home', locale),
          SITE + pathFor('work', locale),
          SITE + path,
        ]);
      });
    }
  }

  test('gallery screenshots load and have captions', async ({ page }) => {
    await page.goto(projectPath('ride-flumserberg', 'en'));
    await loadAllImages(page);
    const figures = page.locator('[data-gallery] figure');
    await expect(figures).toHaveCount(3);
    for (const fig of await figures.all()) {
      const img = fig.locator('img');
      expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      await expect(fig.locator('figcaption')).toHaveText((await img.getAttribute('alt'))!);
    }
  });

  test('the language switcher keeps the same case study', async ({ page }) => {
    await page.goto(projectPath('geomaster', 'en'));
    await page.getByRole('link', { name: 'Español' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${projectPath('geomaster', 'es')}$`));
    await expect(page.locator('[data-summary]')).toHaveText(projects.es.geomaster.summary);
  });

  test('service pages link to related case studies', async ({ page }) => {
    await page.goto(servicePath('geo', 'de'));
    const related = page.locator('[data-related-work] [data-project]');
    await expect(related).toHaveCount(Math.min(2, projectsFor('geo').length));
    await expect(related.first().getByRole('link')).toHaveAttribute('href', projectPath(projectsFor('geo')[0]!, 'de'));
  });

  test('sitemap lists every case study', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    for (const locale of locales) {
      for (const id of projectIds) expect(sitemap).toContain(`<loc>${SITE}${projectPath(id, locale)}</loc>`);
    }
  });
});

test('a case study card opens on click', async ({ page }) => {
  await page.goto(pathFor('work', 'de'));
  const card = page.locator('[data-project="sijou"]');
  await card.scrollIntoViewIfNeeded();
  // The heading link stretches over the whole card, so a click on the image opens it.
  const box = (await card.locator('.project-cover').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(new RegExp(`${projectPath('sijou', 'de')}$`));
});

for (const locale of locales) {
  for (const path of [pathFor('work', locale), projectPath('ride-flumserberg', locale)]) {
    test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(path);
      await loadAllImages(page);
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual(
        [],
      );
    });
  }
}
