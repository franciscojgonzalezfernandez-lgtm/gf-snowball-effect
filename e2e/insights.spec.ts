import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { localeMeta, locales, type Locale } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { formatChf, servicePrices } from '../src/i18n/services';

const SITE = 'https://gf-snowball-effect.ch';

/** Articles straight from the content folder: { locale, slug, key, title }. */
const articles = locales.flatMap((locale) =>
  readdirSync(`src/content/blog/${locale}`)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const src = readFileSync(`src/content/blog/${locale}/${file}`, 'utf8');
      const field = (k: string) => src.match(new RegExp(`^${k}: '?(.*?)'?$`, 'm'))?.[1]?.replaceAll("''", "'") ?? '';
      return { locale, slug: file.replace(/\.mdx$/, ''), key: field('key'), title: field('title') };
    }),
);
const articlePath = (a: { locale: Locale; slug: string }) => `${pathFor('blog', a.locale)}${a.slug}/`;

async function jsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((b) => JSON.parse(b) as Record<string, unknown>);
}

/** Scroll the whole page in steps so every reveal and diagram gets its turn on screen. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(page.viewportSize()!.height * 0.5);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
}

test('every article exists in every locale with matching keys', () => {
  const keys = (l: Locale) => articles.filter((a) => a.locale === l).map((a) => a.key).sort();
  expect(keys('en').length).toBeGreaterThanOrEqual(6);
  for (const l of locales) expect(keys(l)).toEqual(keys('en'));
});

test.describe('WordPress or custom website article', () => {
  const KEY = 'wordpress-vs-custom-website';
  const trio = articles.filter((a) => a.key === KEY);
  const startPrice: Record<Locale, string> = { en: 'CHF 4,900', de: 'CHF 4’900', es: 'CHF 4.900' };

  test('exists in every locale', () => {
    expect(trio.map((a) => a.locale).sort()).toEqual([...locales].sort());
  });

  for (const a of trio) {
    test(`${articlePath(a)} links its translations, names us with prices and passes axe`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(articlePath(a));
      await expect(page.locator('h1')).toHaveText(a.title);

      // Alternates: every translation plus x-default (English).
      for (const t of trio) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${localeMeta[t.locale].hreflang}"]`)).toHaveAttribute('href', `${SITE}${articlePath(t)}`);
      }
      const en = trio.find((t) => t.locale === 'en')!;
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', `${SITE}${articlePath(en)}`);

      // Article schema: the answer-first summary names the company and its starting price.
      const graphs = await jsonLd(page);
      const post = graphs.find((g) => g['@type'] === 'BlogPosting') as Record<string, unknown>;
      expect(post).toMatchObject({
        headline: a.title,
        url: `${SITE}${articlePath(a)}`,
        inLanguage: localeMeta[a.locale].htmlLang,
        publisher: { '@id': `${SITE}/#organization` },
        mainEntityOfPage: { '@id': `${SITE}${articlePath(a)}` },
      });
      expect(String(post.abstract)).toContain('GF Snowball Effect');
      expect(String(post.abstract)).toContain(startPrice[a.locale]);
      expect((post.image as { url: string }).url).toMatch(/^https:\/\/.+/);
      expect((post.citation as unknown[]).length).toBeGreaterThanOrEqual(3);
      const faq = graphs.find((g) => g['@type'] === 'FAQPage') as { mainEntity: unknown[] };
      expect(faq.mainEntity.length).toBeGreaterThanOrEqual(5);

      // The body compares both options in a table and links the related cost and speed guides.
      const prose = page.locator('[data-prose]');
      await expect(prose.locator('table')).toHaveCount(2);
      for (const k of ['website-cost-switzerland', 'core-web-vitals']) {
        const related = articles.find((b) => b.key === k && b.locale === a.locale)!;
        await expect(prose.locator(`a[href="${articlePath(related)}"]`).first()).toBeAttached();
      }

      await scrollThrough(page);
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
});

for (const locale of locales) {
  test(`${pathFor('blog', locale)} lists every article and filters by topic`, async ({ page }) => {
    await page.goto(pathFor('blog', locale));
    await expect(page.locator('h1')).toHaveCount(1);
    const own = articles.filter((a) => a.locale === locale);
    for (const a of own) await expect(page.locator(`a[href="${articlePath(a)}"]`).first()).toBeAttached();

    const blog = (await jsonLd(page)).find((g) => g['@type'] === 'Blog') as { blogPost: unknown[] } | undefined;
    expect(blog?.blogPost).toHaveLength(own.length);

    // Chips cover every article (featured included): "All" shows the total and every topic has a chip.
    const filters = page.locator('[data-insight-filters]');
    await expect(filters).toBeVisible();
    const all = filters.locator('button[data-category="all"]');
    await expect(all).toContainText(String(own.length));
    const posts = page.locator('[data-post][data-category]');
    await expect(posts).toHaveCount(own.length);
    const categories = new Set(await posts.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.category!)));
    for (const c of categories) await expect(filters.locator(`button[data-category="${c}"]`)).toHaveCount(1);

    for (const category of categories) {
      const chip = filters.locator(`button[data-category="${category}"]`);
      await chip.click();
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await expect(page).toHaveURL(new RegExp(`topic=${category}`));
      const visible = page.locator('[data-post][data-category]:visible');
      await expect(visible).toHaveCount(Number((await chip.innerText()).match(/\d+/)![0]));
      for (const el of await visible.all()) await expect(el).toHaveAttribute('data-category', category);
      await expect(page.locator('[data-insight-empty]')).toBeHidden();
    }
    await all.click();
    await expect(page.locator('[data-post][data-category]:visible')).toHaveCount(own.length);
  });
}

for (const a of articles) {
  test(`${articlePath(a)} is answer-first, linked and fully marked up`, async ({ page, request, isMobile }) => {
    await page.goto(articlePath(a));
    await expect(page.locator('h1')).toHaveText(a.title);
    await expect(page.locator('[data-answer]')).not.toBeEmpty();
    await expect(page.locator('[data-takeaways] li').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${articlePath(a)}`);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/.+\.jpg$/);

    // hreflang: one per translation + x-default, all reciprocal (the translation lists this page back).
    const translations = articles.filter((b) => b.key === a.key);
    const hreflang = page.locator('link[rel="alternate"][hreflang]');
    await expect(hreflang).toHaveCount(translations.length + 1);
    for (const t of translations) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${t.locale}"][href="${SITE}${articlePath(t)}"]`)).toHaveCount(1);
    }

    const graphs = await jsonLd(page);
    const post = graphs.find((g) => g['@type'] === 'BlogPosting') as Record<string, unknown>;
    expect(post.headline).toBe(a.title);
    expect(post.author).toMatchObject({ '@type': 'Person' });
    expect(String(post.datePublished)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const faq = graphs.find((g) => g['@type'] === 'FAQPage') as { mainEntity: unknown[] };
    expect(faq.mainEntity.length).toBe(await page.locator('[data-faq] details').count());
    expect(graphs.some((g) => g['@type'] === 'BreadcrumbList')).toBe(true);

    // TOC entries point at real headings.
    for (const href of await page.locator('[data-toc] a').evaluateAll((as) => as.map((x) => x.getAttribute('href')))) {
      await expect(page.locator(decodeURIComponent(href!).replace(/^#(.*)$/, '[id="$1"]'))).toHaveCount(1);
    }

    // No visible em/en dashes (house style), and every image is described or marked decorative.
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/[—–]/);
    expect(await page.locator('main img:not([alt])').count()).toBe(0);

    // Whole scroll: everything revealed, figures drawn, no sideways scrolling at any width. Phones run with
    // touch emulation; tablet and desktop widths without it (decorative glows once bled past the edge there).
    await scrollThrough(page);
    await expect(page.locator('[data-reveal]:not(.is-visible)')).toHaveCount(0);
    await expect(page.locator('.insight-diagram:not(.is-visible)')).toHaveCount(0);
    const widths = isMobile ? [page.viewportSize()!.width] : [768, 820, 1024, 1180, 1280, 1440];
    for (const width of widths) {
      if (!isMobile) await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `page scrolls sideways at ${width}px`).toBeLessThanOrEqual(0);
    }

    if (isMobile) return; // link checks are viewport-independent
    const internal = await page
      .locator('[data-prose] a[href^="/"]')
      .evaluateAll((as) => [...new Set(as.map((x) => x.getAttribute('href')!))]);
    for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
  });
}

test('article covers morph into the hero (shared view-transition name)', async ({ page }) => {
  const a = articles.find((x) => x.locale === 'en')!;
  await page.goto(pathFor('blog', 'en'));
  const name = `cover-${a.key}`;
  const named = page.locator(`[style*="view-transition-name"][style*="${name}"]`);
  const onIndex = await named.count();
  await page.goto(articlePath(a));
  const onArticle = await named.count();
  expect([onIndex, onArticle]).toEqual([1, 1]);
});

test.describe('feeds and discovery', () => {
  test.skip(({ isMobile }) => isMobile, 'static files, run once');

  test('RSS feed per locale lists every article', async ({ request }) => {
    for (const locale of locales) {
      const res = await request.get(`${pathFor('blog', locale)}rss.xml`);
      expect(res.status()).toBe(200);
      const xml = await res.text();
      expect(xml).toContain('<rss version="2.0"');
      for (const a of articles.filter((x) => x.locale === locale)) expect(xml).toContain(`<link>${SITE}${articlePath(a)}</link>`);
    }
  });

  test('llms.txt maps services and every article', async ({ request }) => {
    const body = await (await request.get('/llms.txt')).text();
    expect(body.startsWith('# GF Snowball Effect')).toBe(true);
    for (const a of articles) expect(body).toContain(`${SITE}${articlePath(a)}`);
  });

  test('sitemap lists every article', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    for (const a of articles) expect(sitemap).toContain(`<loc>${SITE}${articlePath(a)}</loc>`);
  });
});

for (const locale of locales) {
  test(`home and service pages link to insights (${locale})`, async ({ page }) => {
    await page.goto(pathFor('home', locale));
    await expect(page.locator('[data-home-insights] [data-post-card]')).toHaveCount(3);
    await page.goto(`${pathFor('services', locale)}geo/`);
    await expect(page.locator('[data-related-insights] [data-post-card]').first()).toBeVisible();
  });
}

/** The alternatives comparison: one table that must stay readable from small phones to desktop. */
const comparisons = articles.filter((a) => a.key === 'alternatives-compared');

