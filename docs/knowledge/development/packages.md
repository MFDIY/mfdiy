---
code:
  - package.json
  - eslint.config.js
decisions:
  - ADR-0031
  - ADR-0032
  - ADR-0033
  - ADR-0034
  - ADR-0037
  - ADR-0004
  - ADR-0005
  - ADR-0027
---

# The packages

How the repository is split, and what each part may depend on. It's one npm workspaces repository in
TypeScript ([ADR-0031](../../adrs/ADR-0031-build-mfdiy-in-typescript-with-react-react-router-and-vite.md));
`CLAUDE.md`'s layout says what each workspace holds, and each `package.json` what it uses.

## How it works

### Dependencies run one way

From the apps down to the schema, never back up:

- **The schema depends on nothing of ours.** Every public format (documents, themes, signals, the
  protocol) has its schema and its migrations there, so the bridge and the app check the same shapes.
- **Instruments know nothing of the builder or the app.** Primitives know nothing of data or editing
  either; widgets and their manifests do ([Widget types](../widgets/widget-types.md)).
- **The builder is independent of the page hosting it**
  ([ADR-0027](../../adrs/ADR-0027-write-the-profile-editor-once-for-every-page-that-hosts-it.md)).
- **The app never depends on a game's adapter.** It learns the game from the bridge, so it stays the
  same for any game ([ADR-0034](../../adrs/ADR-0034-describe-every-game-as-game-agnostic-signals-and-actions.md)).
- **The bridge depends on nothing with a look**: the adapter and the schema.
- **The landing page uses the app's own packages**, so its MFDs are the real thing
  ([ADR-0037](../../adrs/ADR-0037-build-the-landing-page-s-mfds-from-the-app-s-own-packages.md)).

Every workspace is private, under the `@mfdiy` scope, the npm organisation MFDIY owns: npm refuses the
bare name `mfdiy` as too like `fdir`.

### What lint enforces

- **Only `packages/ui` imports Base UI**; everyone else uses ui's own components
  ([ADR-0033](../../adrs/ADR-0033-build-interactive-components-on-base-ui-wrapped-in-packages.md)).
- **No import cycles.**

How code is styled is [ADR-0032](../../adrs/ADR-0032-style-with-vanilla-extract-and-build-every-screen-from-box.md)
and the `styling` rule.

### Two styling systems, kept apart

The builder's chrome and the MFDs share vanilla-extract and a token vocabulary, never variables: no
theme can reach the chrome, not even the editing controls drawn over an MFD
([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)), and an
MFD's every look is a theme's token, a public format
([ADR-0004](../../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)). So
instruments use `Box` for structure and `--mfd-*` tokens for every look, and never ui's `Button`: an
MFD's buttons fire on touch and scale with their cell ([Pressing a widget](../widgets/pressing.md)).

### Built in Storybook first

ui, instruments and the builder each have a Storybook, where components are built first, in isolation,
and checked; for instruments it's also where themes are tried. Their stories are the UI's tests
([Testing](testing.md)).
