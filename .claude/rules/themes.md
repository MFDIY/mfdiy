---
paths:
  - 'packages/schema/src/tokens.ts'
  - 'packages/instruments/src/theme/**'
  - 'packages/builder/src/themeEditor/**'
  - 'packages/builder/src/themes/**'
  - 'apps/app/src/themes/**'
  - 'apps/app/src/routes/theme{,s}.tsx'
  - 'apps/bridge/src/themeLibrary.ts'
---

# Themes

- How themes work is in `docs/knowledge/themes/`: read the page for what you change, and update it in
  the same pull request when the behaviour changes.
- Name a standard theme evocatively, after what makes its light or its surface (Cherenkov, Phosphor CRT,
  Paper), never with a plain colour word. Offer a short, grouped shortlist with a recommendation, and
  avoid the game's own terms and well-known brands.
- A standard theme takes every colour from its palette: hex only on the palette's steps, and any other
  colour names a step (`themes.test.ts`, ADR-0013).
- Every theme is whole: it sets every primitive itself, never built on another theme (ADR-0014).
- A new token: the `add-theme-token` skill; a new standard theme: `create-standard-theme`; a font:
  `add-font`.
