import { subscribeRequestSchema } from '@mfdiy/schema';
import * as v from 'valibot';

import { confirmationEmail, confirmedPage, confirmPage, expiredPage, failedPage, renderPage } from './messages.js';
import { dayOf, expiresFor, sha256Hex, sign, verify } from './signing.js';

/** The Worker's settings: `vars` in `wrangler.jsonc`, and secrets set with `wrangler secret put`. */
export type Env = {
  /** Pages allowed to sign up, comma-separated, such as `https://mfdiy.app`. */
  ALLOWED_ORIGINS: string;
  /** The confirmation email's sender, on a domain verified in Resend. */
  FROM: string;
  RESEND_API_KEY: string;
  /** The Resend segment confirmed addresses join. */
  RESEND_SEGMENT_ID: string;
  /** Signs confirmation links; any long random string. */
  SIGNING_SECRET: string;
  /** Where the confirmation pages link back to. */
  SITE_URL: string;
  TURNSTILE_SECRET: string;
};

const RESEND = 'https://api.resend.com';
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const USER_AGENT = 'mfdiy-subscribe/1.0';

const confirmFieldsSchema = v.object({
  email: subscribeRequestSchema.entries.email,
  expires: v.pipe(v.string(), v.regex(/^\d{1,15}$/), v.transform(Number)),
  signature: v.pipe(v.string(), v.maxLength(128))
});

/**
 * Signs players up for news of the beta, with a confirmed opt-in: `POST /subscribe` from the landing
 * page checks Turnstile and emails a signed link; the link opens `GET /confirm`, whose button posts
 * to `POST /confirm`, which adds the address to a Resend segment. Nothing is kept until then.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/subscribe') {
      return await subscribe(request, env);
    }

    if (pathname === '/confirm' && (request.method === 'GET' || request.method === 'POST')) {
      return await confirm(request, env);
    }

    return new Response('Not found', { status: 404 });
  }
};

async function subscribe(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map(entry => entry.trim());

  if (!allowed.includes(origin)) {
    return new Response('Forbidden', { status: 403 });
  }

  const cors = {
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
  const reply = (status: number, body?: object) =>
    new Response(body ? JSON.stringify(body) : null, {
      headers: body ? { ...cors, 'Content-Type': 'application/json' } : cors,
      status
    });

  if (request.method === 'OPTIONS') {
    return reply(204);
  }

  if (request.method !== 'POST') {
    return reply(405, { error: 'method' });
  }

  const parsed = v.safeParse(subscribeRequestSchema, await request.json().catch(() => undefined));

  if (!parsed.success) {
    return reply(400, { error: 'invalid' });
  }

  const { email, token } = parsed.output;

  if (!(await isHuman(env, token, request.headers.get('CF-Connecting-IP')))) {
    return reply(403, { error: 'challenge' });
  }

  const now = Date.now();
  const expires = expiresFor(now);
  const link = new URL('/confirm', request.url);

  link.search = new URLSearchParams({
    email,
    expires: String(expires),
    signature: await sign(env.SIGNING_SECRET, email, expires)
  }).toString();

  const sent = await resend(env, '/emails', {
    body: { ...confirmationEmail(link.toString()), from: env.FROM, to: [email] },
    idempotencyKey: `confirm/${await sha256Hex(email)}/${dayOf(now)}`
  });

  return sent.ok ? reply(202, { ok: true }) : reply(502, { error: 'unavailable' });
}

async function confirm(request: Request, env: Env): Promise<Response> {
  const fields =
    request.method === 'POST'
      ? Object.fromEntries(await request.formData().catch(() => new FormData()))
      : Object.fromEntries(new URL(request.url).searchParams);
  const parsed = v.safeParse(confirmFieldsSchema, fields);
  const valid =
    parsed.success &&
    parsed.output.expires > Date.now() &&
    (await verify(env.SIGNING_SECRET, parsed.output.email, parsed.output.expires, parsed.output.signature));

  if (!valid) {
    return html(expiredPage(env.SITE_URL), 400);
  }

  if (request.method === 'GET') {
    return html(
      confirmPage({
        email: parsed.output.email,
        expires: String(parsed.output.expires),
        signature: parsed.output.signature
      })
    );
  }

  return (await addContact(env, parsed.output.email)) ? html(confirmedPage(env.SITE_URL)) : html(failedPage(), 502);
}

/**
 * Adds a confirmed address to the segment: a new contact in it, or, when Resend already has the
 * contact, the contact to it.
 */
async function addContact(env: Env, email: string): Promise<boolean> {
  const created = await resend(env, '/contacts', {
    body: { email, segments: [{ id: env.RESEND_SEGMENT_ID }], unsubscribed: false }
  });

  if (created.ok) {
    return true;
  }

  const added = await resend(
    env,
    `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(env.RESEND_SEGMENT_ID)}`,
    {}
  );

  return added.ok;
}

async function isHuman(env: Env, token: string, ip: string | null): Promise<boolean> {
  const response = await fetch(SITEVERIFY, {
    body: JSON.stringify({ remoteip: ip ?? undefined, response: token, secret: env.TURNSTILE_SECRET }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST'
  }).catch(() => undefined);
  const result = (await response?.json().catch(() => undefined)) as { success?: unknown } | undefined;

  return result?.success === true;
}

function resend(
  env: Env,
  path: string,
  { body, idempotencyKey }: { body?: object; idempotencyKey?: string }
): Promise<Response> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${env.RESEND_API_KEY}`,
    'Content-Type': 'application/json',
    'User-Agent': USER_AGENT
  };

  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  return fetch(`${RESEND}${path}`, {
    body: body ? JSON.stringify(body) : null,
    headers,
    method: 'POST'
  }).catch(() => new Response(null, { status: 502 }));
}

function html(page: Parameters<typeof renderPage>[0], status = 200): Response {
  return new Response(renderPage(page), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY' },
    status
  });
}
