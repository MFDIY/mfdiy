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
- Say why an obvious change fails in the doc comment of the exported thing it's about, in a sentence
  ("Never fitted to the values in view, which makes jitter look like wild swings"), and only if a careful
  reader couldn't work it out (ADR-0050). What must hold across several files is a scoped rule.
- Cite the record that holds the decision (`ADR-0016`), or in an area that still has knowledge pages, the
  page's path in `docs/knowledge/` (`design/numbers.md`), once per comment and without the heading, which
  may be renamed. `npm run check:context` checks both.
- `useEffect` is for synchronising with external systems only; derive values during render.
