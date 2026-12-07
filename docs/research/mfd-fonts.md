# Fonts for MFD themes: candidates

Collected on 2026-11-30 while exploring a theme per ship manufacturer (`Exploration/Manufacturers`), and narrowed on 2026-12-01 (below). That exploration, its `Exploration/Fonts` stories and the Fontsource packages behind them were removed on 2026-12-03, as the theming system had moved on; they're in the repository's history before then. Since 2026-12-03, all ten candidates below are bundled on trial and offered in the theme editor's font pickers (0022). **Which fonts to ship isn't decided.** 0022 says themes pick from a limited set of bundled fonts, starting with Martian Mono; this note is for choosing what comes next, together.

## Why more fonts

With one font, themes can only differ by colour, lines, corners and letter spacing. In the manufacturer exploration, a font pairing per brand changed the character of a theme more than any colour did: a stencil for a military maker, a wide face for a precise one, a rounded face for an alien one.

## What a font must do on an MFD

- **Free to bundle**: SIL Open Font License, served by the bridge with the app, offline (0004, 0022). Every candidate below is OFL-1.1 (checked in its npm package, `@fontsource` / `@fontsource-variable`).
- **For numbers (`font.numeric`): tabular figures.** Digits roll on drums, one column per place, and numbers stay right-aligned (0022); with proportional digits, columns jump.
- **Known digit width.** The Readout and the Bar size their digits to fill the width for the most characters a signal can show, with a fixed advance of **0.65 em** (`ADVANCE` in `Readout.css.ts` and `Bar.css.ts`), which is Martian Mono's at 87.5 % width. Candidates range from 0.37 to 0.95 em, so a second numeric font needs its advance as data, next to `bundledFonts` in the schema. The MFD root also sets `font-stretch: 87.5 %` for Martian Mono; that belongs with the font too.
- **For labels (`font.text`):** legible small, in capitals with tracking and in mixed case.
- **Size**: latin subsets as woff2 are 12–40 kB per file; a variable font covers all weights (and widths, where it has the axis) in one file.

## Measured

Digit advance at `font-variant-numeric: tabular-nums`, in em; "tabular" means every digit has the same width. Measured in Chromium from the Fontsource files.

| Font                  | Kind                   | Advance   | Tabular | Latin woff2 | Character                                            |
| --------------------- | ---------------------- | --------- | ------- | ----------- | ---------------------------------------------------- |
| Martian Mono          | mono, width and weight | 0.65      | yes     | 40 kB       | the house font (at 87.5 % width)                     |
| B612                  | sans                   | 0.65      | yes     | 24 kB       | designed with Airbus for cockpit screens             |
| B612 Mono             | mono                   | 0.65      | yes     | 20 kB       | its monospace twin                                   |
| JetBrains Mono        | mono, weight           | 0.60      | yes     | 40 kB       | neutral, technical                                   |
| IBM Plex Mono         | mono                   | 0.60      | yes     | 16 kB       | precise, engineered                                  |
| Share Tech Mono       | mono                   | 0.54      | yes     | 16 kB       | narrow, rugged, digital                              |
| Space Mono            | mono                   | 0.61      | yes     | 20 kB       | retro-futurist, quirky                               |
| Azeret Mono           | mono, weight           | 0.65      | yes     | 28 kB       | wide, airy                                           |
| Recursive             | mono↔sans, casual      | 0.60      | yes     | 300 kB      | one file from strict mono to soft casual sans; heavy |
| Saira                 | sans, width and weight | 0.48–0.74 | yes     | 100 kB      | condensed industrial to expanded, one file           |
| Barlow Condensed      | sans, condensed        | 0.43      | yes     | 24 kB       | DIN-like, utilitarian                                |
| Oxanium               | sans, weight           | 0.58      | yes     | 16 kB       | angular sci-fi                                       |
| Michroma              | sans, extended         | 0.95      | yes     | 20 kB       | very wide, precise; capitals only, really            |
| Jost                  | sans, weight           | 0.58      | yes     | 28 kB       | geometric, elegant                                   |
| Space Grotesk         | sans, weight           | 0.62      | yes     | 24 kB       | quirky grotesk, pairs with Space Mono                |
| Exo 2                 | sans, weight           | 0.62      | yes     | 40 kB       | soft sci-fi                                          |
| Rajdhani              | sans, condensed        | 0.51      | **no**  | 16 kB       | squared, bold industrial; labels only                |
| Chakra Petch          | sans                   | 0.63      | **no**  | 12 kB       | chamfered, military; labels only                     |
| Quicksand             | sans, rounded, weight  | 0.60      | **no**  | 28 kB       | round, friendly; labels only                         |
| Big Shoulders Stencil | stencil, weight        | 0.37      | **no**  | 36 kB       | military stencil; labels only                        |

