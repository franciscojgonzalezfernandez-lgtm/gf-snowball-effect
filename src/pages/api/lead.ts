import type { APIRoute } from 'astro';
import { agencyMail, autoReplyMail, mailConfig, sendMail } from '../../lib/lead/email';
import { leadSchema } from '../../lib/lead/schema';
import { scoreLead } from '../../lib/lead/score';
import { site } from '../../site';

/** Project wizard submissions (PRD §7.6) → Vercel Function. */
export const prerender = false;

/** Anything faster than this is a bot filling the form programmatically. */
const MIN_FILL_MS = 5_000;
const RATE_WINDOW_MS = 10 * 60_000;
const RATE_MAX = 5;

/** Best-effort per-instance limiter (Fluid Compute reuses instances). Turnstile/BotID come on top. */
const hits = new Map<string, number[]>();

function rateLimited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > RATE_MAX;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const newLeadId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const now = Date.now();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  if (rateLimited(ip, now)) return json({ error: 'rate_limited' }, 429);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'invalid' }, 400);
  }

  // Honeypot: humans never see the `fax` field. Pretend success so bots learn nothing.
  if (typeof body.fax === 'string' && body.fax.trim() !== '') return json({ ok: true, id: newLeadId() });

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: 'invalid', fields: [...new Set(parsed.error.issues.map((i) => i.path.join('.')))] }, 400);
  }
  const lead = parsed.data;
  if (now - lead.startedAt < MIN_FILL_MS || lead.startedAt > now + 60_000) return json({ error: 'invalid' }, 400);

  const id = newLeadId();
  const { score, tag } = scoreLead(lead);

  const config = mailConfig();
  if (!config) {
    if (import.meta.env.DEV) {
      console.info(`[lead] ${id} ${tag} (${score}) — email not configured, not sent`, lead);
      return json({ ok: true, id });
    }
    console.error('[lead] RESEND_API_KEY / LEAD_TO_EMAIL missing — lead not delivered', { id, tag });
    return json({ error: 'not_configured' }, 503);
  }

  try {
    await sendMail(config, agencyMail(lead, { id, tag, score }, config.to));
  } catch (err) {
    console.error('[lead] agency email failed', id, err);
    return json({ error: 'send_failed' }, 502);
  }
  // The brief reached us; a failed auto-reply must not fail the submission.
  try {
    await sendMail(config, autoReplyMail(lead, { id }, site.calendlyUrl));
  } catch (err) {
    console.error('[lead] auto-reply failed', id, err);
  }

  return json({ ok: true, id });
};
