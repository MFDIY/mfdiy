---
paths:
  - 'packages/instruments/**'
---

# Instruments

- Read MFD tokens through `token()` (from `@mfdiy/schema`, re-exported here), never `vars` directly: it
  resolves the primitive → semantic → component fallback chain at the point of use.
- MFD looks come from `--mfd-*` tokens through `className`. Each widget reads tokens of its own;
  `tokenGraph.test.ts` keeps the fallback graph layered (`npm run test:tokens -w @mfdiy/instruments`,
  ADR-0006).
- Build primitives on `Frame`, whose outer cell is the container, and put `cqmin` sizing on the frame:
  container query units resolve against an element's _ancestor_ container.
- Size an MFD's parts in the page's cells or the theme's units, never pixels, so the canvas shows the MFD
  as it will look at any zoom (ADR-0018, ADR-0009).
- Pressable MFD elements use `pressHandlers`, so they fire on touch (ADR-0039).
- Build an MFD's parts from `Box` for structure and `--mfd-*` tokens for every look, never from ui's
  `Button` or other chrome: an MFD's buttons fire on touch and scale with their cell, and the chrome wears
  only MFDIY's own theme (ADR-0005).
