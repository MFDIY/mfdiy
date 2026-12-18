---
paths:
  - 'package.json'
  - 'eslint.config.js'
  - 'packages/config/**'
  - '{apps,packages}/*/package.json'
  - 'site/package.json'
  - '.github/workflows/ci.yml'
---

# The repository's setup

One npm workspaces repository in TypeScript (ADR-0031). `CLAUDE.md`'s layout says what each workspace
holds, and each `package.json` what it uses.

## Dependencies run one way

- Keep dependencies running from the apps down to `@mfdiy/schema`, never back up. Each part stays usable by
  the ones above it only while it knows nothing of them.
- Keep `@mfdiy/schema` free of anything of ours: every public format (documents, themes, signals, the
  protocol) has its schema and its migrations there, so the bridge and the app check the same shapes.
- Keep instruments free of the builder and the app, and primitives free of data and editing too; widgets and
  their manifests know about data.
- Keep the builder independent of the page hosting it (ADR-0027).
- Never make the app depend on a game's adapter: it learns the game from the bridge, so it stays the same
  for any game (ADR-0034).
- Keep the bridge free of anything with a look: it depends on the adapter and the schema.
- Build the landing page from the app's own packages, never from copies, so its MFDs are the real thing
  (ADR-0037).
- Only `packages/ui` imports Base UI (ADR-0033), and nothing imports in a cycle: lint enforces both
  (`eslint.config.js`).
- Keep every workspace private and named under the `@mfdiy` scope, the npm organisation MFDIY owns. npm
  refuses the bare name `mfdiy` as too like `fdir`.
- Keep the builder's chrome and the MFDs on two sets of variables that share one vocabulary: no theme can
  reach the chrome, not even the editing controls drawn over an MFD (ADR-0005), and every look on an MFD is
  a theme's token (ADR-0004).

## Testing

- Test anything with a look through its stories, in a real browser, against screenshots committed beside
  them, and logic without a look with plain unit tests (ADR-0043). Which checks a change needs, and how to
  run them, is the `verify` skill's.
- Test a hook through a small story that drives it, in the same browser. Never use a simulated DOM such as
  jsdom: it behaves differently from a browser (layout, `:has()`, popovers), so it passes what a browser
  breaks. If such stories get awkward, `vitest-browser-react` renders in the same real browser.
- Keep the baselines in the repository, beside their stories, so anyone, and any session, can read a
  change and its diff with no service in between; a cloud service's quota and hidden diffs are why
  Chromatic was ruled out (ADR-0043).
