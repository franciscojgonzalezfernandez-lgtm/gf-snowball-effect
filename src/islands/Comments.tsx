import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { comments as copy, oauthProviders, type CommentsCopy, type OAuthProvider } from '../i18n/comments';
import { localeMeta, type Locale } from '../i18n/config';

/**
 * Blog discussion: comments, one level of replies and likes, stored in Supabase.
 * The page stays static; this island talks to Supabase with the publishable key and the
 * signed-in user's JWT. Who may post, edit, delete or like is enforced by RLS in the
 * database (supabase/migrations), never here.
 */

interface Props {
  postKey: string;
  locale: Locale;
  privacyHref: string;
  supabaseUrl?: string;
  supabaseKey?: string;
}

export const MAX_LEN = 2000;

type Row = {
  id: string;
  parent_id: string | null;
  user_id: string;
  locale: Locale | null;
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

type Thread = Row & { replies: Row[] };
type Load = 'loading' | 'ready' | 'error' | 'unavailable';

const btn =
  'inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50';
const primary =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white hover:brightness-110 disabled:cursor-not-allowed disabled:bg-dim';
const field =
  'block w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-base text-ink placeholder:text-dim focus:border-accent focus:outline-none';

function errorMessage(t: CommentsCopy, err: unknown): string {
  const msg = typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : '';
  if (msg.includes('rate_limited')) return t.errors.rate_limited;
  if (msg.includes('comments_body_length')) return t.errors.too_long;
  return t.errors.generic;
}

export function relativeTime(t: CommentsCopy, iso: string, now = Date.now()): string {
  const mins = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return t.ago.now;
  if (mins < 60) return t.ago.minutes(mins);
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t.ago.hours(hours);
  return t.ago.days(Math.floor(hours / 24));
}

export function buildThreads(rows: Row[]): Thread[] {
  const tops = rows.filter((r) => !r.parent_id).map((r) => ({ ...r, replies: [] as Row[] }));
  const byId = new Map(tops.map((r) => [r.id, r]));
  for (const r of rows) if (r.parent_id) byId.get(r.parent_id)?.replies.push(r);
  // Newest discussions first, replies in the order they were written. Deleted comments with no
  // replies left are dropped.
  return tops.filter((r) => !r.deleted || r.replies.length > 0).reverse();
}

function Avatar({ name, src }: { name: string; src: string | null }) {
  const [broken, setBroken] = useState(false);
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return src && !broken ? (
    <img
      src={src}
      alt=""
      width={40}
      height={40}
      loading="lazy"
      referrerpolicy="no-referrer"
      onError={() => setBroken(true)}
      class="size-10 shrink-0 rounded-full bg-surface object-cover"
    />
  ) : (
    <span aria-hidden="true" class="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
      {initials || '?'}
    </span>
  );
}

function Composer({
  t,
  placeholder,
  initial = '',
  submitLabel,
  busy,
  onSubmit,
  onCancel,
  autoFocus,
  id,
}: {
  t: CommentsCopy;
  placeholder: string;
  initial?: string;
  submitLabel: string;
  busy: boolean;
  onSubmit: (body: string) => Promise<boolean>;
  onCancel?: () => void;
  autoFocus?: boolean;
  id: string;
}) {
  const [body, setBody] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  const left = MAX_LEN - body.length;
  return (
    <form
      class="space-y-3"
      data-composer
      onSubmit={async (e) => {
        e.preventDefault();
        if (!body.trim() || left < 0) return;
        if (await onSubmit(body.trim())) setBody('');
      }}
    >
      <label for={id} class="sr-only">
        {placeholder}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={3}
        maxLength={MAX_LEN}
        value={body}
        placeholder={placeholder}
        onInput={(e) => setBody((e.target as HTMLTextAreaElement).value)}
        class={`${field} min-h-24 resize-y`}
      />
      <div class="flex flex-wrap items-center justify-end gap-3">
        {left < 200 && <span class="mr-auto text-sm text-dim">{t.chars(left)}</span>}
        {onCancel && (
          <button type="button" class={btn} onClick={onCancel}>
            {t.cancel}
          </button>
        )}
        <button type="submit" class={primary} disabled={busy || !body.trim()}>
          {busy ? t.posting : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function Comments({ postKey, locale, privacyHref, supabaseUrl, supabaseKey }: Props) {
  const t = copy[locale];
  const [sb, setSb] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [providers, setProviders] = useState<OAuthProvider[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [load, setLoad] = useState<Load>(supabaseUrl && supabaseKey ? 'loading' : 'unavailable');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState('');
  const userId = session?.user.id ?? null;

  const fetchThread = useCallback(
    async (client: SupabaseClient) => {
      const { data, error: err } = await client.rpc('get_comments', { p_post_key: postKey });
      if (err) {
        setLoad('error');
        return;
      }
      setRows((data ?? []) as Row[]);
      setLoad('ready');
    },
    [postKey],
  );

  useEffect(() => {
    if (!supabaseUrl || !supabaseKey) return;
    let alive = true;
    let unsubscribe = () => {};
    (async () => {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const client = createClient(supabaseUrl, supabaseKey, {
          auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
        });
        if (!alive) return;
        setSb(client);
        const { data } = client.auth.onAuthStateChange((_event, s) => setSession(s));
        unsubscribe = () => data.subscription.unsubscribe();
        const { data: initial, error: authErr } = await client.auth.getSession();
        if (authErr) setError(t.errors.auth);
        setSession(initial.session);
        // Back from a sign-in redirect: drop ?code= from the address bar and return to the thread.
        const url = new URL(location.href);
        if (url.searchParams.has('code') || url.searchParams.has('error_description')) {
          if (url.searchParams.has('error_description')) setError(t.errors.auth);
          url.searchParams.delete('code');
          url.searchParams.delete('error');
          url.searchParams.delete('error_code');
          url.searchParams.delete('error_description');
          history.replaceState(history.state, '', `${url.pathname}${url.search}#discussion`);
          document.getElementById('discussion')?.scrollIntoView();
        }
        await fetchThread(client);
        try {
          const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } });
          const settings = (await res.json()) as { external?: Record<string, boolean> };
          if (alive) setProviders(oauthProviders.filter((p) => settings.external?.[p]));
        } catch {
          /* Email sign-in still works without the provider list. */
        }
      } catch {
        if (alive) setLoad('error');
      }
    })();
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [supabaseUrl, supabaseKey, fetchThread, t]);

  // Re-read the thread when the user changes, so `liked` and hidden-to-me rows are right.
  useEffect(() => {
    if (!sb) return;
    void fetchThread(sb);
    if (!userId) {
      setIsAdmin(false);
      return;
    }
    void sb
      .from('profiles')
      .select('is_admin')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data?.is_admin)));
  }, [sb, userId, fetchThread]);

  const threads = useMemo(() => buildThreads(rows), [rows]);
  const visibleCount = rows.filter((r) => !r.deleted).length;
  const me = session?.user;
  const myName =
    (me?.user_metadata?.full_name as string | undefined) ||
    (me?.user_metadata?.name as string | undefined) ||
    me?.email?.split('@')[0] ||
    '';

  const redirectTo = () => `${location.origin}${location.pathname}`;

  async function run(action: () => PromiseLike<{ error: unknown }>, after = true): Promise<boolean> {
    if (!sb) return false;
    setBusy(true);
    setError('');
    const { error: err } = await action();
    setBusy(false);
    if (err) {
      setError(errorMessage(t, err));
      return false;
    }
    if (after) await fetchThread(sb);
    return true;
  }

  async function toggleLike(row: Row) {
    if (!sb || !userId) return;
    const liked = !row.liked;
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, liked, like_count: r.like_count + (liked ? 1 : -1) } : r)));
    const { error: err } = liked
      ? await sb.from('comment_likes').insert({ comment_id: row.id })
      : await sb.from('comment_likes').delete().eq('comment_id', row.id).eq('user_id', userId);
    if (err) {
      setError(errorMessage(t, err));
      await fetchThread(sb);
    }
  }

  function renderComment(row: Row, parentId: string) {
    const mine = row.user_id === userId;
    const name = row.author_name ?? '';
    if (row.deleted) {
      return (
        <div class="flex gap-3 py-2 text-sm text-dim italic" data-comment data-deleted>
          <span aria-hidden="true" class="size-10 shrink-0 rounded-full border border-dashed border-line" />
          <p class="pt-2">{t.deleted}</p>
        </div>
      );
    }
    return (
      <article class="flex gap-3" data-comment id={`c-${row.id}`} aria-label={name}>
        <Avatar name={name} src={row.author_avatar} />
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span class="font-semibold text-ink">{name}</span>
            <time class="text-dim" dateTime={row.created_at} title={new Date(row.created_at).toLocaleString(localeMeta[locale].htmlLang)}>
              {relativeTime(t, row.created_at)}
            </time>
            {row.updated_at && <span class="text-dim">· {t.edited}</span>}
            {row.locale && row.locale !== locale && (
              <span class="rounded-full border border-line px-2 text-xs text-dim" title={`${t.writtenIn} ${localeMeta[row.locale].label}`}>
                {localeMeta[row.locale].short}
              </span>
            )}
          </p>
          {row.hidden && <p class="mt-1 text-sm text-dim">{t.hiddenNote}</p>}
          {editing === row.id ? (
            <div class="mt-2">
              <Composer
                t={t}
                id={`edit-${row.id}`}
                placeholder={t.placeholder}
                initial={row.body}
                submitLabel={t.save}
                busy={busy}
                autoFocus
                onCancel={() => setEditing(null)}
                onSubmit={async (body) => {
                  const ok = await run(() => sb!.from('comments').update({ body }).eq('id', row.id));
                  if (ok) setEditing(null);
                  return ok;
                }}
              />
            </div>
          ) : (
            <p class="mt-1 text-pretty break-words whitespace-pre-line text-ink" data-comment-body>
              {row.body}
            </p>
          )}
          <div class="-ml-3 mt-1 flex flex-wrap items-center">
            <button
              type="button"
              class={`${btn} ${row.liked ? 'text-accent' : ''}`}
              aria-pressed={row.liked}
              disabled={!userId}
              title={userId ? (row.liked ? t.unlike : t.like) : t.signInToLike}
              aria-label={`${row.liked ? t.unlike : t.like} (${t.likes(row.like_count)})`}
              onClick={() => toggleLike(row)}
              data-like
            >
              <svg viewBox="0 0 24 24" class="size-4" fill={row.liked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.5 0 5.7 3.5 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" stroke-linejoin="round" />
              </svg>
              <span class="tabular-nums" data-like-count>
                {row.like_count}
              </span>
            </button>
            {userId ? (
              <button type="button" class={btn} onClick={() => setReplyTo(replyTo === parentId ? null : parentId)} data-reply>
                {t.reply}
              </button>
            ) : (
              <a href="#discussion-signin" class={btn}>
                {t.signInToReply}
              </a>
            )}
            {mine && editing !== row.id && (
              <button type="button" class={btn} onClick={() => setEditing(row.id)} data-edit>
                {t.edit}
              </button>
            )}
            {(mine || isAdmin) &&
              (confirming === row.id ? (
                <span class="inline-flex items-center gap-1" role="group" aria-label={t.confirmDelete}>
                  <span class="px-2 text-sm text-ink">{t.confirmDelete}</span>
                  <button
                    type="button"
                    class={`${btn} text-red-700 dark:text-red-300`}
                    data-confirm-delete
                    onClick={async () => {
                      setConfirming(null);
                      await run(() => sb!.rpc('delete_comment', { comment_id: row.id }));
                    }}
                  >
                    {t.delete}
                  </button>
                  <button type="button" class={btn} onClick={() => setConfirming(null)}>
                    {t.cancel}
                  </button>
                </span>
              ) : (
                <button type="button" class={btn} onClick={() => setConfirming(row.id)} data-delete>
                  {t.delete}
                </button>
              ))}
            {isAdmin && !mine && (
              <button
                type="button"
                class={btn}
                onClick={() => run(() => sb!.rpc('set_comment_hidden', { comment_id: row.id, hide: !row.hidden }))}
              >
                {row.hidden ? t.unhide : t.hide}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <section id="discussion" class="mt-20 scroll-mt-24" aria-labelledby="discussion-title" data-discussion>
      <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="discussion-title" class="font-display text-3xl font-semibold">
          {t.title}
        </h2>
        {load === 'ready' && (
          <p class="text-sm text-muted" data-comment-count>
            {t.count(visibleCount)}
          </p>
        )}
      </div>
      <p class="mt-3 max-w-2xl text-pretty text-muted">{t.lead}</p>

      <div class="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6" id="discussion-signin">
        {load === 'unavailable' ? (
          <p class="text-muted">{t.unavailable}</p>
        ) : me ? (
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <span data-signed-in>{t.signedInAs(myName)}</span>
              <button type="button" class={btn} onClick={() => sb?.auth.signOut()} data-sign-out>
                {t.signOut}
              </button>
            </div>
            <Composer t={t} id="new-comment" placeholder={t.placeholder} submitLabel={t.post} busy={busy} onSubmit={(body) => run(() => sb!.from('comments').insert({ post_key: postKey, body, locale }))} />
          </div>
        ) : (
          <div data-signin>
            <h3 class="font-display text-lg font-semibold">{t.signInTitle}</h3>
            <p class="mt-1 text-pretty text-muted">{t.signInLead}</p>
            {providers.length > 0 && (
              <div class="mt-5 flex flex-wrap gap-3">
                {providers.map((p) => (
                  <button
                    type="button"
                    class="inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-accent"
                    data-provider={p}
                    onClick={async () => {
                      const { error: err } = await sb!.auth.signInWithOAuth({ provider: p, options: { redirectTo: redirectTo() } });
                      if (err) setError(t.errors.auth);
                    }}
                  >
                    {t.providers[p]}
                  </button>
                ))}
              </div>
            )}
            {emailSent ? (
              <p class="mt-5 text-ink" role="status" data-email-sent>
                {t.emailSent(emailSent)}
              </p>
            ) : (
              <form
                class="mt-5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!sb || !email) return;
                  setBusy(true);
                  setError('');
                  const { error: err } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
                  setBusy(false);
                  if (err) setError(errorMessage(t, err));
                  else setEmailSent(email);
                }}
              >
                <label for="comment-email" class="text-sm font-medium text-ink">
                  {providers.length > 0 ? t.emailLabel : t.emailOnlyLabel}
                </label>
                <div class="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id="comment-email"
                    type="email"
                    required
                    autocomplete="email"
                    value={email}
                    placeholder={t.emailPlaceholder}
                    onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
                    class={`${field} sm:max-w-sm`}
                  />
                  <button type="submit" class={primary} disabled={busy}>
                    {t.emailSubmit}
                  </button>
                </div>
              </form>
            )}
            <p class="mt-4 text-sm text-dim">
              {t.consent}{' '}
              <a href={privacyHref} class="underline underline-offset-4 hover:text-ink">
                {t.privacyLink}
              </a>
              .
            </p>
          </div>
        )}
        {error && (
          <p class="mt-4 text-sm text-red-700 dark:text-red-300" role="alert" data-comment-error>
            {error}
          </p>
        )}
      </div>

      <div class="mt-8" aria-live="polite" aria-busy={load === 'loading'}>
        {load === 'loading' && <p class="text-muted">{t.loading}</p>}
        {load === 'error' && (
          <p class="text-muted">
            {t.loadError}{' '}
            <button type="button" class="text-accent underline underline-offset-4" onClick={() => sb && (setLoad('loading'), fetchThread(sb))}>
              {t.retry}
            </button>
          </p>
        )}
        {load === 'ready' && threads.length === 0 && <p class="text-muted" data-comments-empty>{t.empty}</p>}
        {load === 'ready' && threads.length > 0 && (
          <ol class="divide-y divide-line border-y border-line" data-thread-list>
            {threads.map((th) => (
              <li class="py-6" data-thread>
                {renderComment(th, th.id)}
                {(th.replies.length > 0 || replyTo === th.id) && (
                  <ol class="mt-4 space-y-5 border-l-2 border-line pl-4 sm:ml-5 sm:pl-6" data-replies>
                    {th.replies.map((r) => (
                      <li>{renderComment(r, th.id)}</li>
                    ))}
                    {replyTo === th.id && userId && (
                      <li>
                        <Composer
                          t={t}
                          id={`reply-${th.id}`}
                          placeholder={t.replyPlaceholder(th.author_name ?? '')}
                          submitLabel={t.reply}
                          busy={busy}
                          autoFocus
                          onCancel={() => setReplyTo(null)}
                          onSubmit={async (body) => {
                            const ok = await run(() => sb!.from('comments').insert({ post_key: postKey, parent_id: th.id, body, locale }));
                            if (ok) setReplyTo(null);
                            return ok;
                          }}
                        />
                      </li>
                    )}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
