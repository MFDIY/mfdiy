---
code:
  - packages/instruments/src/theme/themes.ts
  - packages/instruments/src/theme/ThemeOptionsContext.ts
  - packages/instruments/src/theme/ThemePreview.tsx
  - packages/schema/src/library.ts
  - packages/builder/src/properties/ThemeField.tsx
  - packages/builder/src/properties/ProfileProperties.tsx
  - packages/builder/src/properties/PageProperties.tsx
  - apps/app/src/documents/NewProfileDialog.tsx
decisions:
  - ADR-0012
---

# Choosing a theme

Which theme an MFD wears. A profile never holds or points at a theme: every choice of theme is the
player's, kept with their library on the bridge, so a profile shared with another player wears that
player's themes and never depends on themes they don't have ([ADR-0012](../../adrs/ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md)). See `Theme/ThemePreview` and
the profile editor's properties panel in Storybook (`Builder/ProfileEditor`).

## How it works

### The theme shown

A page wears the first of these that's set (`shownTheme` in `packages/instruments/src/theme/themes.ts`):

1. the player's theme for **this page** of this profile;
2. the player's theme for **this profile**;
3. the **default**, Cherenkov ([Standard themes](standard-themes.md)).

A choice may be any theme the player has, standard or their own. A theme that no longer exists, such
as a deleted one, counts as not set, so the next layer shows. Every device showing a profile wears the
same theme; there's no choice per device.

The options are the standard themes first, then the player's own by name (`themeOptions`, and the
player's from the bridge through `ThemeOptionsContext` / `useThemeOptions`, filled by the app's
`DocumentsProvider`; `findThemeOption` looks one up).

### Where the choice is kept

Beside the profile in its saved file on the bridge, never inside the profile: `themes` on the stored
document (`ProfileThemes` in schema), holding the profile's theme and each page's, by id. So a choice
never travels with an exported profile. Deleting a profile drops its choices; duplicating one copies
them; a page's choice goes when the page does, and duplicating a page copies it.

### Choosing in the profile editor

- **Choosing a theme is an edit like any other**: it goes through the profile editor's draft, with undo
  and redo, is kept by Save, and is asked about when leaving with unsaved changes. Displays follow only
  what's saved.
- **A new profile** asks for its shape, then its theme (`NewProfileDialog`), in two steps. The theme
  step can be skipped, leaving the profile without a theme of its own (it wears Cherenkov), and the
  profile editor opens. Players find themes from the start this way.
- **The profile's properties** have a Theme field (`ThemeField`). With none chosen, Cherenkov's card
  is dashed, as the theme worn.
- **A page's properties** say whether the page uses the profile's theme or overrides it, naming it;
  "profile's theme" is a link that shows the profile's properties (`TextButton`). **Reset** makes the
  page wear the profile's again. The profile's theme's card is dashed while the page has none of its
  own, and choosing the profile's theme on a page is the same as Reset, so the page keeps following the
  profile.
- What's chosen is worn at once by the canvas and the profile editor's logomark; the shown profile wears it once it's saved.

### Theme previews

Themes are picked from cards, one per theme with its preview over its name (`ChoiceCards` in ui), here
and on the Themes tab ([Theme library](theme-library.md)). A preview (`ThemePreview`) is a stylised
specimen drawn from the theme's own tokens, not real widgets, as it must read at a card's size:

- a widget's box on the theme's surface, holding the theme's name (scrolling once if it's cut,
  `Marquee`), "Aa" and 067 in its fonts for words and for numbers, drawn as a Readout draws them (a
  dimmed leading zero, a smaller decimal), and a bar;
- three Lights beside it on the background: critical ("Fire", filled, not blinking), on and off;
- under them, swatches of the palette's neutral, accent, warning and critical scales.

Text sits on the surface because a theme's text colours are meant for it. It's drawn as a screen three
cells tall, the theme's lengths in proportion to that cell as on the reference screen
(`lengthsByCell`, [Theme values](values.md)).

## Open

- **More layers**, between the profile's theme and the default: an **on-foot** and an **in-vehicle**
  theme, chosen by where the player is in the game, which needs the game's context; and a default the
  player chooses on the home page.
- **Clearing a profile's theme** back to the default: it can only be changed for now, which waits for
  the default to be the player's choice.
- **Automatic choices**: a rules engine choosing profiles and themes from the game's context, such as
  the vehicle's manufacturer (issues [#93](https://github.com/MFDIY/mfdiy/issues/93) and
  [#94](https://github.com/MFDIY/mfdiy/issues/94)), and how its choices rank against a theme the player
  picked.
- "Default theme", "on foot" and "in a vehicle" need words in [the glossary](../design/glossary.md) before they
  reach the interface.
