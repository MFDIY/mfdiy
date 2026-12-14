---
name: create-standard-theme
description: Add a standard theme that ships with MFDIY: a name, a palette, every primitive set, its place in the list, the contrast checks and baselines. Use when a new look for every player is wanted. One token: `add-theme-token`; a font: `add-font`; choosing between candidates: `compare-looks`.
argument-hint: '[<Theme name>]'
---

# Create a standard theme

Standard themes are the looks every player starts from, picked in the profile editor and the app's
Themes tab. Each is whole, setting every primitive itself (ADR-0014), and takes every colour from its
own palette (ADR-0013), so the checks can hold it to its contrast. What's agreed about the set, and
the checks each theme passes, is on [Standard themes](../../../docs/knowledge/themes/standard-themes.md);
the `themes` rule loads with the files.

## 1. The idea, chosen by a code owner

- Root it in a real display, a material or a light (the `looks` rule), and say what it adds that the
  set lacks: the page lists the themes and what each is after.
- **Its name**: evocative, after what makes its light or its surface, never a plain colour word, the
  game's terms or a brand. Offer a short, grouped shortlist with a recommendation (the `themes` rule).
- **Its look**: build two to four candidates as palettes, shown side by side in a temporary story
  (`compare-looks`; `git show 4ad24b6` compared candidates this way), and finish only the one chosen.

## 2. Write it

In `packages/instruments/src/theme/themes.ts`, after the others, copying the shape of the closest one
(`git show 36c62a1` added Kitty Cat; `git show b3b96fe`, Safelight):

```ts
/** <What it's after, in a sentence.> */
export const <camelName>: Theme = { name: '<Theme name>', schema: THEME_SCHEMA_VERSION, tokens: { … } };
```

- **The palette**: the four scales `neutral`, `accent`, `warning` and `critical`, steps `.1` to `.9`,
  counting contrast away from the background (a light theme reverses them). The contract page says
  what each scale is for.
- **Every primitive** set here, never spread from another theme. Every colour that isn't a palette
  step names one.
- **Fonts** from `bundledFonts` (`packages/schema/src/tokens.ts`); a font not there yet: `add-font`
  first.

## 3. Offer it

- Add `{ id: '<kebab-id>', theme: <camelName> }` to `themeOptions` in the same file. Its place is the
  order players see. The `id` is saved in profiles, so it never changes once shipped.
- Everything else follows from `themeOptions`: the pickers, the Themes tab, Storybook's theme toolbar,
  the site.
- Add it by hand to the `themes` map in `packages/instruments/src/theme/themes.test.ts`, with its
  import: only themes in that map get the contrast and distinctness checks, and nothing fails if it's
  missing.

## 4. Check it

```sh
npm test -w @mfdiy/instruments
npm run typecheck -w @mfdiy/instruments
npm run test:stories:changed
```

- `themes.test.ts` checks that every primitive is set, every colour comes from the palette, text
  contrasts with the background and surface, and steps stay distinct. A failure is the palette to
  fix, never the check (the page's "Held to their checks").
- Baselines that show the list of themes move: `Built In Themes` in the instruments, the profile
  editor's and the properties panel's theme pickers. Read each (`verify`, section 2).
- Look at it on every widget, in every alert state, in Storybook: `Instruments/Showcase` with the
  theme picked in the toolbar (`npm run dev -w @mfdiy/instruments`). Name that story in the pull
  request.

## 5. Record it

- Add it under "The themes" in `docs/knowledge/themes/standard-themes.md`, and under "Monochrome
  themes" if it is one (`write-knowledge-page`).
- The landing page's hero shows a chosen few (`docs/knowledge/site/hero.md`); add it there only if a
  code owner asks.

## Before committing

- [ ] A code owner chose the name and the look.
- [ ] Every primitive set, every colour a palette step; no other theme spread in.
- [ ] In `themeOptions` with a lasting `id`, and in `themes.test.ts`'s `themes` map; its tests pass.
- [ ] Changed baselines read and listed in the commit.
- [ ] `standard-themes.md` lists it.
