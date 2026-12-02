import type { Locale } from '../../i18n/config';
import { localeMeta, locales } from '../../i18n/config';
import { pathFor } from '../../i18n/routes';
import { servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { about, certifications, founderProfiles, schools } from '../../i18n/about';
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
        alumniOf: Object.values(schools).map((sc) => ({ '@type': 'CollegeOrUniversity', name: sc.name, url: sc.url })),
        knowsLanguage: [...locales],
        knowsAbout: ['Computer engineering', 'Web development', 'Search engine optimization', 'Generative engine optimization', 'Digital marketing', 'Business administration', 'AI automation'],
        hasCredential: [
          {
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: 'degree',
            name: "Bachelor's in Computer Engineering",
            dateCreated: schools.degree.year,
            recognizedBy: { '@type': 'CollegeOrUniversity', name: schools.degree.name },
          },
          {
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: 'degree',
            name: 'MBA, specialized in Digital Marketing',
            dateCreated: schools.mba.year,
            recognizedBy: { '@type': 'CollegeOrUniversity', name: schools.mba.name },
          },
          ...certifications.map((c) => ({
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: 'certificate',
            name: c.name,
            dateCreated: c.year,
            recognizedBy: { '@type': 'Organization', name: c.issuer },
          })),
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
