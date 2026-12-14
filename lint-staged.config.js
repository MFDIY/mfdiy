/**
 * Runs on staged files before each commit (`.husky/pre-commit`).
 *
 * The token graph check (`packages/instruments/src/theme/tokenGraph.test.ts`, 0022) runs whenever
 * the contract or code that reads tokens changes. It's a function, so lint-staged doesn't append
 * the staged files, which Vitest would take as filters. The context check (the edit-context skill)
 * runs on every commit, as renaming code can break a path a rule or page names; CI runs it again
 * for commits that skip the hook. ESLint gets only the staged files, which lint-staged appends.
 */
export default {
  '*': () => 'npm run check:context',
  '*.{js,jsx,mjs,cjs,ts,tsx}': ['eslint --cache --cache-location ./node_modules/.cache/eslint --no-warn-ignored --fix'],
  '*(*.md|(apps|packages|site)/**/*.{js,jsx,ts,tsx,json,md,html})': ['prettier --write'],
  '(apps/app|packages/{schema,instruments,builder,ui})/src/**/*.{ts,tsx}': () =>
    'npm run test:tokens -w @mfdiy/instruments'
};
