import type { Lead, ServiceId } from './schema';

/**
 * Lead score (PRD §7.6): budget fit × timeline × service count × completeness → 0–100.
 * Computed server-side only; the tag goes into the agency email subject.
 */

/**
 * Rough minimum budget (CHF) per service, used only to judge budget fit — never shown.
 * TODO(T-2): replace with the researched "from CHF X" prices once they exist.
 */
export const serviceMinBudget: Record<ServiceId, number> = {
  web: 5000,
  seo: 2500,
  geo: 2500,
  marketing: 2000,
  ai: 4000,
  consulting: 1500,
};

/** Upper bound (CHF) of each budget range. `unsure` is scored as neutral. */
const budgetCeiling = { lt5k: 5000, '5k-15k': 15000, '15k-30k': 30000, '30k-60k': 60000, gt60k: 120000 } as const;

const timelinePoints = { asap: 25, '1-3m': 20, '3-6m': 10, exploring: 0 } as const;

export type LeadTag = 'HOT' | 'WARM' | 'COLD';

export function scoreLead(lead: Lead): { score: number; tag: LeadTag } {
  // Budget fit (0–40): how well the range covers the combined minimum of the selected services.
  const needed = lead.services.reduce((sum, s) => sum + serviceMinBudget[s], 0);
  let budget = 15;
  if (lead.budget !== 'unsure') {
    const ratio = budgetCeiling[lead.budget] / needed;
    budget = ratio >= 2 ? 40 : ratio >= 1 ? 30 : ratio >= 0.6 ? 15 : 5;
  }

  // Urgency (0–25).
  const timeline = timelinePoints[lead.timeline];

  // Scope (0–15): more services, bigger engagement.
  const scope = Math.min(lead.services.length, 3) * 5;

  // Completeness (0–20): the more context, the more serious the lead.
  const detailsFilled = Object.values(lead.details ?? {}).filter((v) =>
    Array.isArray(v) ? v.length > 0 : Boolean(v),
  ).length;
  const completeness =
    (lead.website ? 4 : 0) +
    (lead.phone ? 4 : 0) +
    ((lead.message?.length ?? 0) >= 40 ? 6 : 0) +
    Math.min(detailsFilled, 3) * 2;

  const score = Math.min(100, budget + timeline + scope + completeness);
  return { score, tag: score >= 70 ? 'HOT' : score >= 40 ? 'WARM' : 'COLD' };
}
