import { z } from 'astro/zod';
import { locales } from '../../i18n/config';

/**
 * Shared lead schema (PRD §7.6) — the wizard validates each step on the client with
 * the step schemas, and `/api/lead` validates the whole payload with `leadSchema`.
 */

export const serviceIds = ['web', 'seo', 'geo', 'marketing', 'ai', 'consulting'] as const;
export type ServiceId = (typeof serviceIds)[number];

/** `?service=` accepts the id or any localized service slug (PRD §5). */
export const serviceSlugs: Record<ServiceId, string[]> = {
  web: ['web-development', 'webentwicklung', 'desarrollo-web'],
  seo: ['seo'],
  geo: ['geo'],
  marketing: ['digital-marketing', 'online-marketing', 'marketing-digital'],
  ai: ['ai-automation', 'ki-automatisierung', 'automatizacion-ia'],
  consulting: ['it-consulting', 'it-beratung', 'consultoria-it'],
};

export function serviceFromParam(value: string | null): ServiceId | undefined {
  if (!value) return undefined;
  const v = value.toLowerCase();
  return serviceIds.find((id) => id === v || serviceSlugs[id].includes(v));
}

export const webTypes = ['new', 'redesign'] as const;
export const webPageRanges = ['1-5', '6-15', '16+'] as const;
export const webFeatures = ['i18n', 'booking', 'shop', 'blog', 'cms', 'accounts'] as const;
export const marketingChannels = ['search-ads', 'social-ads', 'social-organic', 'email', 'analytics', 'cro'] as const;
export const marketingSpend = ['none', 'lt1k', '1k-5k', '5k-20k', 'gt20k'] as const;
export const companySizes = ['1', '2-10', '11-50', '51-250', '250+'] as const;
export const countries = ['CH', 'DE', 'AT', 'ES', 'other'] as const;
export const timelines = ['asap', '1-3m', '3-6m', 'exploring'] as const;
export const budgets = ['lt5k', '5k-15k', '15k-30k', '30k-60k', 'gt60k', 'unsure'] as const;
export const contactChannels = ['email', 'phone', 'video'] as const;

const text = (max: number) => z.string().trim().max(max);

export const needsSchema = z.object({
  services: z.array(z.enum(serviceIds)).min(1).max(serviceIds.length),
});

export const detailsSchema = z.object({
  details: z
    .object({
      webType: z.enum(webTypes).optional(),
      webPages: z.enum(webPageRanges).optional(),
      webFeatures: z.array(z.enum(webFeatures)).max(webFeatures.length).optional(),
      siteUrl: text(300).optional(),
      markets: text(300).optional(),
      competitors: text(500).optional(),
      aiProcesses: text(1500).optional(),
      aiTools: text(300).optional(),
      mktChannels: z.array(z.enum(marketingChannels)).max(marketingChannels.length).optional(),
      mktSpend: z.enum(marketingSpend).optional(),
      consultingTopic: text(1500).optional(),
    })
    .default({}),
});

export const companySchema = z.object({
  company: text(200).min(1),
  website: text(300).optional(),
  industry: text(200).optional(),
  size: z.enum(companySizes),
  country: z.enum(countries),
});

export const timelineSchema = z.object({ timeline: z.enum(timelines) });
export const budgetSchema = z.object({ budget: z.enum(budgets) });

export const contactSchema = z.object({
  name: text(200).min(1),
  email: z.email().max(254),
  phone: text(40).optional(),
  language: z.enum(locales),
  channel: z.enum(contactChannels),
  message: text(3000).optional(),
  consent: z.literal(true),
});

/** Cross-field rule: the web branch needs at least "new vs redesign". */
function requireWebType(
  data: { services?: ServiceId[]; details?: { webType?: string } },
  ctx: z.RefinementCtx,
) {
  if (data.services?.includes('web') && !data.details?.webType) {
    ctx.addIssue({ code: 'custom', path: ['details', 'webType'], message: 'required' });
  }
}

export const leadSchema = z
  .object({
    ...needsSchema.shape,
    ...detailsSchema.shape,
    ...companySchema.shape,
    ...timelineSchema.shape,
    ...budgetSchema.shape,
    ...contactSchema.shape,
    locale: z.enum(locales),
    /** Client timestamp (ms) when the wizard was opened — time-to-submit check. */
    startedAt: z.number().int().positive(),
  })
  .superRefine(requireWebType);

export type Lead = z.infer<typeof leadSchema>;
export type LeadDraft = Partial<Omit<Lead, 'details' | 'consent'>> & {
  details: NonNullable<Lead['details']>;
  consent?: boolean;
};

/** Wizard steps, in order. `summary` has no fields of its own. */
export const steps = ['needs', 'details', 'company', 'timeline', 'budget', 'contact', 'summary'] as const;
export type Step = (typeof steps)[number];

const stepSchemas: Record<Exclude<Step, 'summary'>, z.ZodType> = {
  needs: needsSchema,
  details: detailsSchema.extend({ services: needsSchema.shape.services }).superRefine(requireWebType),
  company: companySchema,
  timeline: timelineSchema,
  budget: budgetSchema,
  contact: contactSchema,
};

/** Field-path → error map for one step (empty when valid). Paths are dot-joined, e.g. `details.webType`. */
export function validateStep(step: Step, draft: LeadDraft): Record<string, string> {
  if (step === 'summary') return validateLead(draft);
  return issuesToErrors(stepSchemas[step].safeParse(draft));
}

export function validateLead(draft: unknown): Record<string, string> {
  return issuesToErrors(leadSchema.safeParse(draft));
}

function issuesToErrors(result: { success: boolean; error?: z.ZodError }): Record<string, string> {
  if (result.success || !result.error) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.');
    errors[key] ??= issue.code;
  }
  return errors;
}
