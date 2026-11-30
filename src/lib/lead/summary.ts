import type { Locale } from '../../i18n/config';
import { wizard } from '../../i18n/wizard';
import type { LeadDraft, Step } from './schema';

export type SummarySection = { step: Exclude<Step, 'summary'>; rows: [label: string, value: string][] };

/** Human-readable brief in a given language — used by the review step and both emails. */
export function summarize(lead: LeadDraft, locale: Locale): SummarySection[] {
  const t = wizard[locale];
  const o = t.options;
  const f = t.fields;
  const d = lead.details ?? {};
  const services = lead.services ?? [];
  const list = <K extends string>(labels: Record<K, string>, values?: K[]) =>
    values?.length ? values.map((v) => labels[v]).join(', ') : '';
  const pick = <K extends string>(labels: Record<K, string>, value?: K) => (value ? labels[value] : '');

  const details: [string, string][] = [];
  if (services.includes('web')) {
    details.push(
      [f.webType, pick(o.webType, d.webType)],
      [f.webPages, pick(o.webPages, d.webPages)],
      [f.webFeatures, list(o.webFeatures, d.webFeatures)],
    );
  }
  if (services.includes('seo') || services.includes('geo')) {
    details.push([f.siteUrl, d.siteUrl ?? ''], [f.markets, d.markets ?? ''], [f.competitors, d.competitors ?? '']);
  }
  if (services.includes('ai')) details.push([f.aiProcesses, d.aiProcesses ?? ''], [f.aiTools, d.aiTools ?? '']);
  if (services.includes('marketing')) {
    details.push([f.mktChannels, list(o.mktChannels, d.mktChannels)], [f.mktSpend, pick(o.mktSpend, d.mktSpend)]);
  }
  if (services.includes('consulting')) details.push([f.consultingTopic, d.consultingTopic ?? '']);

  const sections: SummarySection[] = [
    { step: 'needs', rows: [[f.services, services.map((s) => t.services[s].label).join(', ')]] },
    { step: 'details', rows: details },
    {
      step: 'company',
      rows: [
        [f.company, lead.company ?? ''],
        [f.website, lead.website ?? ''],
        [f.industry, lead.industry ?? ''],
        [f.size, pick(o.size, lead.size)],
        [f.country, pick(o.country, lead.country)],
      ],
    },
    { step: 'timeline', rows: [[f.timeline, pick(o.timeline, lead.timeline)]] },
    { step: 'budget', rows: [[f.budget, pick(o.budget, lead.budget)]] },
    {
      step: 'contact',
      rows: [
        [f.name, lead.name ?? ''],
        [f.email, lead.email ?? ''],
        [f.phone, lead.phone ?? ''],
        [f.language, pick(o.language, lead.language)],
        [f.channel, pick(o.channel, lead.channel)],
        [f.message, lead.message ?? ''],
      ],
    },
  ];
  return sections.map((s) => ({ ...s, rows: s.rows.filter(([, v]) => v.trim() !== '') }));
}
