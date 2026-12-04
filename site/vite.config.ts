/// <reference types="vitest/config" />
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import reactPlugin from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** The landing page, built into `dist/` and published to GitHub Pages (`.github/workflows/pages.yml`). */
export default defineConfig({
  plugins: [reactPlugin(), vanillaExtractPlugin()],
  preview: { port: 4100 },
  server: { port: 4100 },
  test: { environment: 'node' }
});
