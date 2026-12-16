---
name: add-theme-token
description: Add an `--mfd-*` theme token: its tier and fallback, the part that reads it, every theme that must set it, the theme editor's section, and the checks on the token graph. Use when a look on the MFD needs a value a theme can set. A whole theme: `create-standard-theme`; a font: `add-font`.
argument-hint: '[<token.name>]'
---

# Add a theme token

Every look on an MFD comes from a theme token, so a theme restyles every widget without touching its
code (ADR-0004). A token joins a layered graph (primitive → semantic → component, ADR-0006) that
tests hold to its rules, and themes, the theme editor and saved files all follow from one list. What
the tiers mean and how the graph must stay is on [The theme contract](../../../docs/knowledge/themes/contract.md);
what a value may be, on [Theme values](../../../docs/knowledge/themes/values.md). The `themes` and
`instruments` rules load with the files.

## 1. Name it, and find its tier

Read the contract page first, then decide:

- **Component** (`bar.track.radius`): one part of one widget. Most new tokens are these. It falls back
  to a token of its own part, or to a semantic one, never to another widget's.
- **Semantic** (`text.dim`, `status.warning`): what something means, shared between widgets. It falls
  back to a primitive.
- **Primitive**: a raw value with no fallback. Rare, as every theme must then set it (ADR-0014).

A token arrives with the feature that reads it: one nothing reads fails the graph test. Name colours
by meaning, never by hue (the `widgets` rule). A new kind of value (a `type` not in `tokenTypes`) is a
bigger change: raise it before building.

## 2. Declare it

Add it to `tokens` in `packages/schema/src/tokens.ts`: `tier`, `type`, `description` (the theme editor
shows it as the field's hint, so write it for players), and `fallback` unless it's a primitive. Keep
it beside its part's other tokens.

Nothing else declares it: `vars` in `packages/instruments/src/theme/contract.css.ts`, the theme schema
and the theme editor's field all follow from `tokens`. Adding a token needs no new schema version and
no migration, as a theme without it falls back.

## 3. Read it

- In the part's `.css.ts`, through `token('<token.name>')` (the `instruments` rule), with the name
  written out: the graph test finds reads by their literal names.
- A new widget part: add its owner file to `owners` in
  `packages/instruments/src/theme/tokenGraph.test.ts`. A primitive turned into a variable of its own by
  `applyTokens.ts` (as `light.fill` is) goes in `readByApplyTokens` there.
- The chrome reads a token only through `shared(…)` in `packages/ui/src/styles/themes/chrome.ts`, and
  only if the brand needs it (ADR-0005).

## 4. If it's a primitive: every theme sets it

- `cherenkov` and every other standard theme in `packages/instruments/src/theme/themes.ts`, and the
  brand's `mfdiy` in `packages/ui/src/styles/themes/mfdiy.ts`. TypeScript catches only `cherenkov` and
  `mfdiy`; `themes.test.ts` catches the rest.
- A colour names a palette step, never a hex (the `themes` rule, ADR-0013).
- The value is each theme's look, so propose them. Where they differ by eye, a code owner chooses: invoke
  `compare-looks`.

## 5. The theme editor

Add the token to exactly one section's `tokens` in `themeSections`
(`packages/builder/src/themeEditor/sections.ts`), beside its part's others. Its field comes from its
`type`; nothing else lists it. `sections.test.ts` fails until it's in one section.

A manifest's `tokens` (`packages/instruments/src/widgets/widgets.tsx`) list what a widget reads for
per-widget overrides, which aren't built yet: add the token there too, to keep the list whole.

## 6. Check it

```sh
npm run test:tokens -w @mfdiy/instruments
npm test -w @mfdiy/schema -w @mfdiy/instruments -w @mfdiy/builder
npm run typecheck -w @mfdiy/schema
npm run test:stories:changed
```

`test:tokens` fails on a sideways fallback, a type that doesn't match its fallback's, a token nothing
reads, or a read from a file that doesn't own the token. Expect the theme editor's baselines to move,
and `Instruments/Tokens` for a semantic token; read each one, as `verify` says.

## Renaming or removing a token

That changes the theme format: `THEME_SCHEMA_VERSION` goes up, with a migration in
`packages/schema/src/migrations.ts`. Saved themes aren't migrated yet, so a bump makes every saved
theme vanish from the player's library (issue #97). Raise it with a code owner before doing either.

## Before committing

- [ ] The tier and fallback follow the contract page; the description is written for players.
- [ ] Read through `token()` with its name written out; `npm run test:tokens -w @mfdiy/instruments`
      passes.
- [ ] A primitive is set by every theme, the brand's included, from a palette step.
- [ ] In exactly one theme editor section, and in its widget's manifest `tokens`.
- [ ] Changed baselines read and listed in the commit.
- [ ] If what's agreed changed: invoke `write-knowledge-page` with `update themes/contract` or
      `update themes/values`.
