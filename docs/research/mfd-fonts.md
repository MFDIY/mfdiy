# Fonts for MFD themes: candidates

Collected on 2026-11-30 while exploring a theme per ship manufacturer (`Exploration/Manufacturers`). **Nothing here is decided.** 0022 says themes pick from a limited set of bundled fonts, starting with Martian Mono; this note is for choosing what comes next, together.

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

## Pairings tried

Each manufacturer theme with a label font and a numeric font (rendered outside the repository, from the theme's own colours):

| Theme                | Labels                   | Numbers                  |
| -------------------- | ------------------------ | ------------------------ |
| Aegis Dynamics       | Chakra Petch             | Oxanium                  |
| Anvil Aerospace      | Big Shoulders Stencil    | JetBrains Mono           |
| AopoA                | Quicksand                | Recursive (mono, casual) |
| ARGO Astronautics    | Barlow Condensed         | Barlow Condensed         |
| Banu                 | Recursive (sans, casual) | Recursive (mono, casual) |
| Consolidated Outland | Space Grotesk            | Space Mono               |
| Crusader Industries  | B612                     | B612 Mono                |
| Drake Interplanetary | Rajdhani (bold)          | Share Tech Mono          |
| Esperia              | Exo 2                    | Exo 2                    |
| Gatac Manufacture    | Quicksand                | Azeret Mono              |
| Greycat Industrial   | Saira (condensed)        | Saira (condensed)        |
| Kruger Intergalactic | Michroma                 | IBM Plex Mono            |
| MISC                 | Saira                    | Azeret Mono              |
| Mirai                | Oxanium                  | Oxanium                  |
| Origin Jumpworks     | Jost (light)             | Jost (light)             |
| RSI                  | Martian Mono             | Martian Mono             |
| Tumbril Land Systems | Saira (expanded)         | Share Tech Mono          |

## A possible first set

Covering the most character for the fewest files, about 240 kB of latin woff2 beside Martian Mono: **B612 and B612 Mono** (cockpit legibility), **Saira** (condensed to expanded in one file), **Jost** (elegant), **Oxanium** (angular), **Share Tech Mono** (rugged digits) and **Big Shoulders Stencil** (labels only). Recursive is the most flexible single file, but at 300 kB the heaviest.

## Open questions

- How the theme editor offers fonts whose digits aren't tabular: only as `font.text`, or with a warning.
- Whether a font's axes (Saira's width, Recursive's casual) are offered as separate bundled fonts ("Saira Condensed") or as theme tokens of their own.
- Which scripts beyond Latin the bundled fonts must cover. Martian Mono, JetBrains Mono, IBM Plex Mono, Exo 2 and Jost have Cyrillic; B612, B612 Mono and Share Tech Mono have basic Latin only (no accented letters beyond it), the rest Latin Extended. A label typed in Polish or Czech would fall back to another font in those three.
