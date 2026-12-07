import * as v from 'valibot';

/** The longest address Resend keeps for a contact. */
export const EMAIL_MAX_LENGTH = 320;

/**
 * What the landing page sends to sign up for news of the beta: an email address and the
 * Turnstile token that shows a person sent it.
 */
export const subscribeRequestSchema = v.object({
  email: v.pipe(v.string(), v.trim(), v.toLowerCase(), v.maxLength(EMAIL_MAX_LENGTH), v.email()),
  token: v.pipe(v.string(), v.minLength(1), v.maxLength(2048))
});

export type SubscribeRequest = v.InferOutput<typeof subscribeRequestSchema>;
