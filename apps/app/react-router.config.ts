import type { Config } from '@react-router/dev/config';

/** SPA mode: the bridge serves the built files on the LAN (ADR-0036). */
export default {
  appDirectory: 'src',
  ssr: false
} satisfies Config;
