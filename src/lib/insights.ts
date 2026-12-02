import { getCollection, type CollectionEntry } from 'astro:content';
import { isLocale, type Locale } from '../i18n/config';
import { pathFor } from '../i18n/routes';
import type { ServiceId } from '../i18n/services';

export type Post = CollectionEntry<'blog'>;

/** `en/what-is-geo` → locale `en`, slug `what-is-geo`. */
export function postLocale(post: Post): Locale {
  const locale = post.id.split('/')[0];
  if (!isLocale(locale)) throw new Error(`Insight ${post.id} is not inside a locale folder`);
  return locale;
}

export const postSlug = (post: Post): string => post.id.split('/').slice(1).join('/');

export const postPath = (post: Post): string => `${pathFor('blog', postLocale(post))}${postSlug(post)}/`;

/** Published articles, newest first. Drafts only show up in `astro dev`. */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || b.data.priority - a.data.priority,
  );
}

export async function getPosts(locale: Locale): Promise<Post[]> {
  return (await getAllPosts()).filter((p) => postLocale(p) === locale);
}

/** URL of every existing translation of an article; missing locales are simply absent (no hreflang). */
export function postAlternates(post: Post, all: Post[]): Partial<Record<Locale, string>> {
  return Object.fromEntries(
    all.filter((p) => p.data.key === post.data.key).map((p) => [postLocale(p), postPath(p)]),
  ) as Partial<Record<Locale, string>>;
}

/** Whole minutes at 220 words per minute, never less than one. */
export function readingMinutes(post: Post): number {
  const text = (post.body ?? '').replace(/<[^>]+>|import .+ from .+;|[#*_`>|-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length + post.data.answer.split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/** Same topic first, then shared services, then newest. */
export function relatedPosts(post: Post, sameLocale: Post[], limit = 3): Post[] {
  const score = (p: Post) =>
    (p.data.category === post.data.category ? 4 : 0) +
    p.data.services.filter((s) => post.data.services.includes(s)).length;
  return sameLocale
    .filter((p) => p.data.key !== post.data.key)
    .map((p, i) => ({ p, s: score(p), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function postsForService(service: ServiceId, locale: Locale, limit = 3): Promise<Post[]> {
  return (await getPosts(locale)).filter((p) => p.data.services.includes(service)).slice(0, limit);
}

export function formatDate(date: Date, locale: Locale): string {
  const tag = { en: 'en-GB', de: 'de-CH', es: 'es-ES' }[locale];
  return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

