---
code:
  - packages/schema/src/tokens.ts
  - packages/schema/src/migrations.ts
  - packages/instruments/src/theme/applyTokens.ts
  - packages/instruments/src/layout/
decisions:
  - ADR-0009
  - ADR-0010
  - ADR-0013
---

# Theme values

What a token's value may be. Each token in the [theme contract](contract.md) has a type, and the schema
accepts nothing else for it, so a shared theme can't bring in a value the MFD can't draw. The types are
`tokenTypes` in `packages/schema/src/tokens.ts`; see them drawn in `Theme/ThemePreview` in the
instruments' Storybook.

## How it works

### Colours

- A colour is hex.
- A colour that isn't a palette step may instead name one (`line: 'neutral.5'`), and then follows that
  step when the palette changes
  ([ADR-0013](../../adrs/ADR-0013-let-a-theme-s-colours-name-steps-of-its-palette.md)). The steps
  themselves are always hex, so references can't loop, and nothing else in a theme refers to another
  token.
- The theme editor picks every colour but the palette's from the palette, and standard themes do the
  same ([Theme editor](theme-editor.md), [Standard themes](standard-themes.md)). Hex stays accepted for
  any colour, for a player's own changes later.

### Lengths are in units

Every length (gaps, radii, line widths, corners, glows) is in **units: thousandths of the screen's
shorter side**
([ADR-0009](../../adrs/ADR-0009-give-a-theme-s-lengths-in-thousandths-of-the-screen.md)). A unit is
about a pixel on most screens, so the numbers feel familiar, and a theme looks the same on a phone and
on a large screen, and on the canvas at any zoom.

- **A theme file can't hold pixels**: the schema accepts a length only in units (`cqmin`), so a shared
  theme can't bring them back.
- **The interface shows plain numbers**, never a CSS unit. The brand theme's lengths are units too; the
  builder's own sizes stay in pixels.
- **Measured once, against the screen.** Every widget is a container, so a unit measured where it's used
  would mean something else in each. The page's grid works the theme's lengths out once against the
  screen and hands them to everything inside; Storybook's frames measure them the same way.
- **Hairlines scale too.** A browser never rounds a non-zero border away, so an outline is one device
  pixel on a small screen and more on a large one. Only a far-zoomed-out canvas can make one look
  heavier than on the screen.
- **The reference screen**, which the theme editor and the stories draw on, is a 16:10 screen with the
  default grid (`packages/instruments/src/layout/referenceScreen.ts`).

### The other types

- **`tracking`**: letter spacing, in `em` (`label.tracking`).
- **`cells`**: a share of the page's cell (`padding`, the space inside a widget's box), so it keeps its
  proportion to the widget's labels, which measure the cell too. The theme editor shows it in %.
- **`percentage`**: how much of one colour mixes into another (`bar.track.tint`).
- **`keyword`**: one of a fixed list. `label.case` turns uppercase labels off, for players who read
  mixed case more easily; `light.fill` and `warning.fill` fill what's lit or what warns.
- **`font`**: the name of a bundled font, never a font stack ([Fonts](fonts.md)).
- **`steps`**: the blink's timing, in whole steps of one beat shared by every MFD
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).
  `blink.on` is how long critical stays lit and `blink.fade` how long it fades into its wink; together
  they never exceed the beat, so whatever a theme or a widget picks still winks in step with every other
  blinking widget. None on never lights up; a whole beat on never blinks. The theme editor keeps the
  pair within the beat; how the blink looks is the widgets' ([How widgets show alerts](../widgets/alerts.md)).

### What a theme can't time

Transitions, rolling digits and a tap's ripple take the same time on every MFD, and no theme changes
them ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).
Only the blink is themable.

### Versions

A theme file carries its schema version. Adding a token keeps the version; renaming or removing one, or
changing what it means, bumps it, with a migration in `packages/schema/src/migrations.ts` that brings
older themes and profiles up to date as they're read.
