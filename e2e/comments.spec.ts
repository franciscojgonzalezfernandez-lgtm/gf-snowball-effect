import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';
import { settleReveals } from './reveal';

/**
 * Blog discussion island. Supabase is mocked at the network layer (any host, so it works with
 * the real project URL locally and the placeholder URL CI builds with). Who may do what is
 * enforced by RLS and covered by supabase/tests/comments_rls.sql, not here.
 */

const ES = '/es/blog/deberia-gobernar-la-ia/';
const EN = '/en/blog/should-ai-govern/';
const ME = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';

type Row = {
  id: string;
  parent_id: string | null;
  user_id: string;
  locale: string | null;
  body: string;
  created_at: string;
  updated_at: string | null;
  deleted: boolean;
  hidden: boolean;
  author_name: string | null;
  author_avatar: string | null;
  like_count: number;
  liked: boolean;
};

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

function seed(): Row[] {
  return [
    {
      id: 'c1',
      parent_id: null,
      user_id: OTHER,
      locale: 'en',
      body: 'Who writes the values, though?',
      created_at: ago(120),
      updated_at: null,
      deleted: false,
      hidden: false,
      author_name: 'Ana Mendes',
      author_avatar: null,
      like_count: 3,
      liked: false,
    },
    {
      id: 'c2',
      parent_id: 'c1',
      user_id: OTHER,
      locale: 'es',
      body: 'Lo mismo pasa con cualquier constitución.',
      created_at: ago(60),
      updated_at: null,
      deleted: false,
      hidden: false,
      author_name: 'Lukas Keller',
      author_avatar: null,
      like_count: 0,
      liked: false,
    },
  ];
}

/** Mock Supabase REST + Auth with an in-memory thread. Returns the rows and request log. */
async function mockSupabase(page: Page, opts: { rows?: Row[]; rateLimited?: boolean; admin?: boolean } = {}) {
  const rows = opts.rows ?? seed();
  const calls: { method: string; path: string; body: unknown }[] = [];
  const json = (route: Route, body: unknown, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  await page.route(/\/auth\/v1\/settings/, (r) => json(r, { external: { google: true, linkedin_oidc: true, github: false, email: true } }));
  await page.route(/\/auth\/v1\/otp/, (r) => {
    calls.push({ method: 'POST', path: 'otp', body: r.request().postDataJSON() });
    return json(r, {});
  });
  await page.route(/\/auth\/v1\/logout/, (r) => r.fulfill({ status: 204 }));
  await page.route(/\/rest\/v1\/rpc\/get_comments/, (r) => json(r, rows));
  await page.route(/\/rest\/v1\/rpc\/delete_comment/, (r) => {
    const { comment_id } = r.request().postDataJSON() as { comment_id: string };
    calls.push({ method: 'RPC', path: 'delete_comment', body: comment_id });
    const i = rows.findIndex((x) => x.id === comment_id);
    if (i >= 0) {
      if (rows.some((x) => x.parent_id === comment_id)) Object.assign(rows[i]!, { deleted: true, body: '', author_name: null });
      else rows.splice(i, 1);
    }
    return r.fulfill({ status: 204 });
  });
  await page.route(/\/rest\/v1\/profiles/, (r) => json(r, { is_admin: opts.admin ?? false }));
  await page.route(/\/rest\/v1\/comment_likes/, (r) => {
    const method = r.request().method();
    calls.push({ method, path: 'comment_likes', body: method === 'POST' ? r.request().postDataJSON() : r.request().url() });
    return r.fulfill({ status: method === 'POST' ? 201 : 204 });
  });
  await page.route(/\/rest\/v1\/comments/, (r) => {
    const method = r.request().method();
    const body = r.request().postDataJSON() as Partial<Row> & { post_key?: string };
    calls.push({ method, path: 'comments', body });
    if (method === 'POST') {
      if (opts.rateLimited) return json(r, { code: 'P0001', message: 'rate_limited', details: null, hint: null }, 400);
      rows.push({
        id: `n${rows.length + 1}`,
        parent_id: body.parent_id ?? null,
        user_id: ME,
        locale: body.locale ?? null,
        body: body.body ?? '',
        created_at: new Date().toISOString(),
        updated_at: null,
        deleted: false,
        hidden: false,
        author_name: 'Test Reader',
        author_avatar: null,
        like_count: 0,
        liked: false,
      });
      return r.fulfill({ status: 201 });
    }
    if (method === 'PATCH') {
      const id = new URL(r.request().url()).searchParams.get('id')?.replace('eq.', '');
      const row = rows.find((x) => x.id === id);
      if (row) Object.assign(row, { body: body.body, updated_at: new Date().toISOString() });
      return r.fulfill({ status: 204 });
    }
    return r.fulfill({ status: 405 });
  });
  return { rows, calls };
}

/** Pretend to be signed in: supabase-js reads an unexpired session from local storage. */
async function signIn(page: Page, path: string) {
  await page.goto(path);
  const url = await page.locator('astro-island[component-url*="Comments"]').evaluate((el) => {
    const props = JSON.parse(el.getAttribute('props') ?? '{}') as { supabaseUrl?: [number, string] };
    return props.supabaseUrl?.[1] ?? '';
  });
  expect(url, 'the build needs PUBLIC_SUPABASE_URL').not.toBe('');
  const storageKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  await page.evaluate(
    ([key, id]) => {
      const now = Math.floor(Date.now() / 1000);
      localStorage.setItem(
        key,
        JSON.stringify({
          access_token: 'e2e-token',
          refresh_token: 'e2e-refresh',
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: now + 3600,
          user: { id, aud: 'authenticated', role: 'authenticated', email: 'reader@example.com', user_metadata: { full_name: 'Test Reader' }, app_metadata: {}, created_at: new Date().toISOString() },
        }),
      );
    },
    [storageKey, ME] as const,
  );
}

async function openDiscussion(page: Page, path: string) {
  await page.goto(path);
  const section = page.locator('[data-discussion]');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('[data-comment-count]')).toBeVisible();
  return section;
}

