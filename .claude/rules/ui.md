---
paths:
  - 'packages/ui/**'
---

# The builder's design system

- Read the design pages before changing a component's look or behaviour, and change the page in the
  same pull request when what's agreed changes (the `write-knowledge-page` skill): the chrome's look in
  `docs/knowledge/design/brand.md` (ADR-0005), how its components behave in
  `docs/knowledge/design/controls.md`, and how a number field writes numbers in
  `docs/knowledge/design/numbers.md`.
- Build interactive components on Base UI, wrapped in our own components and styled with the chrome's
  tokens (ADR-0033). Where Base UI has no part, build it here on `Box` and the styling contract
  (tokens, Sprinkles, style props; ADR-0032). Never handroll what either solves.
- How `PanelLayout`, `PanelTask` and `Sheet` place the builder's panels, and why, is in their doc comments;
  how the profile editor uses them is in the `builder` rule.
- Style Base UI's parts with `className={designSystem({ … })}`, or a function of the part's state
  (`state => designSystem({ backgroundColor: state.highlighted ? 'hover' : 'transparent' })`), so they
  reuse Sprinkles' classes. A `.css.ts` is only for what Sprinkles can't express, such as Base UI's CSS
  variables and `data-*` transition attributes.
- When a component starts using a new Base UI part, add it to `optimizeDeps.include` in
  `packages/config/vitest.ts`, or Vite reloads mid-run and story tests fail at random.
- Chrome colours are private tokens in `src/styles/themes/chrome.ts`, resolved from the `mfdiy` theme;
  style props expose them by role (`line`, `line.strong`, `line.bright`, `hover`, …), never as
  primitive steps.
- Parts of a field (an input and its buttons, a select and its ×) sit in one box from
  `Field/fieldStyles.ts`: `fieldBoxClass` brightens with hover, focus and press; `fieldButtonClass` is a
  square button behind a hairline that inherits the box's border colour. A group of options
  (SegmentedControl) keeps a fixed frame instead.
- Form components are controlled: the page owns the value.
- Keep ui's types cheap to check: every package type-checks ui's source, so a slow type here slows the
  check of every package that imports it, and CI's. A component generic over `Box`'s tag name casts its
  props to `BoxProps<T>` before spreading them on `Box`, as `Surface` and instruments' `Frame` do: spread
  uncast, TypeScript relates the attributes of every tag name, which once took 15 s of each check
  (issue #126). Callers are still checked against the component's own props.
- Put new shared pieces in `src/contexts` or `src/hooks`, and shared styles in `src/styles`, never in
  a component's folder: components already import each other across folders, which risks circular
  imports.
- A new component, or a new icon: the `create-ui-component` skill.
