---
paths:
  - '**/*.css.ts'
  - 'packages/instruments/src/primitives/**'
---

# Motion

- Every animation stops under `prefers-reduced-motion`: story screenshots rely on it.
- Story tests run with reduced motion, so they can't show that an animation runs: check it in a
  Storybook of your own, on a second port, as the `verify` skill's section 4 says.
- Name the story in the pull request, so reviewers can try the motion themselves.
