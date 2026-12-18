# Fonts for MFD themes: measurements

The evidence behind the fonts a theme can use
([ADR-0011](../adrs/ADR-0011-bundle-the-fonts-a-theme-can-use-each-with-tabular-digits.md), the `themes`
rule): every font considered for MFD themes, how
it measured against the rules a font must pass, and why the ones left out were left out. Use it when
adding a font, or narrowing the set on trial. The values MFDIY draws with are the ones recorded in
`packages/instruments/src/theme/fonts.ts`; where this note and that file differ, the file wins.

## Measuring a font

Measure in Chromium, from the Fontsource files the app would load (`@fontsource` or
`@fontsource-variable`), at `font-variant-numeric: tabular-nums`. The `add-font` skill's
`measure-font.ts` does steps 2 to 4:

1. **Licence**: SIL Open Font License, read from the font's npm package.
2. **Tabular**: draw each digit, 0 to 9, and compare their widths. Every one must match exactly; a
   difference of 0.005 em (Exo 2's 4) is enough to shift the digits beside it.
3. **Advance**: the digits' width as a share of the font size, at the width and weight the theme
   would draw it (a width axis changes it: Saira is 0.62 at its normal width, 0.482 at 75%).
4. **Baseline**: how far the digits' baseline sits above the bottom of a line set solid, as a share of
   the size.
5. **Scripts**: Latin Extended must be covered; Cyrillic isn't required.
6. **Size**: the latin subset as woff2. A variable font covers every weight, and width where it has the
   axis, in one file.

Then record the font in `bundledFonts` (schema) and `fonts.ts` (instruments), and generate its drum
blur strip (`npm run drum-blur -w @mfdiy/instruments`).

## Candidates

Advances at the font's normal width and regular weight unless noted. "Bundled" fonts are on trial in
the theme editor's pickers.

| Font                  | Kind                   | Advance                           | Latin woff2 | Character                                  | Verdict                       |
| --------------------- | ---------------------- | --------------------------------- | ----------- | ------------------------------------------ | ----------------------------- |
| Martian Mono          | mono, width and weight | 0.70; 0.65 at 87.5%               | 40 kB       | the house font, drawn at 87.5% width       | bundled                       |
| Azeret Mono           | mono, weight           | 0.65                              | 28 kB       | wide, airy                                 | bundled                       |
| Barlow Condensed      | sans, condensed        | 0.434; 0.457 at 500               | 24 kB       | DIN-like, utilitarian                      | bundled                       |
| IBM Plex Mono         | mono                   | 0.60                              | 16 kB       | precise, engineered                        | bundled                       |
| JetBrains Mono        | mono, weight           | 0.60                              | 40 kB       | neutral, technical                         | bundled                       |
| Jost                  | sans, weight           | 0.58; 0.568 at Light              | 28 kB       | geometric, elegant                         | bundled                       |
| Oxanium               | sans, weight           | 0.578                             | 16 kB       | angular sci-fi                             | bundled                       |
| Saira                 | sans, width and weight | 0.62; 0.482 at 75%, 0.74 expanded | 100 kB      | condensed industrial to expanded, one file | bundled                       |
| Space Grotesk         | sans, weight           | 0.62                              | 24 kB       | quirky grotesk, pairs with Space Mono      | bundled                       |
| Space Mono            | mono                   | 0.612                             | 20 kB       | retro-futurist, quirky                     | bundled                       |
| B612                  | sans                   | 0.65                              | 24 kB       | designed with Airbus for cockpit screens   | out: basic Latin only         |
| B612 Mono             | mono                   | 0.65                              | 20 kB       | its monospace twin                         | out: basic Latin only         |
| Share Tech Mono       | mono                   | 0.54                              | 16 kB       | narrow, rugged, digital                    | out: basic Latin only         |
| Exo 2                 | sans, weight           | 0.62                              | 40 kB       | soft sci-fi                                | out: its 4 is 0.5% narrower   |
| Michroma              | sans, extended         | 0.95                              | 20 kB       | very wide, precise; capitals only, really  | out: its 4, 7 and 9 are wider |
| Recursive             | mono↔sans, casual      | 0.60                              | 300 kB      | strict mono to soft casual sans; heavy     | out: the maintainer's choice  |
| Rajdhani              | sans, condensed        | 0.51                              | 16 kB       | squared, bold industrial                   | out: digits not tabular       |
| Chakra Petch          | sans                   | 0.63                              | 12 kB       | chamfered, military                        | out: digits not tabular       |
| Quicksand             | sans, rounded, weight  | 0.60                              | 28 kB       | round, friendly                            | out: digits not tabular       |
| Big Shoulders Stencil | stencil, weight        | 0.37                              | 36 kB       | military stencil                           | out: digits not tabular       |
| Orbitron and the like | sans                   |                                   |             | generic sci-fi                             | out: the look MFDIY avoids    |

## Pixel fonts

For the monochrome CRT themes. Every candidate is OFL-1.1 on Fontsource.

| Font                  | Advance | Baseline | Character                                          | Verdict                 |
| --------------------- | ------- | -------- | -------------------------------------------------- | ----------------------- |
| VT323                 | 0.40    | 0.20     | DEC VT320 terminal; narrow                         | bundled, drawn at 125%  |
| Jersey 15             | 0.407   | 0.22     | Jersey 10 on a finer grid                          | runner-up               |
| DotGothic16           | 0.50    | 0.07     | clean 16-pixel bitmap sans                         | runner-up               |
| Jersey 10             | 0.375   | 0.24     | condensed scoreboard pixels                        | passes                  |
| Handjet               | 0.41    | 0.18     | separate elements, like a dot or LED matrix        | passes                  |
| Micro 5               | 0.364   | 0.28     | 5-pixel grid; very coarse at MFD sizes             | passes                  |
| Tiny5                 | 0.50    | 0.19     | 5-pixel grid, wider; friendly                      | passes                  |
| Doto                  | 0.60    | 0.15     | dot matrix (a VFD or LED rather than a CRT)        | passes                  |
| Bitcount Grid Double  | 0.60    | 0.26     | modern pixel type, variable                        | passes                  |
| Sixtyfour             | 1.00    | 0.13     | home-computer pixels; very wide, so labels are cut | passes                  |
| Press Start 2P        | 1.00    | 0.00     | arcade 8-bit; very wide, reads as a game           | passes                  |
| Silkscreen            |         |          |                                                    | out: digits not tabular |
| Pixelify Sans         |         |          |                                                    | out: digits not tabular |
| Geist Pixel           |         |          |                                                    | out: digits not tabular |
| Departure Mono        | 0.636   |          |                                                    | out: basic Latin only   |
| Workbench             | 0.50    |          | has a scanline axis                                | out: basic Latin only   |
| Sixtyfour Convergence | 1.00    |          |                                                    | out: colour fringes     |

VT323's capitals are 0.56 em tall, against 0.69 (Saira) to 0.80 (Martian Mono at 87.5%) for the other
bundled fonts, so its labels came out much smaller. At 125% its capitals are 0.70 em, and it measures
again at **advance 0.50, baseline 0.13**, the values `fonts.ts` records.

## Pairings tried

A font for labels and one for numbers per theme, from an exploration of a theme per ship manufacturer
(since removed). They show the range the bundled fonts give, and starting points for a theme's
character. A theme's width and weight apply to both fonts.

| Character aimed for  | Labels                     | Numbers                    |
| -------------------- | -------------------------- | -------------------------- |
| Aegis Dynamics       | Saira (112.5% width)       | Oxanium                    |
| Anvil Aerospace      | Barlow Condensed (600)     | JetBrains Mono (600)       |
| AopoA                | Jost                       | Jost                       |
| ARGO Astronautics    | Barlow Condensed (500)     | Barlow Condensed (500)     |
| Banu                 | Space Grotesk              | Space Grotesk              |
| Consolidated Outland | Space Grotesk              | Space Mono                 |
| Crusader Industries  | Saira                      | IBM Plex Mono              |
| Drake Interplanetary | Barlow Condensed (700)     | Space Mono (700)           |
| Esperia              | Saira                      | Saira                      |
| Gatac Manufacture    | Jost                       | Azeret Mono                |
| Greycat Industrial   | Saira (75% width)          | Saira (75% width)          |
| Kruger Intergalactic | Azeret Mono                | IBM Plex Mono              |
| MISC                 | Saira                      | Azeret Mono                |
| Mirai                | Oxanium                    | Oxanium                    |
| Origin Jumpworks     | Jost (300)                 | Jost (300)                 |
| RSI                  | Martian Mono (87.5% width) | Martian Mono (87.5% width) |
| Tumbril Land Systems | Saira (125% width)         | JetBrains Mono             |

Saira, Jost, JetBrains Mono and Space Grotesk each carry several; a stencil for a military maker, a
wide face for a precise one and a rounded face for an alien one changed a theme's character more than
any colour did.
