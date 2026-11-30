import type { Locale } from '../../i18n/config';
import { pathFor } from '../../i18n/routes';
import { ui } from '../../i18n/ui';
import {
  serviceIds,
  servicePath,
  servicePrices,
  services,
  servicesShared,
  type ServiceId,
} from '../../i18n/services';
import { site } from '../../site';

const abs = (path: string) => new URL(path, site.url).href;
const orgRef = { '@id': `${site.url}/#organization` };

/** schema.org unit codes (UN/CEFACT) so assistants can read "per month / per hour". */
const unitCode = { project: undefined, audit: undefined, workflow: undefined, month: 'MON', hour: 'HUR' } as const;

function breadcrumb(locale: Locale, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: servicesShared[locale].breadcrumbHome, path: pathFor('home', locale) }, ...trail].map(
      (item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path) }),
    ),
  };
}

function offer(id: ServiceId, locale: Locale) {
  const { amount, unit } = servicePrices[id];
  const p = servicesShared[locale].price;
  return {
    '@type': 'Offer',
    url: abs(servicePath(id, locale)),
    priceCurrency: 'CHF',
    description: `${p.note} ${p.vat}.`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      minPrice: amount,
      priceCurrency: 'CHF',
      valueAddedTaxIncluded: false,
      unitText: p.units[unit],
      ...(unitCode[unit] ? { unitCode: unitCode[unit] } : {}),
    },
  };
}

function service(id: ServiceId, locale: Locale) {
  const c = services[locale][id];
  return {
    '@type': 'Service',
    '@id': `${abs(servicePath(id, locale))}#service`,
    name: c.name,
    description: c.answer,
    url: abs(servicePath(id, locale)),
    serviceType: c.name,
    provider: orgRef,
    areaServed: site.areaServed.map((country) => ({ '@type': 'Country', name: country })),
    availableLanguage: ['en', 'de', 'es'],
    offers: offer(id, locale),
  };
}

export function servicesOverviewSchema(locale: Locale) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: ui[locale].pages.services.title,
      itemListElement: serviceIds.map((id, i) => ({ '@type': 'ListItem', position: i + 1, item: service(id, locale) })),
    },
    breadcrumb(locale, [{ name: ui[locale].nav.services, path: pathFor('services', locale) }]),
  ];
}

export function serviceDetailSchema(id: ServiceId, locale: Locale) {
  const c = services[locale][id];
  return [
    { '@context': 'https://schema.org', ...service(id, locale) },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    breadcrumb(locale, [
      { name: ui[locale].nav.services, path: pathFor('services', locale) },
      { name: c.name, path: servicePath(id, locale) },
    ]),
  ];
}
