---
paths:
  - 'packages/ui/**'
---

# The builder's design system

- How the chrome looks and behaves is in `docs/knowledge/design/`: read the brand and controls pages
  before changing a component's look or behaviour (ADR-0005).
- Build interactive components on Base UI, wrapped in our own components and styled with the chrome's
  tokens (legacy 0003). Bonsai is the styling contract (tokens, Sprinkles, `Box`) and a reference for
  patterns; fork one of its components only where Base UI has no part. Never handroll what either
  solves.
- How `PanelLayout`, `PanelTask` and `Sheet` place the builder's panels is in
  `docs/knowledge/builder/panels-and-sheets.md`.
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
- Put new shared pieces in `src/contexts` or `src/hooks`, never in a component's folder: components
  already import each other across folders, which risks circular imports.
- For a new icon, add its Material Symbols name to `scripts/generate-icons.ts` and run
  `npm run icons -w @mfdiy/ui` (weight 300).