test('signed-out readers see the thread and a sign-in prompt with enabled providers only', async ({ page }) => {
  await mockSupabase(page);
  const d = await openDiscussion(page, EN);
  await expect(d.locator('#discussion-title')).toHaveText('Discussion');
  await expect(d.locator('[data-comment-count]')).toHaveText('2 comments');
  await expect(d.locator('[data-thread]')).toHaveCount(1);
  await expect(d.locator('[data-replies] [data-comment]')).toHaveCount(1);
  // A comment written in another language is labelled with it.
  await expect(d.locator('[data-replies] [data-comment]')).toContainText('ES');
  await expect(d.locator('[data-provider]')).toHaveCount(2);
  await expect(d.locator('[data-provider="google"]')).toHaveText('Continue with Google');
  await expect(d.locator('[data-provider="linkedin_oidc"]')).toBeVisible();
  await expect(d.locator('[data-like]').first()).toBeDisabled();
  await expect(d.locator('textarea')).toHaveCount(0);
  await expect(d.getByRole('link', { name: 'privacy policy' })).toHaveAttribute('href', '/en/legal/privacy/');
});

test('email sign-in sends a magic link back to the article', async ({ page }) => {
  const { calls } = await mockSupabase(page);
  const d = await openDiscussion(page, ES);
  await d.locator('#comment-email').fill('lectora@example.com');
  await d.getByRole('button', { name: 'Enviar enlace' }).click();
  await expect(d.locator('[data-email-sent]')).toContainText('lectora@example.com');
  const otp = calls.find((c) => c.path === 'otp')?.body as { email: string };
  expect(otp.email).toBe('lectora@example.com');
});

test('an admin can delete and hide anyone\'s comment, but not edit it', async ({ page }) => {
  const { calls } = await mockSupabase(page, { admin: true });
  await signIn(page, ES);
  const d = await openDiscussion(page, ES);
  const other = d.locator('[data-thread]').first().locator('> article');
  await expect(d.locator('[data-edit]')).toHaveCount(0);
  await expect(other.getByRole('button', { name: 'Ocultar' })).toBeVisible();
  await other.locator('[data-delete]').click();
  await other.locator('[data-confirm-delete]').click();
  await expect.poll(() => calls.find((c) => c.path === 'delete_comment')?.body).toBeTruthy();
});

