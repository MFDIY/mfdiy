---
paths:
  - 'packages/builder/**'
  - 'apps/app/src/editor/**'
  - 'site/src/editor/**'
  - 'packages/schema/src/{shape,layout,layoutEditing,subgrids,thresholds}.ts'
---

# The builder

- How the profile editor works is in `docs/knowledge/builder/`: read the page for what you change, and
  update it in the same pull request when the behaviour changes. The theme editor's pages are in
  `docs/knowledge/themes/`.
- Develop the builder in Storybook first (`npm run dev -w @mfdiy/builder`), independent of the page
  hosting it.
- Add profile editor features to `ProfileEditor` (`packages/builder/src/profileEditor`), never to a host
  (the app's `Editor`, the trial's `TryEditor`) (ADR-0027). The landing page's played demo stays on
  `PageEditor`.
- Every interaction works by touch as well as with a mouse or pen, and has a way without dragging
  (ADR-0021).
- The canvas's pan and zoom numbers (margin, the 6× limit, the quarter-viewport limit, the wheel rate,
  the fling's decay) were tuned by feel: change them only when a code owner asks
  (`docs/knowledge/builder/pan-and-zoom.md`).
