---
name: create-widget
description: Add a widget type to the MFD: the problem it solves, its primitive, tokens, manifest, theme editor section, stories, page. Use when players need a new way to show the game's data. An option on an existing widget: `add-widget-option`; one token: `add-theme-token`; a control: `create-ui-component`.
argument-hint: '[<Type>]'
---

# Create a widget

A widget type shows the game's data in a way clearly better than a plain number. It's two parts: a
**primitive** that draws, pure, knowing nothing of signals, and a **manifest** that connects it to
signals and actions. Every other part of MFDIY (the widget library, the properties panel, the canvas,
the app, the site) reads the manifests, so a new type registers in one place. What a widget is, and
the contract every type meets, is on [Widget types](../../../docs/knowledge/widgets/widget-types.md);
the `widgets` and `instruments` rules load with the files.

## 1. The problem first

- Start from a problem players have, not a widget: the Open issues on the widget types page (#71 to
  #75) are where new types come from. Read the issue's success criteria.
- Check it can't be an option on a type that exists (`add-widget-option`), and that it needs no touch
  interaction of its own: there's no Button widget, as any widget can take an action (ADR-0016).
- Its look, motion and layout are a code owner's choice, made from options side by side
  (`compare-looks`); its words go into the glossary first (the `words-players-read` rule).
- Agree the type with a code owner before building.

## 2. The primitive

`packages/instruments/src/primitives/<Type>.tsx` and `<Type>.css.ts`, modelled on the closest
primitive (`Light.tsx` is the smallest).

- Built on `Frame`, sized in the cell's units, never pixels (the `instruments` rule, ADR-0018). The
  widget wraps it in a `CornerBox` or a `Pressable` (`pressable(…)` in `widgets.tsx`), not the
  primitive.
- Exported from `packages/instruments/src/index.ts` with its props type, as the theme editor's
  specimens import it from there.
- Its looks from `token()` only; pressable parts through `pressHandlers` (the `instruments` rule).
- It meets the widget types page's "What every widget does": nothing drawn past its border, the
  shared blink while critical, its corner box as wide as its outline.
- Pure logic (a scale, a layout) in a module of its own with a unit test (`barScale.ts`,
  `barScale.test.ts`).
- `<Type>.stories.tsx`, titled `Primitives / <Type>`, with the `mfdFrame` decorator, as
  `Light.stories.tsx` does: a story per state, alerts and reduced motion included.

## 3. Its tokens

Every look is a component token named `<type>.*`: add them with `add-theme-token`. Two steps are
particular to a new type:

- Add `<type>: ['<Type>.css.ts']` to `owners` in `packages/instruments/src/theme/tokenGraph.test.ts`.
- Add a section for it to `themeSections` in `packages/builder/src/themeEditor/sections.ts`
  (`widget: true`, its tokens and a specimen), and its specimen to `specimens` in `specimens.tsx`
  beside the others'.

## 4. The widget and its manifest

In `packages/instruments/src/widgets/widgets.tsx`, beside the four built:

- **`<Type>Widget(props: WidgetProps)`**: reads its options with `readOption` and its labels with
  `inputLabel`, and wraps what it draws in `pressable(…)` if it can take an action.
- **`<type>Manifest: WidgetManifest`**: the fields are documented on the type in
  `widgets/manifest.ts`. Its `inputs` say which kinds of signal it accepts (and whether it needs a
  bounded one); its `options` are what the properties panel shows, in a constant the component
  reads too (`barOptions`; `add-widget-option` for each);
  `defaultSize` is the shared one; `tokens` lists the tokens it reads, with `...pressTokens` if it's
  `actionable`.
- Add the manifest to the list that builds `widgetManifests` at the bottom of the file, and export it
  from `packages/instruments/src/index.ts`.

Nothing else registers it, and the document's schema takes any type, so no schema changes. If
another package seems to need code for this type, the manifest is missing something: raise it.

## 5. Stories and tests across packages

- Add it to `Instruments/Showcase` (`packages/instruments/src/Instruments.stories.tsx`) and to
  `AllWidgets` in `Pressable.stories.tsx`.
- In the builder: a story of its properties in `packages/builder/src/properties/PropertiesPanel.stories.tsx`,
  and, where swapping to or from it keeps or drops something the others don't, a case in
  `properties/editing.test.ts`.
- Its preview in the widget library shows it **when it matters**, never idle (the widget types page):
  set `previewAlerting` or `previewShrunk` in the manifest if it needs them.

```sh
npm run typecheck -w @mfdiy/instruments -w @mfdiy/builder
npm test -w @mfdiy/instruments -w @mfdiy/builder
npm run test:tokens -w @mfdiy/instruments
npm run test:stories
```

`instruments` is shared, so run every story; read every new and changed baseline (`verify`,
section 2), and check its motion in your own Storybook (`verify`, section 4). Every builder story
that shows the widget library moves, as it lists one more type: `PageEditor`, `ProfileEditor` and
the properties panel's `Picking Type`.

## 6. Where players meet it

- Starter profiles (`packages/adapter-star-citizen/src/starterDocuments.ts`) and the landing page's
  MFDs, if a code owner wants it there.
- The social card shows one of each widget: add it to `site/src/social/showcase.ts` and retake the
  picture (`update-social-card`).

## 7. Its page

`docs/knowledge/widgets/<type>.md` with `write-knowledge-page`: what it's for, what's agreed about how
it looks and behaves, and what's on trial. Add it to "The types built" on the widget types page, and
to the widgets list in `docs/knowledge/README.md`.

## Before committing

- [ ] A code owner agreed the type, and chose its look from options side by side.
- [ ] The primitive is pure, built on `Frame`, sized in cells, styled only by its own tokens.
- [ ] Its tokens own a section in the theme editor; `npm run test:tokens -w @mfdiy/instruments`
      passes.
- [ ] Its manifest is in `widgetManifests` and exported; no other package has code for this type.
- [ ] In the Showcase, `AllWidgets`, a properties panel story and the swap tests; every baseline read.
- [ ] Its words in the glossary; its page written and linked; the social card retaken.
