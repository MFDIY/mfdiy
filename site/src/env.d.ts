interface ImportMetaEnv {
  /** The subscribe Worker (`apps/subscribe`), such as `https://subscribe.mfdiy.app`. */
  readonly VITE_SUBSCRIBE_URL?: string;
  /** The Turnstile widget's site key, which is public. */
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}
