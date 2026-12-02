import type { Locale } from '../../i18n/config';
import { localeMeta, locales } from '../../i18n/config';
import { contact } from '../../i18n/contact';
import { pathFor } from '../../i18n/routes';
import { servicesShared } from '../../i18n/services';
import { ui } from '../../i18n/ui';
import { site } from '../../site';

const abs = (path: string) => new URL(path, site.url).href;

/** ContactPage pointing at the Organization, with its email/phone ContactPoint, plus breadcrumbs. */
export function contactSchema(locale: Locale) {
  const url = abs(pathFor('contact', locale));
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      '@id': `${url}#page`,
      url,
      name: ui[locale].pages.contact.title,
      description: contact[locale].lead,
      inLanguage: localeMeta[locale].htmlLang,
      mainEntity: {
        '@type': 'ProfessionalService',
        '@id': `${site.url}/#organization`,
        name: site.name,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: site.email,
          telephone: site.legal.phone.replace(/\s/g, ''),
          availableLanguage: [...locales],
          areaServed: [...site.areaServed],
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) },
        { name: ui[locale].nav.contact, path: pathFor('contact', locale) },
      ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) })),
    },
  ];
}
