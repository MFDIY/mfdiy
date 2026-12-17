---
code:
  - apps/app/src/routes/themes.tsx
  - apps/app/src/routes/theme.tsx
  - apps/app/src/themes/
  - apps/bridge/src/themeLibrary.ts
  - packages/builder/src/themes/
  - packages/instruments/src/theme/seed.ts
  - packages/schema/src/protocol.ts
decisions:
  - ADR-0014
---

# The theme library

The player's own themes: where they're listed, how a new one is made, and how they're kept, saved,
imported and exported. Editing one is the [theme editor](theme-editor.md)'s; which theme an MFD wears is
in [Choosing a theme](choosing-a-theme.md). Players' themes work as their profiles do
([ADR-0041](../../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md)), so what's the same isn't repeated here. Start at
`apps/app/src/routes/themes.tsx`.

## How it works

### The Themes tab

The home page has two tabs, **Profiles** and **Themes**, each an address of its own. Themes lists the
standard themes, then the player's own by name, as cards, each its preview over its name, with **Import**
and **New**, and a filter: **All**, **Standard** or **Custom** (the player's own).

- A card of the player's opens the theme in the theme editor, and has "…" with **Rename**,
  **Duplicate**, **Export** and **Delete**.
- **Standard themes can't be changed**, so there's always a safe one to fall back to. Choosing one says
  so and offers to **Duplicate** it as a starting point or start a **New theme**. A standard theme's
  address leads to Themes.
- **Deleting a theme** leaves the profiles and pages that wore it to the next theme in line, which the
  delete dialog says.

### A new theme starts from a seed

A theme editor never opens on a blank theme: a theme has dozens of primitives, a half-filled one looks
broken, and a few choices decide the rest (which way the scales run, how the greys are tinted, warning
and critical apart from the accent). **New** asks for a seed, never a name; the theme is called
"New theme" until it's renamed.

- **Display mode**, Dark or Light: whether the scales run light from a dark background or dark from a
  light one.
- **The accent**, which it needs, then the **neutral**, **warning** and **critical**, which it doesn't.
  Left empty, each shows the colour it will take; a neutral is a grey tinted towards the accent's hue.

The seed gives every primitive, so a new theme is whole
([ADR-0014](../../adrs/ADR-0014-make-every-theme-set-every-primitive-itself.md); `seed.test.ts`).

### Kept on the bridge

Each theme is a file of its own on the bridge, beside the profiles; standard themes are never stored.
Every device has all the player's themes, kept up to date, as any MFD may wear one. A save, rename or
delete made to an older version is refused, as a profile's is. New and Duplicate make the theme on the
bridge at once and open it, as New profile does; one abandoned stays until it's deleted.

### Saving, undo and redo

- **The theme editor's header** is one row, like the profile editor's: the logomark in the theme's
  accent, the theme's name (which renames it, saved by Save like any change), undo, redo, **Save**
  (primary while there's something to save), a menu (☰) with **Import** and **Export** (and undo and
  redo on a phone), and an exit (×) back to Themes.
- **Saved explicitly**, as profiles are, with the same questions on leaving and on a conflict with
  another device. Without unsaved changes, the theme editor follows saves made elsewhere.
- **Every change is a step**; a run of changes to one token is one step, as are an import and a rename,
  and history reaches back past a save. The undo and redo keys are the profile editor's, and leave a
  text field with the focus to undo its own typing.

### Import and export

A theme file is checked against the schema when it's read, as anything from outside is. Export saves
what's in the theme editor, unsaved changes too, named after the theme. Import in the theme editor
replaces the open theme's tokens, keeping its name, as one step that Save keeps; Import on the Themes tab
makes a new theme from the file. A file that isn't a theme is refused, saying so.

## Open

- **A seed's roundness and thickness**: agreed, not built. Roundness would set the theme's roundness,
  and thickness every thickness the contract has to one value, each then changed on its own in the theme
  editor. Until then a seed copies Cherenkov's.
- Whether the delete dialog says how many profiles and pages wear the theme.
- Exporting a standard theme, from its dialog.
- The Themes tab and the home page are developer art, to be redesigned.
