import AxeBuilder from '@axe-core/playwright';
import { settleReveals } from './reveal';
import { expect, test, type Page } from '@playwright/test';
import { locales } from '../src/i18n/config';
import { pathFor } from '../src/i18n/routes';
import { wizard } from '../src/i18n/wizard';
import { leadSchema, serviceFromParam, validateStep, type Lead } from '../src/lib/lead/schema';
import { scoreLead } from '../src/lib/lead/score';

/**
 * Project wizard (PRD §7.6). E2E runs against the static build, so `/api/lead/` (a Vercel
 * Function) is mocked here; its validation/scoring logic is unit-tested below.
 */

const t = wizard.en;
const START = pathFor('start', 'en');
const API = '**/api/lead/';

async function next(page: Page) {
  await page.getByRole('button', { name: t.next }).click();
}

async function heading(page: Page, text: string) {
  await expect(page.getByRole('heading', { level: 2, name: text })).toBeVisible();
}

/** Walks every step with a web + SEO brief, ending on the summary. */
async function fillWizard(page: Page) {
  await page.goto(`${START}?service=web-development`);
  await heading(page, t.steps.needs.title);
  await expect(page.getByRole('checkbox', { name: new RegExp(t.services.web.label) })).toBeChecked();
  await page.getByRole('checkbox', { name: new RegExp(`^${t.services.seo.label}`) }).check();
  await next(page);

  await heading(page, t.steps.details.title);
  await page.getByRole('radio', { name: t.options.webType.redesign }).check();
  await page.getByRole('checkbox', { name: t.options.webFeatures.i18n }).check();
  await page.getByLabel(t.fields.siteUrl).fill('https://acme.example');
  await next(page);

  await heading(page, t.steps.company.title);
  await page.getByLabel(t.fields.company).fill('Acme AG');
  await page.getByRole('radio', { name: t.options.size['11-50'] }).check();
  await page.getByRole('radio', { name: t.options.country.CH }).check();
  await next(page);

  await page.getByRole('radio', { name: t.options.timeline['1-3m'] }).check();
  await next(page);
  await page.getByRole('radio', { name: t.options.budget['15k-30k'] }).check();
  await next(page);

  await heading(page, t.steps.contact.title);
  await page.getByLabel(t.fields.name).fill('Ana Muster');
  await page.getByRole('textbox', { name: t.fields.email }).fill('ana@example.com');
  await page.getByRole('radio', { name: t.options.language.de }).check();
  await page.getByRole('checkbox', { name: /I agree/ }).check();
  await next(page);
  await heading(page, t.steps.summary.title);
}

