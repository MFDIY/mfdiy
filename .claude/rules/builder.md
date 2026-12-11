---
paths:
  - 'packages/builder/**'
  - 'apps/app/src/editor/**'
  - 'site/src/editor/**'
---

# The builder

- Develop the builder in Storybook first (`npm run dev -w @mfdiy/builder`), independent of the page
  hosting it.
- Add profile editor features to `ProfileEditor` (`packages/builder/src/profileEditor`), never to a host
  (the app's `Editor`, the trial's `TryEditor`). The landing page's played demo stays on `PageEditor`.
- The canvas's pan and zoom numbers (margin, the 6× limit, the quarter-viewport limit, the wheel rate,
  the fling's decay) were tuned by the maintainer by feel: change them only when they say how something
  feels (legacy 0024).
