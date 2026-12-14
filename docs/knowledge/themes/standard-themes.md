---
code:
  - packages/instruments/src/theme/themes.ts
  - packages/instruments/src/theme/themes.test.ts
  - packages/instruments/src/theme/scales.ts
  - packages/instruments/src/theme/storybookThemes.ts
decisions:
  - ADR-0004
  - ADR-0008
  - ADR-0013
  - ADR-0014
---

# Standard themes

The themes MFDIY ships, so the theming shows from the first launch and every player has a look to
start from. Each is in `packages/instruments/src/theme/themes.ts`, with a doc comment saying what it's
after; `themeOptions` lists them in the order players see them, with the ids their choices are saved
under. Storybook's theme toolbars offer them all (`@mfdiy/instruments/storybook`); see
`Theme/ThemePreview` for each at a glance.

## How it works

### The themes

- **Cherenkov** (`cherenkov`), the flagship theme and the default every MFD wears unless the player
  chooses another ([Choosing a theme](choosing-a-theme.md)): a pale ice cyan on slate, in Saira, with
  gold for warning and a true red for critical. A modern look at home beside the game, not a CRT.
- **Phosphor CRT** (`phosphor-crt`) and **Amber CRT** (`amber-crt`): green and amber monochrome CRTs,
  in VT323, their letters and digits blooming (`text.glow`).
- **Paper** (`paper`): a light theme inspired by e-ink, black ink on warm paper, colour only for
  warning and critical, nothing glowing, and a heavy ink rim on lit Lights (`light.rim.width`).
- **Safelight** (`safelight`): a darkroom's red for flying in the dark, monochrome, in Azeret Mono,
  barely glowing so the screen lights the room as little as it can, critical a hard half-on flash.
- **Kitty Cat** (`kitty-cat`): light blue letters and lines on near black with pink for what's lit,
  after the livery of the game's idol cat's ship, though never named after her. In Jost, the roundest
  theme; lit Lights fill pink, labels show as typed, critical pulses.

Naming a new one follows the `themes` rule. A theme may take its colours from a manufacturer in the
game, but never its name, logo, artwork or fonts, and is never promoted as that manufacturer's theme:
it gets a name of its own, as Kitty Cat does. Players may match themes to manufacturers themselves.

### Monochrome themes

Phosphor CRT, Amber CRT and Safelight are truly monochrome ([ADR-0008](../../adrs/ADR-0008-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)): every scale is the one colour,
at full strength or dimmer, never lighter or whiter, as a lighter shade reads as another colour.
Warning fills (`warning.fill`), and critical is told from it by its blink: the CRT themes flash filled
for one of the beat's steps and fade for the rest, like phosphor; Safelight flashes hard, half on and
half off. A lit Light stays unfilled.

### Every theme is whole, its colours from its palette

- **Whole** ([ADR-0014](../../adrs/ADR-0014-make-every-theme-set-every-primitive-itself.md)): every standard theme sets every primitive itself, so none changes when another
  does, and a copy or an export of one is whole too. None is built on another's values.
- **From its palette** ([ADR-0013](../../adrs/ADR-0013-let-a-theme-s-colours-name-steps-of-its-palette.md)): the palette's steps are a theme's only hex values; any other colour
  it sets names a step (`zeros: 'neutral.3'`), as the theme editor's fields do. So each standard
  theme is one the theme editor could make, and a copy keeps working when its palette is reseeded.
- **Cherenkov is the net under every MFD**: its values sit beneath whatever theme is worn, only to
  catch a theme file that leaves something out (`pageToken`, the MFD's root).

### Held to their checks

`themes.test.ts` checks every standard theme, with the unit tests (`npm test`):

- every value valid, and every primitive set;
- every colour but the steps names a step of its palette;
- each scale's steps clearly distinct from their neighbours, in OKLCH lightness, running away from
  the background (`scales.ts` holds the maths);
- text and lit legends readable on what they sit on, by WCAG contrast (the pairs and the least each needs are in the test: 4.5 for text, 3 for large text and shapes);
- warning, critical and what's on clearly different in colour, unless a fill or the blink tells them
  apart.

The brand theme, `mfdiy`, is checked for validity but not as an MFD ([The brand](../design/brand.md)).

## Open

- Contrast checks in the theme editor, live, as these are in the test ([Theme editor](theme-editor.md)).