test('signed-in readers post, reply, like and delete their own', async ({ page }) => {
  const { calls } = await mockSupabase(page);
  await signIn(page, ES);
  const d = await openDiscussion(page, ES);
  await expect(d.locator('[data-signed-in]')).toHaveText('Sesión iniciada como Test Reader');

  // Post.
  await d.locator('#new-comment').fill('  La IA debería vigilar, no gobernar.  ');
  await d.getByRole('button', { name: 'Publicar comentario' }).click();
  await expect(d.locator('[data-comment-count]')).toHaveText('3 comentarios');
  const posted = calls.find((c) => c.method === 'POST' && c.path === 'comments')!.body as Record<string, string>;
  expect(posted).toMatchObject({ post_key: 'should-ai-govern', body: 'La IA debería vigilar, no gobernar.', locale: 'es' });
  expect(posted).not.toHaveProperty('user_id');
  const mine = d.locator('[data-thread]').first();
  await expect(mine).toContainText('La IA debería vigilar');
  await expect(d.locator('#new-comment')).toHaveValue('');

  // Like someone else's comment, then undo it.
  const other = d.locator('[data-thread]').nth(1).locator('> article');
  await other.locator('[data-like]').click();
  await expect(other.locator('[data-like]')).toHaveAttribute('aria-pressed', 'true');
  await expect(other.locator('[data-like-count]')).toHaveText('4');
  await other.locator('[data-like]').click();
  await expect(other.locator('[data-like-count]')).toHaveText('3');
  expect(calls.filter((c) => c.path === 'comment_likes').map((c) => c.method)).toEqual(['POST', 'DELETE']);

  // Reply: one level deep, the reply box hangs under the top-level comment.
  await other.locator('[data-reply]').click();
  const replyBox = d.locator('[data-thread]').nth(1).locator('[data-replies] textarea');
  await expect(replyBox).toBeFocused();
  await replyBox.fill('Exacto, ¿quién la audita?');
  await d.locator('[data-thread]').nth(1).getByRole('button', { name: 'Responder', exact: true }).last().click();
  await expect(d.locator('[data-thread]').nth(1).locator('[data-replies] [data-comment]')).toHaveCount(2);
  const reply = calls.filter((c) => c.method === 'POST' && c.path === 'comments')[1]!.body as Record<string, string>;
  expect(reply.parent_id).toBe('c1');

  // Nobody can edit; only my own comments can be deleted.
  await expect(d.locator('[data-edit]')).toHaveCount(0);
  await expect(other.locator('[data-delete]')).toHaveCount(0);
  await expect(mine.locator('[data-delete]')).toHaveCount(1);

  await mine.locator('[data-delete]').click();
  await mine.locator('[data-confirm-delete]').click();
  await expect(d.locator('[data-comment-count]')).toHaveText('3 comentarios');
  await expect(d.locator('[data-thread]')).toHaveCount(1);
});

test('rate limit errors are explained to the reader', async ({ page }) => {
  await mockSupabase(page, { rateLimited: true });
  await signIn(page, EN);
  const d = await openDiscussion(page, EN);
  await d.locator('#new-comment').fill('One more thought');
  await d.getByRole('button', { name: 'Post comment' }).click();
  await expect(d.locator('[data-comment-error]')).toHaveText('You are posting very fast. Please wait a few minutes.');
  await expect(d.locator('#new-comment')).toHaveValue('One more thought');
});

test('an empty thread invites the first comment and the section passes axe', async ({ page }) => {
  await mockSupabase(page, { rows: [] });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const d = await openDiscussion(page, EN);
  await expect(d.locator('[data-comments-empty]')).toHaveText('No comments yet. Start the debate.');
  await settleReveals(page);
  const results = await new AxeBuilder({ page }).include('[data-discussion]').analyze();
  expect(results.violations).toEqual([]);
});

test('a backend outage shows a retry instead of breaking the article', async ({ page }) => {
  await page.route(/\/rest\/v1\/rpc\/get_comments/, (r) => r.fulfill({ status: 503, body: 'down' }));
  await page.route(/\/auth\/v1\/settings/, (r) => r.fulfill({ status: 503, body: 'down' }));
  await page.goto(EN);
  const d = page.locator('[data-discussion]');
  await d.scrollIntoViewIfNeeded();
  await expect(d).toContainText('The discussion could not be loaded.');
  await expect(d.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.locator('h1')).toBeVisible();
});
