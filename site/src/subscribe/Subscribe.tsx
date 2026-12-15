import { subscribeRequestSchema } from '@mfdiy/schema';
import { Box, Button, Text, TextField, TextLink } from '@mfdiy/ui/components';
import { useState, type FormEvent } from 'react';
import * as v from 'valibot';

import { useTurnstile } from './turnstile.js';

/** Where the form signs up: the subscribe Worker and its Turnstile site key. */
export type SubscribeConfig = { siteKey: string; url: string };

/**
 * The deployed Worker and its Turnstile site key (ADR-0049). Both are public. A local build can point
 * the form elsewhere with `VITE_SUBSCRIBE_URL` and `VITE_TURNSTILE_SITE_KEY`, such as at `wrangler
 * dev` with Cloudflare's testing site key (`apps/subscribe/README.md`).
 */
export const subscribeConfig: SubscribeConfig = {
  siteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '0x4AAAAAAGkJ7ATttAWPT8kZ',
  url: import.meta.env.VITE_SUBSCRIBE_URL ?? 'https://subscribe.mfdiy.app'
};

type Status = 'failed' | 'idle' | 'sending' | 'sent';

export type SubscribeProps = {
  config: SubscribeConfig;
};

/**
 * Signs a player up to hear when the beta opens: an address, checked by Turnstile, to which the
 * subscribe Worker (`apps/subscribe`) sends a link to confirm it.
 */
export function Subscribe({ config }: SubscribeProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<Status>('idle');
  const { attach, prepare, reset, token } = useTurnstile(config.siteKey);

  if (status === 'sent') {
    return (
      <Box role='status'>
        <Text color='text.dim' tagName='p' variant='body'>
          Check your inbox, and press the link in the email to confirm.
        </Text>
      </Box>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const parsed = v.safeParse(subscribeRequestSchema.entries.email, email);

    if (!parsed.success) {
      setError('Enter an email address, like pilot@example.com.');

      return;
    }

    setError(undefined);
    setStatus('sending');

    try {
      const response = await fetch(new URL('/subscribe', config.url), {
        body: JSON.stringify({ email: parsed.output, token: await token() }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
      });

      setStatus(response.ok ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    } finally {
      reset();
    }
  };

  return (
    <Box
      display='flex'
      flexDirection='column'
      gap='3x'
      noValidate
      onSubmit={event => void submit(event)}
      tagName='form'
    >
      <TextField
        autoComplete='email'
        disabled={status === 'sending'}
        error={error}
        label='Email me when the beta opens'
        onChange={next => {
          setEmail(next);
          prepare();
        }}
        placeholder='pilot@example.com'
        type='email'
        value={email}
      />
      <Box alignItems='center' display='flex' flexWrap='wrap' gap='3x'>
        <Button disabled={status === 'sending'} type='submit'>
          Notify me
        </Button>
        <Box role='status'>
          <Text color='text.faint' tagName='p' variant='body'>
            {status === 'failed' ? (
              'That didn’t work. Try again in a moment.'
            ) : (
              <>
                One email to confirm, then only news of the beta. Unsubscribe any time.{' '}
                <TextLink to='/privacy/'>Privacy</TextLink>
              </>
            )}
          </Text>
        </Box>
      </Box>
      <Box ref={attach} />
    </Box>
  );
}