Left out on purpose: Orbitron and similar "generic sci-fi" faces, which 0022 wants MFDIY to avoid looking like.

## Narrowed (2026-12-01)

The maintainer decided (0022) that numbers need tabular digits, that the set favours fonts doing both text and numbers, and that fonts cover Latin Extended (Cyrillic isn't required). That leaves ten candidates, shown in `Exploration/Fonts` → All Specimens, with their scripts and digit widths measured from the Fontsource files:

- **Out, digits not tabular:** Rajdhani, Chakra Petch, Quicksand, Big Shoulders Stencil, and **Michroma**: measured again, its 4, 7 and 9 are wider than its other digits, even with tabular figures asked for.
- **Out, basic Latin only:** B612, B612 Mono, Share Tech Mono.
- **Out, nearly tabular:** Exo 2, whose 4 is 0.5 % narrower than its other digits (0.005 em): a 4 shifts the digits beside it by a fraction of a pixel. Choosing suitable fonts beats code to hide it.
- **Out, by the maintainer's choice:** Recursive.
- Everything left covers Latin Extended, and does text and numbers.
- **Measured widths** that differ from the table above: Saira 0.62 at its normal width (0.482 at 75 %), Barlow Condensed 0.434 (0.457 at weight 500), Jost Light 0.568, Space Mono 0.612, Oxanium 0.578. Martian Mono is 0.70 at its normal width, 0.65 at the MFD's 87.5 %.

## Pairings

Each manufacturer theme with a font for labels and one for numbers, in `Exploration/Fonts` → All Pairings; a theme's width and weight apply to both. Where the first round's pairing used a font that's now out, the last column says what it replaces.

| Theme                | Labels                      | Numbers                     | Replaces                     |
| -------------------- | --------------------------- | --------------------------- | ---------------------------- |
| Aegis Dynamics       | Saira (112.5 % width)       | Oxanium                     | Chakra Petch labels          |
| Anvil Aerospace      | Barlow Condensed (600)      | JetBrains Mono (600)        | Big Shoulders Stencil labels |
| AopoA                | Jost                        | Jost                        | Quicksand and Recursive      |
| ARGO Astronautics    | Barlow Condensed (500)      | Barlow Condensed (500)      |                              |
| Banu                 | Space Grotesk               | Space Grotesk               | Recursive                    |
| Consolidated Outland | Space Grotesk               | Space Mono                  |                              |
| Crusader Industries  | Saira                       | IBM Plex Mono               | B612 and B612 Mono           |
| Drake Interplanetary | Barlow Condensed (700)      | Space Mono (700)            | Rajdhani and Share Tech Mono |
| Esperia              | Saira                       | Saira                       | Exo 2                        |
| Gatac Manufacture    | Jost                        | Azeret Mono                 | Quicksand labels             |
| Greycat Industrial   | Saira (75 % width)          | Saira (75 % width)          |                              |
| Kruger Intergalactic | Azeret Mono                 | IBM Plex Mono               | Michroma labels              |
| MISC                 | Saira                       | Azeret Mono                 |                              |
| Mirai                | Oxanium                     | Oxanium                     |                              |
| Origin Jumpworks     | Jost (300)                  | Jost (300)                  |                              |
| RSI                  | Martian Mono (87.5 % width) | Martian Mono (87.5 % width) |                              |
| Tumbril Land Systems | Saira (125 % width)         | JetBrains Mono              | Share Tech Mono numbers      |

## Pixel fonts for the CRT themes (2026-12-07)

For the CRT themes, made monochrome on 2026-12-07 (0020), the maintainer wanted a pixel font. Every candidate is OFL-1.1 on Fontsource; measured in Chromium from its files, at `font-variant-numeric: tabular-nums`. Baseline as above: how far the digits' baseline sits above the bottom of a line set solid, as a share of the size.

| Font                  | Advance | Tabular | Latin Extended | Baseline | Character                                          |
| --------------------- | ------- | ------- | -------------- | -------- | -------------------------------------------------- |
| **VT323**             | 0.40    | yes     | yes            | 0.20     | DEC VT320 terminal; narrow; **chosen**             |
| Jersey 10             | 0.375   | yes     | yes            | 0.24     | condensed scoreboard pixels                        |
| Jersey 15             | 0.407   | yes     | yes            | 0.22     | Jersey 10 on a finer grid; runner-up               |
| Handjet               | 0.41    | yes     | yes            | 0.18     | separate elements, like a dot or LED matrix        |
| Micro 5               | 0.364   | yes     | yes            | 0.28     | 5-pixel grid; very coarse at MFD sizes             |
| Tiny5                 | 0.50    | yes     | yes            | 0.19     | 5-pixel grid, wider; friendly                      |
| DotGothic16           | 0.50    | yes     | yes            | 0.07     | clean 16-pixel bitmap sans; runner-up              |
| Doto                  | 0.60    | yes     | yes            | 0.15     | dot matrix (VFD or LED rather than CRT)            |
| Bitcount Grid Double  | 0.60    | yes     | yes            | 0.26     | modern pixel type, variable                        |
| Sixtyfour             | 1.00    | yes     | yes            | 0.13     | home-computer pixels; very wide, so labels are cut |
| Press Start 2P        | 1.00    | yes     | yes            | 0.00     | arcade 8-bit; very wide, reads as a game           |
| Silkscreen            | —       | **no**  | yes            |          | out: digits not tabular                            |
| Pixelify Sans         | —       | **no**  | yes            |          | out: digits not tabular                            |
| Geist Pixel           | —       | **no**  | yes            |          | out: digits not tabular                            |
| Departure Mono        | 0.636   | yes     | **no**         |          | out: basic Latin only                              |
| Workbench             | 0.50    | yes     | **no**         |          | out: basic Latin only (has a scanline axis)        |
| Sixtyfour Convergence | 1.00    | yes     | yes            |          | out: colour fringes, not monochrome                |

**VT323's letters are small for its size**: its capitals are 0.56 em tall, against 0.69 (Saira) to 0.80 (Martian Mono at 87.5 %) for the other bundled fonts, so labels in it came out much smaller. It's drawn at 125 % (`size-adjust`), capitals 0.70 em, and measured again at that size: **advance 0.50, baseline 0.13**. Fontsource's faces can't be resized, so VT323's files are bundled in instruments (`src/theme/fonts/`, with its licence) and declared in `theme/fonts.css.ts`; the drum blur generator draws it at the same size.

## Open questions

- Which fonts to ship. The pairings use nine fonts beside Martian Mono; Saira, Jost, JetBrains Mono and Space Grotesk each carry several themes.
- Whether a font's width (Saira's) and weight are offered as separate bundled fonts ("Saira Condensed") or as theme tokens of their own; the exploration sets them per theme, for labels and numbers alike.
- A Light whose label doesn't fit is cut off (G-SAFE in wide fonts); Lights have no marquee yet.
