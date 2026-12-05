import type { Locale } from '../../i18n/config';
import { localeMeta } from '../../i18n/config';
import { faq, faqPlain } from '../../i18n/faq';
import { pathFor } from '../../i18n/routes';
import { servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { site } from '../../site';

const abs = (path: string) => new URL(path, site.url).href;

/** FAQPage with every question on the page (answers as plain text), plus breadcrumbs. */
export function faqSchema(locale: Locale) {
  const url = abs(pathFor('faq', locale));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#page`,
      url,
      name: ui[locale].pages.faq.title,
      description: ui[locale].pages.faq.description,
      inLanguage: localeMeta[locale].htmlLang,
      about: { '@id': `${site.url}/#organization` },
      publisher: { '@id': `${site.url}/#organization` },
      mainEntity: faq[locale].sections.flatMap((s) =>
        s.items.map((i) => ({
          '@type': 'Question',
          '@id': `${url}#${i.id}`,
          name: i.q,
          acceptedAnswer: { '@type': 'Answer', text: faqPlain(i.a) },
        })),
      ),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) },
        { name: ui[locale].pages.faq.heading, path: pathFor('faq', locale) },
      ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) })),
    },
  ];
}
