const DAY = 24 * 60 * 60 * 1000;

/** How long a confirmation link lasts: at least 7 days, until the end of the 8th. */
const LIFETIME_DAYS = 8;

const encoder = new TextEncoder();

/**
 * When a link made at `now` expires. It's the same all day, so every confirmation email sent to one
 * address on one day is the same, and Resend's idempotency sends it once.
 */
export function expiresFor(now: number): number {
  return (Math.floor(now / DAY) + LIFETIME_DAYS) * DAY;
}

/** The day `now` falls on, counted from 1970, for idempotency keys. */
export function dayOf(now: number): number {
  return Math.floor(now / DAY);
}

/** Signs an address and its expiry with HMAC-SHA-256, as base64url, so a link can't be forged. */
export async function sign(secret: string, email: string, expires: number): Promise<string> {
  const signature = await crypto.subtle.sign('HMAC', await hmacKey(secret), message(email, expires));

  return toBase64Url(new Uint8Array(signature));
}

/** Whether `signature` signs this address and expiry. Compared in constant time by Web Crypto. */
export async function verify(secret: string, email: string, expires: number, signature: string): Promise<boolean> {
  const bytes = fromBase64Url(signature);

  if (!bytes) {
    return false;
  }

  return await crypto.subtle.verify('HMAC', await hmacKey(secret), bytes, message(email, expires));
}

/** A SHA-256 of `text` in hex, so an address never appears in an idempotency key. */
export async function sha256Hex(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));

  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { hash: 'SHA-256', name: 'HMAC' }, false, [
    'sign',
    'verify'
  ]);
}

function message(email: string, expires: number): Uint8Array<ArrayBuffer> {
  return encoder.encode(`${email}\n${expires}`);
}

function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | undefined {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(text)) {
    return undefined;
  }

  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'));

  return Uint8Array.from(binary, character => character.charCodeAt(0));
}
