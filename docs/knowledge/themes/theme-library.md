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
imported and exported. Editing one is the [theme editor](theme-editor.md)'s; which theme an MFD wears
is in [Choosing a theme](choosing-a-theme.md). Players' themes work as their profiles do
([Saving profiles](../app/saving-profiles.md)), so what's the same isn't repeated here.

## How it works

### The Themes tab

The home page has two tabs in its header, after the logomark: **Profiles** (`/`) and **Themes**
(`/themes`), as the profile editor's page tabs are (`routes/home.tsx` over `profiles.tsx` and
`themes.tsx`). Themes lists the standard themes, then the player's own by name, as cards in `Tiles`,
each its preview over its name. Over the cards are **Import** and **New**; under them, a filter: **All**,
**Standard** or **Custom** (the player's own). Addresses come from `apps/app/src/paths.ts`.

- A card of the player's opens the theme in the theme editor, at `/theme/<id>`, and has "…" beside its
  name with **Rename**, **Duplicate**, **Export** and **Delete** (`ThemeDialog`), as a profile's card
  has.
- **Standard themes can't be changed**, so there's always a safe one to fall back to. Choosing one
  says so ("Cherenkov is a standard theme, so it can't be changed") and offers to **Duplicate** it as
  a starting point ("Cherenkov copy") or start a **New theme** (`BuiltInThemeDialog`). A standard
  theme's address, `/theme/cherenkov`, leads to Themes.
- **Deleting a theme** leaves the profiles and pages that wore it to the next theme in line, which the
  delete dialog says.

### A new theme starts from a seed

A theme editor never opens on a blank theme: a theme has dozens of primitives, a half-filled one looks
broken, and a few choices decide the rest (which way the scales run, how the greys are tinted, warning
and critical apart from the accent). **New** asks for a seed in a dialog
(`NewThemeDialog`), never a name; the theme is called "New theme" until it's renamed.

- **Display mode**, Dark or Light, dark by default: whether the scales run light from a dark background
  or dark from a light one.
- **The accent**, which it needs, then the **neutral**, **warning** and **critical**, which it
  doesn't. Left empty, each shows the colour it will take: the neutral a grey tinted towards the
  accent's hue (only a neutral's hue and strength count, up to a strongly tinted grey); warning and
  critical Cherenkov's gold and red in a dark theme, Paper's in a light one (`seedDefaults`).

`seedTokens` (`packages/instruments/src/theme/seed.ts`) builds each scale's nine steps from its colour,
pinning the accent, warning and critical at step 8, and gives every other primitive from Cherenkov's,
so a new theme is whole ([ADR-0014](../../adrs/ADR-0014-make-every-theme-set-every-primitive-itself.md); `seed.test.ts`).

### Kept on the bridge

One JSON file per theme in the data folder's `themes`, beside the profiles, with an id from the bridge
and a revision (`apps/bridge/src/themeLibrary.ts`); standard themes are never stored. Every device gets
every one of the player's themes in full, on connecting and whenever one changes (the `themes` message),
as any MFD may wear one. Requests are `theme-create`, `theme-save` (renaming is a save) and
`theme-delete`, refused when made to an older revision, as a profile's are. The app holds them in its
`DocumentStore` (`useThemes`, from `DocumentsProvider`).

New and Duplicate make the theme on the bridge at once and open it, as New profile does; one
abandoned stays until it's deleted.

### Saving, undo and redo

- **The theme editor's header** (`ThemeEditorHeader`) is one row, like the profile editor's: the
  logomark in the theme's accent, the theme's name (which renames it, saved by Save like any change),
  undo, redo, **Save** (primary while there's something to save), a menu (☰) with **Import** and
  **Export** (and undo and redo on a phone), and an exit (×) back to Themes.
- **Saved explicitly**, as profiles are. Leaving with unsaved changes asks Save, Discard or Keep editing;
  a save refused because the theme changed or was deleted on another device offers Save as new,
  Discard mine or Keep editing. Without unsaved changes, the theme editor follows saves made elsewhere.
- **Every change is a step**; a run of changes to one token is one step, as are an import and a
  rename, and history reaches back past a save (`apps/app/src/themes/themeEdit.ts`). Ctrl/⌘+Z undoes
  and Shift+Ctrl/⌘+Z or Ctrl+Y redoes, except while a text field has the focus, which undoes its own
  typing (`undoShortcut` in builder).

### Import and export

A theme file is the theme as the schema has it (its schema version, name and tokens), checked against
the schema when it's read, as anything from outside is (`themes/themeFiles.ts`). Export saves what's in
the theme editor, unsaved changes too, named after the theme. Import in the theme editor replaces the
open theme's tokens, keeping its name, as one step that Save keeps; Import on the Themes tab makes a
new theme from the file. A file that isn't a theme is refused with a toast.

## Open

- **A seed's roundness and thickness**: agreed, not built. Roundness would set `radius`, and thickness
  every thickness the contract has (`border.width`, `corner.width`, `light.rim.width`) to one value,
  each then changed on its own in the theme editor. Until then a seed copies Cherenkov's.
- Whether the delete dialog says how many profiles and pages wear the theme.
- Exporting a standard theme, from its dialog.
- The Themes tab and the home page are developer art, to be redesigned.
