import { getSecret } from 'astro:env/server';
import type { Locale } from '../../i18n/config';
import { wizard } from '../../i18n/wizard';
import { site } from '../../site';
import type { Lead } from './schema';
import type { LeadTag } from './score';
import { summarize, type SummarySection } from './summary';

/** Transactional email via the Resend REST API (PRD §12). Configured through Vercel env vars. */

export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

export type MailConfig = { apiKey: string; from: string; to: string };

/** Reads `.env` locally and Vercel env vars at runtime (astro:env, see astro.config.mjs). */
export function mailConfig(): MailConfig | null {
  const apiKey = getSecret('RESEND_API_KEY');
  const to = getSecret('LEAD_TO_EMAIL');
  if (!apiKey || !to) return null;
  return { apiKey, to, from: getSecret('LEAD_FROM_EMAIL') || `${site.name} <${site.email}>` };
}

export async function sendMail(config: MailConfig, mail: Mail): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from,
      to: [mail.to],
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function sectionsText(locale: Locale, sections: SummarySection[]): string {
  const t = wizard[locale];
  return sections
    .filter((s) => s.rows.length)
    .map((s) => `## ${t.steps[s.step].title}\n${s.rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`)
    .join('\n\n');
}

function sectionsHtml(locale: Locale, sections: SummarySection[]): string {
  const t = wizard[locale];
  return sections
    .filter((s) => s.rows.length)
    .map(
      (s) =>
        `<h3 style="margin:24px 0 8px;font-size:15px">${escape(t.steps[s.step].title)}</h3>` +
        `<table style="border-collapse:collapse;width:100%">${s.rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:4px 12px 4px 0;color:#5b6b85;vertical-align:top;width:40%">${escape(k)}</td>` +
              `<td style="padding:4px 0;white-space:pre-wrap">${escape(v)}</td></tr>`,
          )
          .join('')}</table>`,
    )
    .join('');
}

const wrapHtml = (body: string) =>
  `<!doctype html><html><body style="margin:0;padding:24px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#0a1a3a;line-height:1.5">` +
  `<div style="max-width:600px;margin:0 auto">${body}</div></body></html>`;

/** Structured brief for the agency inbox — always in English, tag first in the subject for triage. */
export function agencyMail(lead: Lead, meta: { id: string; tag: LeadTag; score: number }, to: string): Mail {
  const sections = summarize(lead, 'en');
  const subject = `[${meta.tag}] New lead ${meta.id}: ${lead.company} (${lead.services.join(', ')})`;
  const header = `Lead ${meta.id} · score ${meta.score}/100 (${meta.tag}) · submitted in ${lead.locale.toUpperCase()}`;
  return {
    to,
    replyTo: lead.email,
    subject,
    text: `${header}\n\n${sectionsText('en', sections)}\n`,
    html: wrapHtml(`<p style="color:#5b6b85;font-size:13px">${escape(header)}</p>${sectionsHtml('en', sections)}`),
  };
}

/** Localized auto-reply to the prospect, in their preferred language. */
export function autoReplyMail(lead: Lead, meta: { id: string }, calendlyUrl: string): Mail {
  const locale = lead.language;
  const t = wizard[locale];
  const sections = summarize(lead, locale);
  const greeting = t.email.greeting.replace('{name}', lead.name);
  const booking = calendlyUrl ? `${t.success.book}: ${calendlyUrl}` : '';
  const text = [
    greeting,
    '',
    t.email.intro,
    '',
    sectionsText(locale, sections),
    '',
    t.email.outro,
    booking,
    '',
    `${t.success.reference}: ${meta.id}`,
    t.email.signoff,
  ].join('\n');
  const html = wrapHtml(
    `<p>${escape(greeting)}</p><p>${escape(t.email.intro)}</p>${sectionsHtml(locale, sections)}` +
      `<p style="margin-top:24px">${escape(t.email.outro)}</p>` +
      (calendlyUrl
        ? `<p><a href="${escape(calendlyUrl)}" style="display:inline-block;padding:12px 20px;background:#2f7bff;color:#fff;border-radius:999px;text-decoration:none">${escape(t.success.book)}</a></p>`
        : '') +
      `<p style="color:#5b6b85;font-size:13px">${escape(t.success.reference)}: ${escape(meta.id)}<br>${escape(t.email.signoff)}</p>`,
  );
  return { to: lead.email, subject: t.email.subject, text, html };
}
