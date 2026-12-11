---
paths:
  - '**/*.stories.tsx'
  - 'packages/*/.storybook/**'
---

# Stories

- Stories are the UI tests (ADR-0043, `docs/knowledge/development/testing.md`): keep components driven by props, so every state worth checking
  can be a story. The `verify` skill says how to run and update them.
- Every component has a Documentation page (`autodocs`) and a `Default` story whose props are all
  `undefined` or their default values. Pages of examples that aren't a component (`Instruments/Tokens`)
  opt out with `!autodocs`.
- Every prop with a fixed set of values (variant, size, width, …) is picked from a list. Export the
  values from the component (`variants` in `Button/props/Variant.ts`) and build the control from them
  (`createArgTypeFromConditionalStyleProp` from `packages/ui/.storybook/` in `ui`, a `select` control
  elsewhere), so Storybook can't drift from the code.
- Boolean props get `false` in the story's `args` (otherwise the control shows a "Set boolean" button
  instead of a toggle), and props that take content (`children`, `actions`, other elements) get
  `control: false`.
- Stories of form components hold the value in local state, keyed on the control, so the field can be
  used in Storybook (`TextField.stories.tsx`); Storybook's `useArgs` doesn't re-render in story tests.
