# Dependencies

Read before adding, removing or upgrading a dependency, Storybook's included.

Change dependencies with npm (`npm install -D <pkg> -w <workspace>`, `npm uninstall`), not by
editing a `package.json`. If you do edit one, run `npm install` afterwards. The pre-commit hook
re-syncs `package-lock.json` whenever a `package.json` is staged, so the committed lockfile is
what a plain `npm install` produces; don't fight it.

A workspace's `peerDependencies` count as production dependencies in the lockfile. Use
`devDependencies` for tooling, including in `@mfdiy/config`.

Never run `npm audit fix --force`: it makes breaking version changes. The advisories `npm audit`
reports are known tech debt (issue [#124](https://github.com/MFDIY/mfdiy/issues/124)).

## Storybook

Never edit Storybook versions by hand. Use its commands, which also run its migrations:

- Upgrade all three: `npx storybook@<version> upgrade --yes -c packages/ui/.storybook packages/instruments/.storybook packages/builder/.storybook`
- Add an addon: `npx storybook@<version> add <addon> --yes -c packages/<workspace>/.storybook`

Then review the diff: they may add addons nobody asked for, or write `"latest"` instead of a
version range. Raise added addons with a code owner; pin versions; run every package's stories
(the skill's section 2).
