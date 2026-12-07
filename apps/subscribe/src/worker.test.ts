import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { expiresFor, sign } from './signing.js';
import worker, { type Env } from './worker.js';

const env: Env = {
  ALLOWED_ORIGINS: 'https://mfdiy.app, http://localhost:4100',
  FROM: 'MFDIY <beta@updates.mfdiy.app>',
  RESEND_API_KEY: 're_test',
  RESEND_SEGMENT_ID: 'segment-1',
  SIGNING_SECRET: 'secret',
  SITE_URL: 'https://mfdiy.app',
  TURNSTILE_SECRET: 'turnstile'
};

type Call = { body: unknown; headers: Record<string, string>; url: string };

let calls: Call[];
let answers: Record<string, number[]>;

beforeEach(() => {
  calls = [];
  answers = {};
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;

    calls.push({ body, headers: init.headers as Record<string, string>, url });

    if (url.includes('siteverify')) {
      return Response.json({ success: body.response === 'good-token' });
    }

    const status = answers[url]?.shift() ?? 200;

    return new Response('{}', { status });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function subscribe(body: unknown, origin = 'https://mfdiy.app') {
  return worker.fetch(
    new Request('https://subscribe.mfdiy.app/subscribe', {
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', Origin: origin },
      method: 'POST'
    }),
    env
  );
}

async function signedFields(email: string, expires = expiresFor(Date.now())) {
  return { email, expires: String(expires), signature: await sign(env.SIGNING_SECRET, email, expires) };
}

describe('POST /subscribe', () => {
  it('emails a signed link once Turnstile passes', async () => {
    const response = await subscribe({ email: ' Pilot@Example.com ', token: 'good-token' });

    expect(response.status).toBe(202);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('https://mfdiy.app');

    const email = calls.find(call => call.url.endsWith('/emails'));
    const { text, to } = email?.body as { text: string; to: string[] };
    const link = new URL(/https:\/\/subscribe\.mfdiy\.app\/confirm\S+/.exec(text)![0]);

    expect(to).toEqual(['pilot@example.com']);
    expect(link.searchParams.get('email')).toBe('pilot@example.com');
    expect(email?.headers['Idempotency-Key']).toMatch(/^confirm\/[0-9a-f]{64}\/\d+$/);
    expect(email?.headers['User-Agent']).toBeTruthy();
  });

  it('refuses other origins', async () => {
    const response = await subscribe({ email: 'pilot@example.com', token: 'good-token' }, 'https://elsewhere.example');

    expect(response.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it('answers the preflight', async () => {
    const response = await worker.fetch(
      new Request('https://subscribe.mfdiy.app/subscribe', {
        headers: { Origin: 'http://localhost:4100' },
        method: 'OPTIONS'
      }),
      env
    );

    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:4100');
  });

  it('refuses an address that isn’t one, before asking Turnstile', async () => {
    const response = await subscribe({ email: 'not an address', token: 'good-token' });

    expect(response.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it('sends nothing when Turnstile fails', async () => {
    const response = await subscribe({ email: 'pilot@example.com', token: 'bad-token' });

    expect(response.status).toBe(403);
    expect(calls.some(call => call.url.endsWith('/emails'))).toBe(false);
  });

  it('says so when Resend fails', async () => {
    answers['https://api.resend.com/emails'] = [500];

    expect((await subscribe({ email: 'pilot@example.com', token: 'good-token' })).status).toBe(502);
  });
});

describe('/confirm', () => {
  it('shows a button for a valid link, and adds nobody', async () => {
    const query = new URLSearchParams(await signedFields('pilot@example.com'));
    const response = await worker.fetch(new Request(`https://subscribe.mfdiy.app/confirm?${query}`), env);

    expect(response.status).toBe(200);
    expect(await response.text()).toContain('<form method="post">');
    expect(calls).toHaveLength(0);
  });

  it('adds the contact to the segment when the button is pressed', async () => {
    const response = await worker.fetch(
      new Request('https://subscribe.mfdiy.app/confirm', {
        body: new URLSearchParams(await signedFields('pilot@example.com')),
        method: 'POST'
      }),
      env
    );

    expect(response.status).toBe(200);
    expect(calls).toEqual([
      expect.objectContaining({
        body: { email: 'pilot@example.com', segments: [{ id: 'segment-1' }], unsubscribed: false },
        url: 'https://api.resend.com/contacts'
      })
    ]);
  });

  it('adds an existing contact to the segment', async () => {
    answers['https://api.resend.com/contacts'] = [409];

    const response = await worker.fetch(
      new Request('https://subscribe.mfdiy.app/confirm', {
        body: new URLSearchParams(await signedFields('pilot@example.com')),
        method: 'POST'
      }),
      env
    );

    expect(response.status).toBe(200);
    expect(calls.at(-1)?.url).toBe('https://api.resend.com/contacts/pilot%40example.com/segments/segment-1');
  });

  it('refuses a forged link', async () => {
    const fields = await signedFields('pilot@example.com');
    const forged = new URLSearchParams({ ...fields, email: 'someone@example.com' });
    const response = await worker.fetch(
      new Request('https://subscribe.mfdiy.app/confirm', { body: forged, method: 'POST' }),
      env
    );

    expect(response.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it('refuses an expired link', async () => {
    const query = new URLSearchParams(await signedFields('pilot@example.com', Date.now() - 1));
    const response = await worker.fetch(new Request(`https://subscribe.mfdiy.app/confirm?${query}`), env);

    expect(response.status).toBe(400);
    expect(await response.text()).toContain('This link has expired');
  });
});
