---
name: create-ui-component
description: Add a component to `packages/ui`, the builder's design system: Base UI part or `Box`, props, export, stories and baselines, icons. Use when the builder, app or site needs a control ui lacks. MFD primitives and widgets: `create-widget`; options for a look: `compare-looks`; checks: `verify`.
argument-hint: '[<Name>]'
---

# Create a ui component

`packages/ui` holds every interactive part of the builder's chrome, so the app, the builder and the
site never handroll one (ADR-0033) and every control looks and behaves alike (ADR-0005). There is no
generator: each component is copied in shape from a sibling. The `ui`, `styling`, `layout` and
`stories` rules load as you touch the files and hold the musts; this skill puts them in order.

## 1. Is it really new?

- Look for it first: `packages/ui/src/components/index.ts` lists every component, and Storybook shows
  them (`npm run dev -w @mfdiy/ui`, port 6006). A variant or a prop on an existing component is
  usually the answer.
- Read `docs/knowledge/design/controls.md` (size, states, lists, groups, sheets), and
  `docs/knowledge/design/brand.md` if it brings a look of its own.
- **Base UI first.** If Base UI has the part (its docs list them; ui imports them by subpath, such as
  `@base-ui/react/switch`), wrap it. Otherwise build it here on `Box` and the styling contract.
- A new look or interaction is a code owner's choice: invoke `compare-looks` to build the options
  before finishing one.

## 2. The folder

Copy the shape of the closest sibling. Good models:

| Kind                            | Model                            | Commit             |
| ------------------------------- | -------------------------------- | ------------------ |
| A Base UI control with a state  | `Switch/` (with `Switch.css.ts`) | `git show b6e9196` |
| A Base UI field with a popup    | `Select/`                        | `git show a69364b` |
| A field with buttons and icons  | `NumberField/`                   | `git show fb43744` |
| A popup layered over the chrome | `Toggletip/`                     | `git show 6bc11a1` |

In `packages/ui/src/components/<Name>/`:

- **`<Name>.tsx`** exports `<Name>` and `<Name>Props`, each with a one-line doc comment (the `code`
  rule). Base UI parts are styled with `designSystem(…)` from `src/styles/design-system.ts`, as the
  `ui` rule says; a field's box and buttons come from `Field/fieldStyles.ts`; a popup takes its layer
  from `usePopupLayer()` (`src/contexts/PopupLayer`), as `Toggletip.tsx` does.
- **`props/<Prop>.ts`** for each prop with a fixed set of values: the list and its type
  (`Button/props/Variant.ts`), re-exported from `<Name>.tsx`, so the story's control is built from it.
- **`<Name>.css.ts`** only for what style props can't say (the `styling` rule): `data-*` states, Base UI's
  CSS variables, pseudo-elements.
- Anything another component will share goes in `src/contexts` or `src/hooks`, and styles in
  `src/styles` (`switch.ts`, shared by `Switch` and `Field`), never in this folder (the `ui` rule).

## 3. Wire it in

- Export it from `packages/ui/src/components/index.ts`, beside its neighbours. Consumers import from
  `@mfdiy/ui/components`; `package.json` needs no change.
- A Base UI part no component used before goes into `optimizeDeps.include` in
  `packages/config/vitest.ts`. Nothing fails at once if you forget: story tests start failing at
  random later, when Vite reloads mid-run.
- A new icon: add its Material Symbols name to `packages/ui/scripts/generate-icons.ts`, then:

  ```sh
  npm run icons -w @mfdiy/ui
  ```

  It rewrites `src/components/Icon/paths.ts`, and the Icon story's `All` baseline changes with it.

## 4. Stories

`<Name>.stories.tsx`, titled `Components / <Name>` (`Layout / <Name>` for a layout component). The
`stories` rule holds the conventions: a `Default` story at the defaults, controls built from the
exported lists with `createArgTypeFromConditionalStyleProp` (`packages/ui/.storybook/`), booleans
`false`, content props `control: false`, form values kept in local state (`Switch.stories.tsx`). The
`autodocs` and `visual` tags come from `packages/ui/.storybook/preview.tsx`; don't repeat them.

- A story for each state worth checking: disabled, invalid, long text, narrow, open. Hidden test
  stories are tagged `!dev` (`verify`).
- Run them, and read each story's screenshot in `packages/ui/.vitest/screenshots/`; CI makes their
  baselines (`verify`):

  ```sh
  npm run test:stories -w @mfdiy/ui -- src/components/<Name>
  ```

- Hover, focus and press: look in your own Storybook, as `verify` says.

## 5. Use it

Replace the handrolled or native element that needed it, in the same pull request, so the component
starts with a user. Stories of the screens that change show the swap: run
`npm run test:stories:changed` and accept only the differences you meant.

## Before committing

- [ ] Nothing in ui already did this; Base UI's part is used if there is one.
- [ ] Props sorted, each with a doc comment; fixed values exported as lists and built into controls.
- [ ] No `className` or `style` from consumers, and the `.css.ts` holds only what style props can't.
- [ ] Exported from `components/index.ts`; any new Base UI part is in `optimizeDeps.include`.
- [ ] A `Default` story and a story per state; every new baseline read.
- [ ] Invoke `verify`. For ui that's `npm run typecheck -w @mfdiy/ui`, then everything ui's consumers render
      (`npm run test:stories`), as ui is shared.
- [ ] If the look was a choice, a code owner made it, and `controls.md` says what's agreed: invoke
      `write-knowledge-page` with `update design/controls`.
