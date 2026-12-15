/**
 * Runs on staged files before each commit (`.husky/pre-commit`).
 *
 * The token graph check (`packages/instruments/src/theme/tokenGraph.test.ts`, ADR-0006) runs whenever
 * the contract or code that reads tokens changes. It's a function, so lint-staged doesn't append
 * the staged files, which Vitest would take as filters. The context check (the edit-context skill)
 * runs on every commit, as renaming code can break a path a rule or page names; CI runs it again
 * for commits that skip the hook. ESLint and Prettier get only the staged files, which lint-staged
 * appends, and Prettier formats every file CI's `prettier --check .` checks; on code, after ESLint,
 * so the two never write one file at once.
 */
export default {
  '*': () => 'npm run check:context',
  '*.{js,jsx,mjs,cjs,ts,tsx}': [
    'eslint --cache --cache-location ./node_modules/.cache/eslint --no-warn-ignored --fix',
    'prettier --write'
  ],
  '!(*.{js,jsx,mjs,cjs,ts,tsx})': ['prettier --write --ignore-unknown'],
  '(apps/app|packages/{schema,instruments,builder,ui})/src/**/*.{ts,tsx}': () =>
    'npm run test:tokens -w @mfdiy/instruments'
};