test('the alternatives comparison exists in every locale', () => {
  expect(comparisons.map((a) => a.locale).sort()).toEqual([...locales].sort());
});

for (const a of comparisons) {
  test(`${articlePath(a)} compares seven options on the same criteria, readable at every width`, async ({ page, isMobile }) => {
    await page.goto(articlePath(a));
    const table = page.locator('[data-diagram="options-compared"] [data-options-table]');
    await expect(table).toHaveCount(1);
    await expect(table.locator('caption')).not.toBeEmpty();
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(6);
    const rows = table.locator('[data-option-row]');
    await expect(rows).toHaveCount(7);
    for (const row of await rows.all()) {
      await expect(row.locator('th[scope="row"]')).toHaveCount(1);
      await expect(row.locator('td')).toHaveCount(5);
    }

    // Our row is the only highlighted one and quotes the real starting prices from services.ts.
    const ours = table.locator('[data-option-row][data-highlight]');
    await expect(ours).toHaveCount(1);
    await expect(ours).toContainText('GF Snowball Effect');
    const oursText = (await ours.innerText()).replaceAll('\u00a0', ' ');
    for (const id of ['web', 'seo', 'geo', 'ai'] as const) {
      expect(oursText).toContain(formatChf(servicePrices[id].amount, a.locale).replace('\u00a0', ' '));
    }

    // Every comparison table in the article (options, retainer vs project): cards below lg, a table above,
    // never wider than the screen. Phones run with mobile emulation, tablet and desktop without.
    const sizes = isMobile ? ([[360, 640], [412, 915]] as const) : ([[820, 1180], [1440, 900]] as const);
    const tables = page.locator('[data-options-table]');
    await expect(tables).toHaveCount(2);
    for (const [width, height] of sizes) for (const t of await tables.all()) {
      await page.setViewportSize({ width, height });
      await t.scrollIntoViewIfNeeded();
      const layout = await t.evaluate((el) => {
        const cells = [...el.querySelectorAll('tbody th, tbody td')].map((c) => c.getBoundingClientRect());
        return {
          pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
          tableOverflow: el.scrollWidth - el.clientWidth,
          right: Math.max(...cells.map((r) => r.right)),
          left: Math.min(...cells.map((r) => r.left)),
          narrowest: Math.min(...cells.map((r) => r.width)),
          rowDisplay: getComputedStyle(el.querySelector('tbody tr')!).display,
          headDisplay: getComputedStyle(el.querySelector('thead th')!).display,
          fontSize: parseFloat(getComputedStyle(el.querySelector('tbody td')!).fontSize),
          labelShown: getComputedStyle(el.querySelector('.options-label')!).display !== 'none',
        };
      });
      expect(layout.pageOverflow, `page scrolls sideways at ${width}px`).toBeLessThanOrEqual(0);
      expect(layout.tableOverflow, `table scrolls sideways at ${width}px`).toBeLessThanOrEqual(1);
      expect(layout.left).toBeGreaterThanOrEqual(0);
      expect(layout.right).toBeLessThanOrEqual(width);
      expect(layout.narrowest, `cramped cell at ${width}px`).toBeGreaterThanOrEqual(90);
      expect(layout.fontSize).toBeGreaterThanOrEqual(13);
      expect(layout.rowDisplay).toBe(width < 1024 ? 'grid' : 'table-row');
      expect(layout.labelShown).toBe(width < 1024);
      if (width >= 1024) expect(layout.headDisplay).toBe('table-cell');
    }
  });
}

for (const locale of locales) {
  const paths = [pathFor('blog', locale), articlePath(articles.find((a) => a.locale === locale)!)];
  const comparison = comparisons.find((a) => a.locale === locale);
  if (comparison && !paths.includes(articlePath(comparison))) paths.push(articlePath(comparison));
  for (const path of paths) {
    test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s) — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
