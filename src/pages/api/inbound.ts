import type { APIRoute } from 'astro';
import { forwardReceived, inboundConfig, verifyWebhook } from '../../lib/inbound';
import { site } from '../../site';

/** Resend `email.received` webhook → forwards mail sent to @gf-snowball-effect.ch to FORWARD_TO_EMAIL. */
export const prerender = false;

const domain = new URL(site.url).hostname.replace(/^www\./, '');

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request }) => {
  const config = inboundConfig(process.env, domain, `${site.name} <${site.email}>`);
  if (!config) {
    console.error('[inbound] RESEND_API_KEY / RESEND_WEBHOOK_SECRET / FORWARD_TO_EMAIL missing or invalid');
    return json({ error: 'not_configured' }, 503);
  }

  const body = await request.text();
  const signed = verifyWebhook(
    config.secret,
    {
      id: request.headers.get('svix-id'),
      timestamp: request.headers.get('svix-timestamp'),
      signature: request.headers.get('svix-signature'),
    },
    body,
  );
  if (!signed) return json({ error: 'invalid_signature' }, 401);

  let event: { type?: string; data?: { email_id?: string } };
  try {
    event = JSON.parse(body);
  } catch {
    return json({ error: 'invalid' }, 400);
  }
  if (event.type !== 'email.received' || !event.data?.email_id) return json({ ok: true, skipped: event.type });

  try {
    const result = await forwardReceived(config, event.data.email_id);
    return json({ ok: true, result });
  } catch (err) {
    // A non-2xx makes Resend retry later; the idempotency key prevents duplicates.
    console.error('[inbound] forward failed', event.data.email_id, err);
    return json({ error: 'forward_failed' }, 502);
  }
};