test.describe('project wizard', () => {
  test('completes the full brief and submits it', async ({ page }) => {
    let body: Record<string, unknown> | undefined;
    await page.route(API, async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true, id: 'AB12CD34' } });
    });

    await fillWizard(page);
    await expect(page.getByText('Step 7 of 7')).toBeVisible();
    for (const text of ['Acme AG', 'ana@example.com', t.options.webType.redesign, t.options.budget['15k-30k'], 'https://acme.example']) {
      await expect(page.getByText(text, { exact: true })).toBeVisible();
    }

    // Edit jumps back to that step and keeps answers.
    await page.getByRole('button', { name: `${t.edit}: ${t.steps.company.title}` }).click();
    await expect(page.getByLabel(t.fields.company)).toHaveValue('Acme AG');
    await page.getByLabel(t.fields.company).fill('Acme Holding AG');
    for (let i = 0; i < 4; i++) await next(page); // company → timeline → budget → contact → summary
    await heading(page, t.steps.summary.title);
    await expect(page.getByText('Acme Holding AG', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: t.submit }).click();
    await heading(page, t.success.title);
    await expect(page.getByText('AB12CD34')).toBeVisible();

    expect(body).toMatchObject({
      services: ['web', 'seo'],
      details: { webType: 'redesign', webFeatures: ['i18n'], siteUrl: 'https://acme.example' },
      company: 'Acme Holding AG',
      size: '11-50',
      country: 'CH',
      timeline: '1-3m',
      budget: '15k-30k',
      name: 'Ana Muster',
      email: 'ana@example.com',
      language: 'de',
      consent: true,
      locale: 'en',
      fax: '',
    });
    expect(leadSchema.safeParse(body).success).toBe(true);
    expect(await page.evaluate(() => sessionStorage.getItem('gfse:wizard:v1'))).toBeNull();
  });

  test('blocks each step until required answers are valid', async ({ page }) => {
    await page.goto(START);
    await heading(page, t.steps.needs.title);
    await next(page);
    await expect(page.getByRole('alert')).toHaveText(t.errors.summary);
    await expect(page.getByText(t.errors.choose)).toBeVisible();
    await heading(page, t.steps.needs.title);

    await page.getByRole('checkbox', { name: new RegExp(t.services.web.label) }).check();
    await next(page);
    // Web branch requires "new vs redesign".
    await next(page);
    await expect(page.getByText(t.errors.choose)).toBeVisible();
    await page.getByRole('radio', { name: t.options.webType.new }).check();
    await next(page);
    await heading(page, t.steps.company.title);

    await next(page);
    await expect(page.getByLabel(t.fields.company)).toBeFocused();
    await expect(page.getByLabel(t.fields.company)).toHaveAttribute('aria-invalid', 'true');
  });

  test('rejects an invalid email and missing consent', async ({ page }) => {
    await fillWizard(page);
    await page.getByRole('button', { name: t.back }).click();
    await page.getByRole('textbox', { name: t.fields.email }).fill('not-an-email');
    await page.getByRole('checkbox', { name: /I agree/ }).uncheck();
    await next(page);
    await expect(page.getByText(t.errors.email)).toBeVisible();
    await expect(page.getByText(t.errors.consent)).toBeVisible();
    await heading(page, t.steps.contact.title);
  });

  test('keeps progress across reloads and supports going back', async ({ page }) => {
    await page.goto(START);
    await page.getByRole('checkbox', { name: new RegExp(t.services.ai.label) }).check();
    await next(page);
    await page.getByLabel(t.fields.aiProcesses).fill('Invoice processing');
    await next(page);
    await heading(page, t.steps.company.title);

    await page.reload();
    await heading(page, t.steps.company.title);
    await page.getByRole('button', { name: t.back }).click();
    await expect(page.getByLabel(t.fields.aiProcesses)).toHaveValue('Invoice processing');
    await page.getByRole('button', { name: t.back }).click();
    await expect(page.getByRole('checkbox', { name: new RegExp(t.services.ai.label) })).toBeChecked();
  });

  test('shows a recoverable error when the server fails', async ({ page }) => {
    let calls = 0;
    await page.route(API, (route) => {
      calls++;
      return calls === 1
        ? route.fulfill({ status: 503, json: { error: 'not_configured' } })
        : route.fulfill({ json: { ok: true, id: 'RETRY001' } });
    });
    await fillWizard(page);
    await page.getByRole('button', { name: t.submit }).click();
    await expect(page.getByRole('alert')).toContainText('hello@gf-snowball-effect.ch');
    await page.getByRole('button', { name: t.submit }).click();
    await heading(page, t.success.title);
  });

  for (const locale of locales) {
    test(`renders localized in ${locale}`, async ({ page }) => {
      const w = wizard[locale];
      await page.goto(`${pathFor('start', locale)}?service=geo`);
      await heading(page, w.steps.needs.title);
      await expect(page.getByText(w.progress.replace('{n}', '1').replace('{total}', '7'))).toBeVisible();
      await expect(page.getByRole('checkbox', { name: new RegExp(w.services.geo.label) })).toBeChecked();
    });
  }

  test('has no WCAG A/AA violations across steps', async ({ page }) => {
    const scan = async () => {
      await settleReveals(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    };
    await page.goto(START);
    await heading(page, t.steps.needs.title);
    await scan();
    await next(page); // error state
    await scan();
    await fillWizard(page);
    await scan();
  });
});

test.describe('lead logic', () => {
  test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

  const base: Lead = {
    services: ['web', 'seo'],
    details: { webType: 'new' },
    company: 'Acme',
    size: '11-50',
    country: 'CH',
    timeline: 'asap',
    budget: '30k-60k',
    name: 'Ana',
    email: 'ana@example.com',
    language: 'de',
    channel: 'email',
    consent: true,
    locale: 'en',
    startedAt: 1,
  };

  test('scores a funded, urgent, detailed lead HOT and a vague one COLD', () => {
    expect(scoreLead({ ...base, website: 'acme.ch', phone: '+41 79', message: 'x'.repeat(50) }).tag).toBe('HOT');
    expect(scoreLead({ ...base, services: ['web'], budget: 'lt5k', timeline: 'exploring', details: {} }).tag).toBe('COLD');
    expect(scoreLead({ ...base, budget: 'unsure', timeline: '3-6m', website: 'acme.ch' }).tag).toBe('WARM');
  });

  test('schema enforces the web branch, consent and a real email', () => {
    expect(leadSchema.safeParse(base).success).toBe(true);
    expect(leadSchema.safeParse({ ...base, details: {} }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, email: 'nope' }).success).toBe(false);
    expect(validateStep('needs', { services: [], details: {} })).toHaveProperty('services');
  });

  test('?service= accepts ids and localized slugs', () => {
    expect(serviceFromParam('web')).toBe('web');
    expect(serviceFromParam('ki-automatisierung')).toBe('ai');
    expect(serviceFromParam('Consultoria-IT')).toBe('consulting');
    expect(serviceFromParam('unknown')).toBeUndefined();
    expect(serviceFromParam(null)).toBeUndefined();
  });
});
