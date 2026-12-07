import { useEffect, useState } from 'react';

type TurnstileApi = {
  remove: (widgetId: string) => void;
  render: (
    container: HTMLElement,
    options: {
      appearance: 'interaction-only';
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
      sitekey: string;
      theme: 'dark';
    }
  ) => string | undefined;
  reset: (widgetId: string) => void;
};

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      loading = undefined;
      script.remove();
      reject(new Error('Turnstile didn’t load'));
    };

    script.async = true;
    script.src = SCRIPT;
    script.onerror = fail;
    script.onload = () => {
      const api = (window as { turnstile?: TurnstileApi }).turnstile;

      if (api) {
        resolve(api);
      } else {
        fail();
      }
    };
    document.head.append(script);
  });

  return loading;
}

type Waiter = { reject: (error: Error) => void; resolve: (token: string) => void };

/**
 * One Turnstile widget, outside React: loaded and rendered on `prepare`, its tokens handed out once
 * each by `token`, and `reset` after every use, as Cloudflare checks a token only once.
 */
class TurnstileWidget {
  private api: TurnstileApi | undefined;
  private latest: string | undefined;
  private preparing: Promise<void> | undefined;
  private waiters: Waiter[] = [];
  private widgetId: string | undefined;

  constructor(private readonly siteKey: string) {}

  prepare(container: HTMLElement | null) {
    if (!container) {
      return;
    }

    this.preparing ??= loadTurnstile().then(
      api => {
        this.api = api;
        this.widgetId = api.render(container, {
          appearance: 'interaction-only',
          callback: token => {
            const waiter = this.waiters.shift();

            if (waiter) {
              waiter.resolve(token);
            } else {
              this.latest = token;
            }
          },
          'error-callback': () => this.fail(),
          'expired-callback': () => {
            this.latest = undefined;
          },
          sitekey: this.siteKey,
          theme: 'dark'
        });
      },
      () => {
        this.preparing = undefined;
        this.fail();
      }
    );
  }

  token(container: HTMLElement | null): Promise<string> {
    this.prepare(container);

    const latest = this.latest;

    if (latest) {
      this.latest = undefined;

      return Promise.resolve(latest);
    }

    return new Promise((resolve, reject) => this.waiters.push({ reject, resolve }));
  }

  reset() {
    this.latest = undefined;

    if (this.api && this.widgetId) {
      this.api.reset(this.widgetId);
    }
  }

  remove() {
    if (this.api && this.widgetId) {
      this.api.remove(this.widgetId);
    }
  }

  private fail() {
    for (const waiter of this.waiters.splice(0)) {
      waiter.reject(new Error('Turnstile failed'));
    }
  }
}

/**
 * Cloudflare Turnstile for a form: `prepare` loads it once someone starts filling the form in, so
 * nobody else loads Cloudflare's script; `token` waits for a token (showing a challenge in the
 * element given to `attach` only if one is needed); `reset` asks for a fresh one after each try.
 */
export function useTurnstile(siteKey: string) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [widget] = useState(() => new TurnstileWidget(siteKey));

  useEffect(() => () => widget.remove(), [widget]);

  return {
    attach: (element: HTMLElement | null) => setContainer(element),
    prepare: () => widget.prepare(container),
    reset: () => widget.reset(),
    token: () => widget.token(container)
  };
}
