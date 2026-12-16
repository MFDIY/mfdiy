---
name: add-font
description: Bundle a font a theme can use: the checks it must pass, measuring its digits, installing it, naming it, its drum blur. Use when a theme needs a font MFDIY doesn't bundle. The theme itself: `create-standard-theme`; a token: `add-theme-token`; the brand's fonts: `packages/ui`.
argument-hint: '[<Font name>]'
---

# Add a font

A theme names its fonts (`font.text`, `font.numeric`) from a fixed list of bundled fonts, never ones a
viewer has installed or a CDN serves (ADR-0011), since the bridge serves the app on the local network.
Numbers roll on drums and are sized to their width, so a font comes with measurements and a blurred
strip of digits of its own. What a font must do, and what bundling one takes, is on
[Fonts](../../../docs/knowledge/themes/fonts.md); how to measure one is in
[the research note](../../../docs/research/mfd-fonts.md#measuring-a-font).

## 1. Does it qualify?

Check each of the page's rules in "What a font must do" before bundling it: the SIL Open Font
License, digits exactly tabular, Latin Extended. The licence and scripts are in the package's
`package.json` and `unicode.json`; install it (section 2) to measure it as the research note's
"Measuring a font" says. The script does the drawing, and prints the digits' widths, whether they're
tabular, the advance and the baseline:

```sh
node .claude/skills/add-font/scripts/measure-font.ts node_modules/@fontsource-variable/<slug>/files/<slug>-latin-wght-normal.woff2
```

`--weight <n>` and `--width <percent>` measure it as a theme would draw it (a width needs the
`-standard-` file, which has that axis). Add a row to the note's "Candidates" table, passed or not,
so nobody measures it again. A font that fails one rule is left out, not made to fit: uninstall it.

## 2. Install it

Prefer Fontsource, the variable package where there is one:

```sh
npm install @fontsource-variable/<slug> -w @mfdiy/instruments
```

Then import it in `packages/instruments/src/theme/fonts.ts`, beside the others. A browser fetches a
font's files only when a theme wears it.

Self-host only a face that must be drawn at another size, as VT323 is: its woff2 files and licence
text in `packages/instruments/src/theme/fonts/`, its face declared with a size adjustment in
`fonts.css.ts` (`git show d0ff5f5`).

## 3. Name it and record its digits

- Add its display name to `bundledFonts` in `packages/schema/src/tokens.ts`: the theme editor's
  pickers offer it from there, for both font tokens.
- Add its face to `bundledFontFaces` in `fonts.ts`: its family as CSS knows it (a Fontsource variable
  family is `'<Name> Variable'`), and the digits' advance and baseline you measured. TypeScript fails
  until it's there.

## 4. Its drum blur

Add it to `sources` in `packages/instruments/scripts/generate-drum-blur.ts`, in the list for its
package kind, and its slug's display name to the name map below it (neither is type-checked). Then:

```sh
npm run drum-blur -w @mfdiy/instruments
```

It draws every font's strip in Chromium, writing `src/primitives/drumBlur/<slug>.png` and rewriting
`src/primitives/drumBlurMasks.ts` and `drumBlur.ts`, unformatted (Prettier, run on commit, wraps them
back). Read the new PNG over black, as it's a white mask that reads blank on a light viewer: ten
digits, blurred only vertically. Other fonts'
PNGs should come out unchanged; if they don't, say why in the commit. (`git show 1fda11e` bundled nine
fonts this way.)

## 5. Look at it

```sh
npm run typecheck -w @mfdiy/schema -w @mfdiy/instruments
npm test -w @mfdiy/schema -w @mfdiy/instruments
npm run test:stories:changed
```

Nothing tests the measurements, so look: in the instruments' Storybook, a Readout with decimals and a
rolling number in a theme set to the font (the theme editor's pickers, or a story's tokens). Digits
should fill their box, decimals sit on the whole digits' baseline, and the drum should roll without
a jump.

## Before committing

- [ ] It passes every rule on the fonts page, and the research note's table has its row.
- [ ] Installed in `@mfdiy/instruments`, imported in `fonts.ts` (or self-hosted with its licence).
- [ ] In `bundledFonts` and `bundledFontFaces`, with measured advance and baseline.
- [ ] Its drum blur generated, read, and in `drumBlurMasks.ts`.
- [ ] Looked at on a Readout; changed baselines read and listed.
- [ ] If what's agreed or on trial changed: invoke `write-knowledge-page` with `update themes/fonts`.
