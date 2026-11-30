import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';
import {
  displayName,
  forwardPayload,
  inboundConfig,
  isForOurDomain,
  verifyWebhook,
  type ReceivedEmail,
} from '../src/lib/inbound';

/**
 * Inbound mail forwarding (`/api/inbound/`, a Vercel Function): E2E runs on the static build, so the
 * endpoint's logic is unit-tested here.
 */

test.skip(({ isMobile }) => isMobile, 'pure logic, run once');

const DOMAIN = 'gf-snowball-effect.ch';
const SECRET = `whsec_${Buffer.from('test-secret-key-0123456789').toString('base64')}`;

function sign(id: string, ts: number, body: string, secret = SECRET) {
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  return `v1,${createHmac('sha256', key).update(`${id}.${ts}.${body}`).digest('base64')}`;
}

test.describe('webhook signature', () => {
  const now = 1_800_000_000;
  const body = '{"type":"email.received","data":{"email_id":"abc"}}';

  test('accepts a valid Svix signature, also among several', () => {
    const sig = sign('msg_1', now, body);
    expect(verifyWebhook(SECRET, { id: 'msg_1', timestamp: String(now), signature: sig }, body, now)).toBe(true);
    expect(
      verifyWebhook(SECRET, { id: 'msg_1', timestamp: String(now), signature: `v1,AAAA ${sig}` }, body, now),
    ).toBe(true);
  });

  test('rejects tampered bodies, wrong secrets, stale timestamps and missing headers', () => {
    const sig = sign('msg_1', now, body);
    expect(verifyWebhook(SECRET, { id: 'msg_1', timestamp: String(now), signature: sig }, `${body} `, now)).toBe(false);
    const other = `whsec_${Buffer.from('another-key').toString('base64')}`;
    expect(verifyWebhook(other, { id: 'msg_1', timestamp: String(now), signature: sig }, body, now)).toBe(false);
    expect(verifyWebhook(SECRET, { id: 'msg_1', timestamp: String(now), signature: sig }, body, now + 600)).toBe(false);
    expect(verifyWebhook(SECRET, { id: null, timestamp: String(now), signature: sig }, body, now)).toBe(false);
  });
});

test.describe('forwarding rules', () => {
  const env = { RESEND_API_KEY: 're_x', RESEND_WEBHOOK_SECRET: SECRET, FORWARD_TO_EMAIL: 'me@gmail.com' };

  test('config needs all vars and refuses to forward into our own domain', () => {
    expect(inboundConfig(env, DOMAIN, 'X <hello@gf-snowball-effect.ch>')).not.toBeNull();
    expect(inboundConfig({ ...env, FORWARD_TO_EMAIL: undefined }, DOMAIN, 'x')).toBeNull();
    expect(inboundConfig({ ...env, FORWARD_TO_EMAIL: 'hello@gf-snowball-effect.ch' }, DOMAIN, 'x')).toBeNull();
  });

  test('only mail addressed to our domain is forwarded (the webhook is account-wide)', () => {
    expect(isForOurDomain({ to: ['hello@gf-snowball-effect.ch'] }, DOMAIN)).toBe(true);
    expect(isForOurDomain({ to: ['x@other.com'], cc: ['Hello <HELLO@gf-snowball-effect.ch>'] }, DOMAIN)).toBe(true);
    expect(isForOurDomain({ to: ['javi@geo-masterizer.com'] }, DOMAIN)).toBe(false);
  });

  test('forward keeps subject and content, replies go to the original sender', () => {
    const config = inboundConfig(env, DOMAIN, 'GF Snowball Effect <hello@gf-snowball-effect.ch>')!;
    const email: ReceivedEmail = {
      id: 'e1',
      from: '"Ana Muster" <ana@acme.ch>',
      to: ['hello@gf-snowball-effect.ch'],
      subject: 'New website',
      text: 'Hi there',
      html: '<p>Hi there</p>',
    };
    const p = forwardPayload(email, config, []);
    expect(p.from).toBe('Ana Muster via GF Snowball Effect <hello@gf-snowball-effect.ch>');
    expect(p.to).toEqual(['me@gmail.com']);
    expect(p.reply_to).toEqual(['"Ana Muster" <ana@acme.ch>']);
    expect(p.subject).toBe('New website');
    expect(p.text).toContain('Hi there');
    expect(p.html).toContain('<p>Hi there</p>');
    expect(p).not.toHaveProperty('attachments');

    // An explicit Reply-To (e.g. our own lead briefs → the prospect) wins over From.
    const brief = forwardPayload({ ...email, reply_to: ['lead@x.ch'] }, config, [{ filename: 'a.pdf', path: 'https://x' }]);
    expect(brief.reply_to).toEqual(['lead@x.ch']);
    expect(brief.attachments).toHaveLength(1);
  });

  test('display names cannot inject header syntax', () => {
    expect(displayName('"Evil <x>" <e@x.ch>')).not.toMatch(/[<>"]/);
    expect(displayName('plain@x.ch')).toBe('plain@x.ch');
  });
});
