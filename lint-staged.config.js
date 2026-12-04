/**
 * Runs on staged files before each commit (`.husky/pre-commit`).
 *
 * The token graph check (`packages/instruments/src/theme/tokenGraph.test.ts`, 0022) runs whenever
 * the contract or code that reads tokens changes. It's a function, so lint-staged doesn't append
 * the staged files, which Vitest would take as filters.
 */
export default {
  '**/*': ['eslint --cache --cache-location ./node_modules/.cache/eslint . --fix'],
  '*(*.md|(apps|packages|site)/**/*.{js,jsx,ts,tsx,json,md,html})': ['prettier --write'],
  '(apps/app|packages/{schema,instruments,builder,ui})/src/**/*.{ts,tsx}': () =>
    'npm run test:tokens -w @mfdiy/instruments'
};
