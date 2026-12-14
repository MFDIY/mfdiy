---
code:
  - packages/schema/src/tokens.ts
  - packages/instruments/src/theme/fonts.ts
  - packages/instruments/src/theme/fonts.css.ts
  - packages/instruments/src/theme/fonts/
  - packages/instruments/src/primitives/drumBlur/
  - packages/ui/src/styles/fonts.css.ts
decisions:
  - ADR-0011
---

# Fonts

The fonts a theme can use. A theme picks one for words and one for numbers from fonts bundled with
MFDIY, so an MFD looks the same on every screen and works offline. A font pairing changes a theme's
character more than its colours do, so MFDIY offers several. The candidates, what they were measured
against and why others were left out are in [`docs/research/mfd-fonts.md`](../../research/mfd-fonts.md);
the fonts themselves start at `packages/instruments/src/theme/fonts.ts`.

## How it works

### Bundled, named by a theme

- **Every font is bundled**
  ([ADR-0011](../../adrs/ADR-0011-bundle-the-fonts-a-theme-can-use-each-with-tabular-digits.md)), never
  left to the fonts a viewer has installed, and never fetched from a CDN, as the bridge serves the app on
  the local network.
- **A theme names a font** (`font.text` for labels and words, `font.numeric` for numbers). A font token
  holds only the name, never a font stack, and the theme editor offers the names in a picker, never a
  text field.
- **Loaded only when worn**: a browser fetches a font's files only when a theme uses it.
- **Martian Mono** is the house font, the brand's too.
- **VT323**, a copy of a DEC VT320 terminal's font, is the CRT themes'. Its letters are small for its
  size, so it's drawn larger, its capitals as tall as other fonts'.

### What a font must do

A font joins the set only if it passes every one of these; the research note records how each
candidate measured.

- **Free to bundle**: SIL Open Font License.
- **Tabular digits**, exactly. Digits roll on drums, numbers are right-aligned
  ([Numbers](../design/numbers.md)) and values are sized to their width, so every digit must be the same
  width. A font whose digits are even slightly uneven is left out rather than made to fit.
- **Text and numbers both.** A font without tabular digits could serve for words only, but the set
  favours fonts that do both, so players can pair any two.
- **Latin Extended**, as players type their own labels. Cyrillic isn't required.

### What bundling a font takes

- **Its digits measured.** Values are sized to fill their width for the most characters they can show,
  and smaller decimals sit on the whole digits' baseline, so every font records its digits' width and baseline beside it in `fonts.ts` (how to measure them is in the research note).
- **Its own blur.** A drum rolling fast shows a blurred strip of digits drawn in the font it rolls in
  ([Digits](../widgets/digits.md#motion-blur)), so a new font needs its strip generated
  (`npm run drum-blur -w @mfdiy/instruments`).

## On trial

Every candidate that passes the rules above is bundled and offered in the theme editor's pickers, to be
narrowed before the beta. The maintainer confirms which ship by trying them in themes.

## Open

- Which fonts ship (issue [#110](https://github.com/MFDIY/mfdiy/issues/110)).
- Whether a font's width and weight (Saira condensed, Barlow at 600) are offered as fonts of their own,
  or as theme tokens.
- A Light whose label doesn't fit is cut off in wide fonts; Lights have no marquee yet.
- Fonts supplied by players: issue #68.
