---
paths:
  - '**/*.css.ts'
  - 'packages/instruments/src/primitives/**'
---

# Motion

- Every animation stops under `prefers-reduced-motion`: story screenshots rely on it.
- Story tests run with reduced motion, so they can't show that an animation runs. Check it yourself:
  start a Storybook of your own on a free port in the background
  (`npm exec -w @mfdiy/instruments -- storybook dev -p 6017 --ci --no-open`; 6006–6008 may be someone's own
  Storybook, so never stop those), then drive it with a throwaway Playwright script kept outside
  the repository, with `reducedMotion: 'no-preference'`, sampling computed styles over time. Select
  elements under `#storybook-root`, and wait for `load`, never `networkidle`.
- Name the story in the pull request, so reviewers can try the motion themselves.
