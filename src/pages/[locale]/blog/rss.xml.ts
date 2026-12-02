import type { APIRoute, GetStaticPaths } from 'astro';
import { localeMeta, locales, type Locale } from '../../../i18n/config';
import { insights } from '../../../i18n/insights';
import { pathFor } from '../../../i18n/routes';
import { ui } from '../../../i18n/ui';
import { getPosts, postPath } from '../../../lib/insights';
import { site } from '../../../site';

/** RSS 2.0 feed per locale: /en/blog/rss.xml (PRD §7.4). */
export const getStaticPaths = (() => locales.map((locale) => ({ params: { locale } }))) satisfies GetStaticPaths;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ params }) => {
  const locale = params.locale as Locale;
  const posts = await getPosts(locale);
  const home = new URL(pathFor('blog', locale), site.url).href;
  const self = new URL(`${pathFor('blog', locale)}rss.xml`, site.url).href;
  const items = posts
    .map((p) => {
      const url = new URL(postPath(p), site.url).href;
      return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.data.answer)}</description>
      <category>${esc(insights[locale].categories[p.data.category])}</category>
      <pubDate>${p.data.publishedAt.toUTCString()}</pubDate>
      <dc:creator>${esc(site.founder)}</dc:creator>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`${site.name} ${ui[locale].nav.blog}`)}</title>
    <link>${home}</link>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
    <description>${esc(ui[locale].pages.blog.description)}</description>
    <language>${localeMeta[locale].htmlLang}</language>
    ${posts[0] ? `<lastBuildDate>${(posts[0].data.updatedAt ?? posts[0].data.publishedAt).toUTCString()}</lastBuildDate>` : ''}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
