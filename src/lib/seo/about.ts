import type { Locale } from '../../i18n/config';
import { localeMeta, locales } from '../../i18n/config';
import { pathFor } from '../../i18n/routes';
import { servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { about, founderProfiles } from '../../i18n/about';
import { site } from '../../site';

const abs = (path: string) => new URL(path, site.url).href;
export const founderId = `${site.url}/#founder`;

/** AboutPage whose main entity is the founder (E-E-A-T anchor), plus breadcrumbs. `image` is an absolute URL. */
export function aboutSchema(locale: Locale, image: string) {
  const a = about[locale];
  const url = abs(pathFor('about', locale));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      '@id': `${url}#page`,
      url,
      name: ui[locale].pages.about.title,
      description: a.lead,
      inLanguage: localeMeta[locale].htmlLang,
      about: { '@id': `${site.url}/#organization` },
      mainEntity: {
        '@type': 'Person',
        '@id': founderId,
        name: a.founder.name,
        jobTitle: a.jobTitle,
        image,
        url,
        worksFor: { '@id': `${site.url}/#organization` },
        alumniOf: { '@type': 'Organization', name: 'Telefónica' },
        knowsLanguage: [...locales],
        knowsAbout: ['Computer engineering', 'Web development', 'Search engine optimization', 'Generative engine optimization', 'Digital marketing', 'Business administration', 'AI automation'],
        hasCredential: [
          { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'Degree in Computer Engineering' },
          {
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: 'degree',
            name: 'MBA, specialized in Digital Marketing',
          },
        ],
        sameAs: Object.values(founderProfiles),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) },
        { name: ui[locale].nav.about, path: pathFor('about', locale) },
      ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) })),
    },
  ];
}
