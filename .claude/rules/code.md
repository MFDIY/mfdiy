---
paths:
  - '**/*.{ts,tsx}'
---

# Code

- Keep the properties of props types, and of similar type definitions and key lists, in alphabetical
  order; doc comments travel with their key. The linter sorts destructuring, not types.
- Comment only what the code can't say. Exported components, hooks and props get a doc comment, one line
  where possible, with decision references; nothing else does. No comments on constants, refs, state,
  local functions or internal types, none explaining a small detail, and never one per tweak: put the
  reasoning in the commit message.
- `useEffect` is for synchronising with external systems only; derive values during render.
