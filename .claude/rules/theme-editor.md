---
paths:
  - 'packages/builder/src/themeEditor/**'
  - 'packages/builder/src/themes/**'
  - 'packages/builder/src/header/ThemeEditorHeader.tsx'
  - 'packages/instruments/src/theme/seed.ts'
  - 'apps/app/src/themes/**'
  - 'apps/app/src/routes/theme{,s}.tsx'
  - 'apps/bridge/src/themeLibrary.ts'
  - 'site/src/themes/**'
---

# Making themes

Where players make, change and keep their own themes, without writing a theme file: the Themes tab
(`apps/app/src/routes/themes.tsx`), the theme editor (`packages/builder/src/themeEditor`,
`Builder / ThemeEditor` in Storybook) and the library on the bridge. What a theme is and holds is the
`themes` rule. What's particular to one part is in its doc comment, so read that before changing it.

## The Themes tab

- Never let a standard theme be changed, so there's always a safe one to fall back to. Choosing one offers
  to duplicate it as a starting point or to start a new theme, and a standard theme's address leads to
  Themes.
- Deleting a theme leaves the profiles and pages that wore it to the next theme in line, and the delete
  dialog says so.

## A new theme starts from a seed

- Never open the theme editor on a blank theme: a theme has dozens of primitives, a half-filled one looks
  broken, and a few choices decide the rest (which way the scales run, how the greys are tinted, warning
  and critical apart from the accent). New asks for a seed (`ThemeSeed`), never a name.
- Make the seed give every primitive, so a new theme is whole (ADR-0014, `seed.test.ts`).

## Keeping and saving

- Keep each of the player's themes as a file of its own on the bridge, beside the profiles; never store a
  standard theme. Send every device all of them, kept up to date, as any MFD may wear one.
- Save a theme only when the player presses Save, as a profile is (the `app` rule, ADR-0041), with the
  same questions on leaving and on a conflict with another device. New and Duplicate make the theme on
  the bridge at once and open it, as New profile does.
- Make every change an undo step: a run of changes to one token is one step, as are an import and a
  rename, and history reaches back past a save. The undo and redo keys are the profile editor's.
- Check a theme file against the schema when it's read, as anything from outside is (the `schema` rule),
  and refuse one that isn't a theme, saying so. Export saves what's in the theme editor, unsaved changes
  too. Import in the theme editor replaces the open theme's tokens, keeping its name, as one step; on the
  Themes tab it makes a new theme.

## The theme editor

- Lay it out as one column as wide as the narrowest phone, so it's the same on every device. Where two
  columns fit, a section's head (its title, widget and drawing) sits beside its fields and stays in view as
  they scroll.
- Make the sections follow the token graph, from what gives a theme its identity to what refines it, each
  holding the tokens of one thing; every token is in exactly one (`sections.test.ts`).
- Head each section with its widget drawn as on the reference screen (`referenceScreen.ts`), so a theme
  looks the same while it's made on a phone or a PC. Never magnify it, which would show its labels larger
  than they can be on an MFD, and give every section's widget the same cells, so they compare. Show it in
  each state that changes its colours, so a value set for one, such as a critical glow, shows.
- Pick every colour but the palette's own steps from the palette, keeping the step's name, so the colour
  follows the step (ADR-0013). Only the palette's steps take any colour.
- Show, in a field without a value of its own, the token it follows as its placeholder, and a colour's
  swatch what that resolves to, so a player sees what they'd change.
- Type lengths in units, never pixels or a CSS unit (ADR-0009), and keep the blink's on and fade within
  the beat (`withBeatKept`, ADR-0010).
- Draw a technical drawing from the theme's values, so it changes as they're edited, in the interface's
  colours: the theme's colours are only in the widget.
