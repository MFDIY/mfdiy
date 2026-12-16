import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { defineConfig } from 'vitest/config';

/** Separate from vite.config.ts so tests don't load the React Router plugin. */
export default defineConfig({
  plugins: [vanillaExtractPlugin()],
  test: {
    // Styles are cached without what they import (the config package's vitest.ts says more).
    fsModuleCache: false,
    include: ['src/**/*.test.ts']
  }
});
