/// <reference types="vitest/config" />
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import reactPlugin from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

/**
 * The landing page, Try the profile editor (`/try/`) and Privacy (`/privacy/`), built into `dist/` and published to GitHub
 * Pages (`.github/workflows/pages.yml`).
 */
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('privacy/index.html', import.meta.url)),
        try: fileURLToPath(new URL('try/index.html', import.meta.url))
      }
    }
  },
  plugins: [reactPlugin(), vanillaExtractPlugin()],
  preview: { port: 4100 },
  server: { port: 4100 },
  test: { environment: 'node' }
});
