import type { Locale } from '../../i18n/config';
import { localeMeta } from '../../i18n/config';
import { insights } from '../../i18n/insights';
import { pathFor } from '../../i18n/routes';
import { servicePath, services, servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { site } from '../../site';
import { isoDate, postLocale, postPath, type Post } from '../insights';
import { founderId } from './about';

const abs = (path: string) => new URL(path, site.url).href;
const orgRef = { '@id': `${site.url}/#organization` };

function breadcrumb(locale: Locale, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) }, ...trail].map(
      (item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) }),
    ),
  };
}

const blogId = (locale: Locale) => `${abs(pathFor('blog', locale))}#blog`;

function postingSummary(post: Post) {
  return {
    '@type': 'BlogPosting',
    '@id': `${abs(postPath(post))}#article`,
    headline: post.data.title,
    url: abs(postPath(post)),
    datePublished: isoDate(post.data.publishedAt),
    dateModified: isoDate(post.data.updatedAt ?? post.data.publishedAt),
    author: { '@id': founderId },
  };
}

/** Blog with its posts, plus breadcrumbs. */
export function insightsIndexSchema(locale: Locale, posts: Post[]) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': blogId(locale),
      name: `${site.name} ${ui[locale].nav.blog}`,
      description: ui[locale].pages.blog.description,
      url: abs(pathFor('blog', locale)),
      inLanguage: localeMeta[locale].htmlLang,
      publisher: orgRef,
      blogPost: posts.map(postingSummary),
    },
    breadcrumb(locale, [{ name: ui[locale].nav.blog, path: pathFor('blog', locale) }]),
  ];
}

/**
 * BlogPosting (with the answer-first summary as `abstract`), FAQPage and breadcrumbs.
 * `image` is the absolute URL of the optimized cover; `words` the body word count.
 */
export function articleSchema(post: Post, image: string, words: number) {
  const locale = postLocale(post);
  const d = post.data;
  const url = abs(postPath(post));
  return [
    {
      '@context': 'https://schema.org',
      ...postingSummary(post),
      name: d.title,
      description: d.description,
      abstract: d.answer,
      image: { '@type': 'ImageObject', url: image, width: 1200, height: 675, caption: d.coverAlt },
      inLanguage: localeMeta[locale].htmlLang,
      articleSection: insights[locale].categories[d.category],
      keywords: [insights[locale].categories[d.category], ...d.services.map((s) => services[locale][s].name)].join(', '),
      wordCount: words,
      author: {
        '@type': 'Person',
        '@id': founderId,
        name: site.founder,
        url: abs(pathFor('about', locale)),
      },
      publisher: orgRef,
      isPartOf: { '@id': blogId(locale) },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      about: d.services.map((s) => ({ '@type': 'Service', name: services[locale][s].name, url: abs(servicePath(s, locale)) })),
      ...(d.sources.length
        ? { citation: d.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: s.publisher })) }
        : {}),
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['[data-answer]', 'h1'] },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: localeMeta[locale].htmlLang,
      mainEntity: d.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    breadcrumb(locale, [
      { name: ui[locale].nav.blog, path: pathFor('blog', locale) },
      { name: d.title, path: postPath(post) },
    ]),
  ];
}
