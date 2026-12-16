---
name: add-widget-option
description: Add an option to a widget type, a setting players change in the properties panel: its kind and default, reading it, the primitive's prop, saved profiles, stories. Use when a widget needs a new choice. A new type: `create-widget`; a look a theme sets: `add-theme-token`.
argument-hint: '[<widget> <option>]'
---

# Add a widget option

An option is a setting of one widget, kept in the profile and changed in the properties panel: the
Bar's orientation, the Readout's box. The manifest declares it, and the panel draws its field from
that alone. Not everything is an option, so check first:

- **A look every widget of a theme shares** is a theme token (`add-theme-token`): every look on an MFD
  comes from its theme (the `principles` rule).
- **Something about the signal** (its alerts, history, steady numbers) is an input's setting, set per
  input ([Widget types](../../../docs/knowledge/widgets/widget-types.md#primitives-and-widgets)).
- **A choice between looks** is a code owner's, made from options side by side before it becomes an
  option players get: invoke `compare-looks`.

The widget's own page in `docs/knowledge/widgets/` says what's agreed about it; read it first.

## 1. Declare it

In `packages/instruments/src/widgets/widgets.tsx`, add it to the widget's options (`barOptions`), which
its manifest lists and its component reads. Its kinds are the `OptionSpec` type in
`widgets/manifest.ts`: `string`, `number` (with `min` and `max`), `boolean`, or `choice` (with
`choices`). Give it:

- a `label` in the glossary's words (add a new term to `docs/knowledge/design/glossary.md` first);
- a `default`, which is what every saved widget without the option shows;
- a `description` where the label alone doesn't say what it does (the panel shows it in a hint);
- `withoutAction` if it applies only while the widget has no action (the panel hides it then).

Reuse a shared spec (`labelOption`, `decimalsOption`, `digitsOption`) where one fits: an option keeps
its value when a player swaps the widget's type only if the new type has the same key and kind.

## 2. Read it

In the widget's component, `readOption(props, '<key>', <type>Options.<key>)`, never `props.options`
itself: it takes the default from the spec, so an unset option draws what the panel shows, and returns
a `choice` as one of its values.

`widgets/options.test.tsx` checks every option of every type by itself: unset draws the default, and
every other value draws differently. It draws each widget on one number, with no action: an option that
changes nothing there needs the test to draw it where it does, never an exception.

Pass it to the primitive as a prop, sorted among the others (the `code` rule), and draw it in
`primitives/<Type>.tsx` and its `.css.ts`, with the widget's own tokens: a colour or size it needs
that no token gives is a new token: invoke `add-theme-token` with its name. Add a story, or args on an existing one, for each value in
`primitives/<Type>.stories.tsx`.

## 3. The properties panel

Usually nothing: `optionField` in `packages/builder/src/properties/WidgetProperties.tsx` draws a
switch, number field, segmented control or text field from the kind, in the manifest's order. A kind
it doesn't draw means extending both `OptionSpec` and `optionField`: raise that first.

## 4. Saved profiles

- **A new option needs no migration**: a widget that never set it takes the default.
- **Changing a default** changes every saved widget that never set the option, silently. Say so in
  the pull request.
- **Renaming an option or changing what its values mean** needs a migration in
  `packages/schema/src/migrations.ts` and a new `DOCUMENT_SCHEMA_VERSION` (`migrateWidgetV1` there is
  an example). Raise it before doing it.

## 5. Check it

```sh
npm run typecheck -w @mfdiy/instruments -w @mfdiy/builder
npm test -w @mfdiy/instruments -w @mfdiy/builder
npm run test:stories:changed
```

The widget's properties panel stories in the builder change, and so does any editor story with
that widget selected (`PageEditor`'s): read each new baseline, as `verify` says. Past options to copy: `git show 6fbc2ad` (the Readout's Boxed, a switch),
`git show 3463f2d` (the Label's alignment, a choice that applies only without an action).

## Before committing

- [ ] It's a setting of one widget, not a theme's look or an input's setting.
- [ ] Declared in the manifest with a label from the glossary and a default; read with
      `readOption` from the same spec.
- [ ] Drawn by the primitive, with a story for its values.
- [ ] Saved profiles still read as before, or the change of default is named in the pull request.
- [ ] Changed baselines read and listed in the commit.
- [ ] The widget's page says what's agreed about the option: invoke `write-knowledge-page` with
      `update widgets/<type>`.
