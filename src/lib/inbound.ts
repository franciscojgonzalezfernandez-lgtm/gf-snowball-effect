import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Forwards mail received at our domain (Resend inbound) to a personal inbox, so new leads and
 * replies trigger a notification. Resend posts an `email.received` webhook (Svix-signed); we fetch
 * the full message and re-send it from our own address with the original sender as reply-to.
 */

const RESEND = 'https://api.resend.com';
/** Svix rejects replays older than this; we do the same. */
const TOLERANCE_S = 5 * 60;

export type InboundConfig = { apiKey: string; secret: string; to: string; from: string; domain: string };

export function inboundConfig(
  env: Record<string, string | undefined>,
  domain: string,
  fallbackFrom: string,
): InboundConfig | null {
  const apiKey = env.RESEND_API_KEY;
  const secret = env.RESEND_WEBHOOK_SECRET;
  const to = env.FORWARD_TO_EMAIL;
  if (!apiKey || !secret || !to) return null;
  // Forwarding into our own domain would loop forever.
  if (to.toLowerCase().endsWith(`@${domain}`)) return null;
  return { apiKey, secret, to, from: env.LEAD_FROM_EMAIL || fallbackFrom, domain };
}

/** Svix signature check: HMAC-SHA256 over `id.timestamp.body` with the base64 key after `whsec_`. */
export function verifyWebhook(
  secret: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  body: string,
  nowS = Math.floor(Date.now() / 1000),
): boolean {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowS - ts) > TOLERANCE_S) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
  return signature.split(' ').some((part) => {
    const [version, sig] = part.split(',');
    if (version !== 'v1' || !sig) return false;
    const given = Buffer.from(sig, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export type ReceivedEmail = {
  id: string;
  from: string;
  to: string[];
  cc?: string[];
  reply_to?: string[];
  received_for?: string[];
  subject?: string;
  text?: string | null;
  html?: string | null;
  attachments?: unknown[];
};

export type Attachment = { filename: string; path: string };

/** The webhook covers every domain on the Resend account; only forward mail addressed to ours. */
export function isForOurDomain(email: Pick<ReceivedEmail, 'to' | 'cc' | 'received_for'>, domain: string): boolean {
  const all = [...(email.received_for ?? []), ...email.to, ...(email.cc ?? [])];
  return all.some((a) => a.toLowerCase().trim().replace(/>$/, '').endsWith(`@${domain}`));
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** `"Ana Muster" <ana@x.ch>` → `Ana Muster`; bare address → the address. Safe for a display name. */
export function displayName(address: string): string {
  const m = address.match(/^\s*"?([^"<]*?)"?\s*<[^>]+>\s*$/);
  const name = (m?.[1] || address).replace(/[<>"\\\r\n]/g, '').trim();
  return name.slice(0, 60) || 'Unknown sender';
}

/** `GF Snowball Effect <hello@x.ch>` → `hello@x.ch`. */
const bareAddress = (from: string) => from.match(/<([^>]+)>/)?.[1] ?? from.trim();

export function forwardPayload(email: ReceivedEmail, config: InboundConfig, attachments: Attachment[]) {
  const sender = displayName(email.from);
  const header = `Forwarded from ${email.received_for?.join(', ') || email.to.join(', ')} · From: ${email.from}`;
  const replyTo = email.reply_to?.length ? email.reply_to : [email.from];
  return {
    from: `${sender} via GF Snowball Effect <${bareAddress(config.from)}>`,
    to: [config.to],
    reply_to: replyTo,
    subject: email.subject || '(no subject)',
    text: `${header}\n\n${email.text ?? ''}`,
    html:
      `<div style="font:12px system-ui,sans-serif;color:#5b6b85;padding:8px 0;border-bottom:1px solid #dde3ee;margin-bottom:12px">${escape(header)}</div>` +
      (email.html ?? `<pre style="white-space:pre-wrap">${escape(email.text ?? '')}</pre>`),
    ...(attachments.length ? { attachments } : {}),
  };
}

async function resend<T>(apiKey: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${RESEND}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!res.ok) throw new Error(`Resend ${path} responded ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

export async function forwardReceived(config: InboundConfig, emailId: string): Promise<'forwarded' | 'ignored'> {
  const email = await resend<ReceivedEmail>(config.apiKey, `/emails/receiving/${encodeURIComponent(emailId)}`);
  if (!isForOurDomain(email, config.domain)) return 'ignored';

  let attachments: Attachment[] = [];
  if (email.attachments?.length) {
    const list = await resend<{ data: { filename?: string; download_url: string }[] }>(
      config.apiKey,
      `/emails/receiving/${encodeURIComponent(emailId)}/attachments`,
    );
    attachments = list.data.map((a, i) => ({ filename: a.filename || `attachment-${i + 1}`, path: a.download_url }));
  }

  // Webhooks retry; the idempotency key makes Resend send each forward once.
  const send = (atts: Attachment[], key: string) =>
    resend(config.apiKey, '/emails', {
      method: 'POST',
      headers: { 'Idempotency-Key': key },
      body: JSON.stringify(forwardPayload(email, config, atts)),
    });
  try {
    await send(attachments, `fwd-${emailId}`);
  } catch (err) {
    if (!attachments.length) throw err;
    // Too large or unreadable attachments must not swallow the message itself.
    console.error('[inbound] forward with attachments failed, retrying without', emailId, err);
    const note = `\n\n[${attachments.length} attachment(s) not forwarded: ${attachments.map((a) => a.filename).join(', ')}. Open the email in Resend → Receiving.]`;
    await resend(config.apiKey, '/emails', {
      method: 'POST',
      headers: { 'Idempotency-Key': `fwd-${emailId}-noatt` },
      body: JSON.stringify(
        forwardPayload(
          {
            ...email,
            text: (email.text ?? '') + note,
            html: email.html ? `${email.html}<p style="color:#b42318">${escape(note.trim())}</p>` : null,
          },
          config,
          [],
        ),
      ),
    });
  }
  return 'forwarded';
}
