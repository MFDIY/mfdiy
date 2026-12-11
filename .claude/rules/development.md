---
paths:
  - 'package.json'
  - 'eslint.config.js'
  - 'packages/config/**'
  - '{apps,packages}/*/package.json'
---

# The repository's setup

- What's agreed about the workspaces and how they're tested is in `docs/knowledge/development/`: read
  the page for what you change, and update it in the same pull request when the agreed setup changes.
- Dependencies run one way, from the apps down to `@mfdiy/schema`; the app never depends on a game's
  adapter (ADR-0034), and only `packages/ui` imports Base UI (ADR-0033, enforced by lint).
- Test anything with a look through its stories, in a real browser, never in a simulated DOM
  (ADR-0043).
