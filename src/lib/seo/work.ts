import type { Locale } from '../../i18n/config';
import { localeMeta } from '../../i18n/config';
import { pathFor } from '../../i18n/routes';
import { servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { projectIds, projectMeta, projectPath, projects, type ProjectId } from '../../i18n/work';
import { site } from '../../site';

const abs = (path: string) => new URL(path, site.url).href;
const orgRef = { '@id': `${site.url}/#organization` };

function creativeWork(id: ProjectId, locale: Locale, image?: string) {
  const meta = projectMeta[id];
  const c = projects[locale][id];
  return {
    '@type': 'CreativeWork',
    '@id': `${abs(projectPath(id, locale))}#work`,
    name: meta.name,
    headline: c.title,
    description: c.summary,
    url: abs(projectPath(id, locale)),
    about: c.industry,
    creator: orgRef,
    dateCreated: meta.year.slice(0, 4),
    inLanguage: localeMeta[locale].htmlLang,
    keywords: meta.stack.join(', '),
    ...(image ? { image } : {}),
    sameAs: [meta.url, ...(meta.repo ? [meta.repo] : [])],
  };
}

function breadcrumb(locale: Locale, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) }, ...trail].map(
      (item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) }),
    ),
  };
}

export function workOverviewSchema(locale: Locale) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: ui[locale].pages.work.title,
      itemListElement: projectIds.map((id, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: creativeWork(id, locale),
      })),
    },
    breadcrumb(locale, [{ name: ui[locale].nav.work, path: pathFor('work', locale) }]),
  ];
}

/** `image` is the absolute URL of the optimized cover, when the project has one. */
export function caseStudySchema(id: ProjectId, locale: Locale, image?: string) {
  return [
    { '@context': 'https://schema.org', ...creativeWork(id, locale, image) },
    breadcrumb(locale, [
      { name: ui[locale].nav.work, path: pathFor('work', locale) },
      { name: projectMeta[id].name, path: projectPath(id, locale) },
    ]),
  ];
}

