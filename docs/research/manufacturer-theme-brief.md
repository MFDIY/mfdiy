# Brief: a manufacturer theme for MFDIY

> **For the maintainer:** paste everything below the line into a new Claude session (with code execution on, so it can run the scale builder), then send brand guidance per manufacturer, e.g. "Mirai: white and red, sleek sports-car look; fonts: clean, wide". It returns a theme and a font pairing to paste over the entries in `packages/instruments/src/theme/exploration/manufacturers.ts` and `fonts.ts`; then `npm test -w @mfdiy/instruments` checks contrast, and `Exploration/Manufacturers` and `Exploration/Fonts` show it. Snapshot of commit `bafc1a7`, with the Light's tokens and look brought up to date by hand (theme contract version 3, 2026-12-01); regenerate it if the token list changes.

---

You're helping me redesign the look of an MFD theme for **MFDIY**, a no-code builder for browser-based MFDs (multi-function displays) that show live telemetry from the game Star Citizen on a tablet or phone beside the player. MFDIY has a theme system, and as an exploration we're making one dark theme per ship manufacturer in the game, in that manufacturer's brand language. You don't have the code, so everything you need is below.

For each manufacturer I name, I'll give you brand guidance (colours, the feel, the kind of type). Research the brand as it appears in the game and its marketing if you can, then return **one theme** and **one font pairing** in the exact formats at the end. Explain your choices in a few sentences, and say plainly where you had to compromise (contrast, a colour too close to the alarms, a font that isn't available).

## What a theme styles

A page is a grid of widgets on a dark MFD. The page every theme is judged on (the "Flight page", 4 columns × 5 rows on a tablet, each widget a few hundred pixels at most):

- **Readout** "SCM speed 0212 m/s", boxed, with a line of its recent history drawn behind the digits; and a **Readout** "Mode SCM", which can be pressed.
- **Bar** "Hydrogen 76 %" and **Bar** "Quantum 22 %" (in warning): a label and unit on top, the value on drums under it, then a horizontal track with the fill. A thin lane above the track shows the recent range (lowest to highest lately); a thin lane below shows the thresholds (amber and red parts of the scale).
- **Lights** "Gear" (on), "Decpl" (off), "ESP" (on), "G-safe" (on): annunciator boxes: when on, the legend and rim glow in the light's colour, nothing filled; when off, the legend shows faintly in the colour the light lights in first (mixed into the lens by `light.off.tint`); amber in warning; filled red in critical. All four can be pressed.
- **Labels** "Lights" and "Doors": static text in an outline, used as buttons.
- **Page buttons** "Flight" (current, so lit) and "Shields": Lights that switch pages.
- **Alarms**, on a second page: a critical Readout (filled red), a warning Readout (amber digits), a warning Light and a critical Light, and a press the game refused.

Every widget keeps a small **corner box** around it. A widget that can be pressed draws **corners** (L-shaped brackets) there, in `press.cue`; after a press, a rim there shows waiting, accepted or refused. A tap shows a ripple inside the widget. Digits roll on drums and are right-aligned; leading zeros are dimmer (`readout.zeros`).

## How a theme is built

A theme is a set of **token** values (CSS custom properties). Tokens come in three tiers: **primitive** (raw scales and settings), **semantic** (what something means, falling back to a primitive) and **component** (one part of one widget, falling back to a semantic token). A theme only sets what it wants to change; everything else falls back along the chain. The rule of thumb (decided): shipped themes mostly set the shared tokens so a theme feels consistent; set a component token only to make one part differ.

> Token names have changed since this brief: `primary` is now `accent`, and `secondary` was removed (0022, 2026-12-02).

There are **five colour scales of nine steps**: `neutral`, `primary`, `secondary`, `warning`, `critical`. Steps count contrast away from the background: 1 background, 2 raised surface or unlit fill, 3 hover fill, 4 hairline, 5 strong line, 6 faint text, 7 dim text, 8 solid (lit, selected, primary), 9 brightest text. Scales are named by role, never by hue.

In this exploration a theme isn't written step by step. It's written as a **Look**, and code builds the scales:

```ts
type Look = {
  critical: string; // hex: the critical scale's step 8
  /** The neutral's hue (OKLCH, degrees), how strongly it's tinted, and how far its dark steps are lifted. */
  neutral: [hue: number, chroma: number, lift?: number];
  primary: string; // hex: step 8, the main lit colour (lights on, fills)
  secondary: string; // hex: step 8, a second accent
  tokens?: TokenValues; // any token set directly, overriding the scales and fallbacks
  warning: string; // hex: the warning scale's step 8
};
// theme(name, look) builds: neutralScale(hue, chroma, { lift }), colourScale(primary) etc., then applies `tokens`.
```

`colourScale(solid)` pins step 8 to your colour and builds the other steps in its hue; `neutralScale(hue, chroma, { lift })` builds a tinted grey (chroma about 0.01 for a near-grey, 0.05 for a strongly coloured neutral; `lift` around 0.02–0.04 raises the darkest steps so a tinted surface shows its colour). The code is in the appendix. **Run it** (JavaScript) to get the actual hex values before checking contrast.

What makes a brand is mostly in the **semantic and component tokens** in `tokens`: a `background` and widget `surface` that pair two colours (e.g. yellow widgets on black), `line`, labels (`text.dim`, `readout.label`) or digits (`readout.value`, `bar.value`) in a brand colour, or one colour for everything. Shape and rhythm come from `radius`, `border.width`, `corner.width`, `gap`, `glow`, `label.tracking` and `label.case`.

### Defaults

Anything a theme doesn't set falls back to the default theme, Phosphor (green on near-black). Its non-colour primitives:

```ts
  'font.text': 'Martian Mono',
  'font.numeric': 'Martian Mono',
  'label.case': 'uppercase',
  'label.tracking': '0.12em',
  'light.off.tint': '40%',
  gap: '1.5cqmin',
  radius: '0.1cqmin',
  'border.width': '0.13cqmin',
  'corner.width': '0.26cqmin',
  'corner.gap': '0.39cqmin',
  glow: '0.3cqmin',
  duration: '250ms'
```

### Every token except the scale steps

| Token                  | Tier      | Type                      | Falls back to          | What it styles                                                                                                                  |
| ---------------------- | --------- | ------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `font.text`            | primitive | font (Martian Mono)       |                        | Font for labels and text.                                                                                                       |
| `font.numeric`         | primitive | font (Martian Mono)       |                        | Font for values.                                                                                                                |
| `label.case`           | primitive | keyword (uppercase, none) |                        | Letter case of labels: `uppercase`, or `none` to show them as typed.                                                            |
| `label.tracking`       | primitive | length                    |                        | Letter spacing of labels.                                                                                                       |
| `light.off.tint`       | primitive | percentage                |                        | Light: how much of the colour it lights in an unlit legend shows, mixed into the lens.                                          |
| `gap`                  | primitive | length                    |                        | Space between widgets, and around them. Relative units (`cqmin`) scale it with the display.                                     |
| `radius`               | primitive | length                    |                        | Corner radius of widgets, and of their parts unless a part's own radius is set.                                                 |
| `border.width`         | primitive | length                    |                        | Width of outlines.                                                                                                              |
| `corner.width`         | primitive | length                    |                        | Thickness of the corners that mark a widget that can be pressed. Every widget keeps room for them, so they line up. 0 for none. |
| `corner.gap`           | primitive | length                    |                        | Space between the corners of a widget that can be pressed and the widget itself.                                                |
| `glow`                 | primitive | length                    |                        | Blur radius of the glow around lit elements. 0 turns it off.                                                                    |
| `duration`             | primitive | duration                  |                        | Duration of value and state transitions.                                                                                        |
| `background`           | semantic  | color                     | `neutral.1`            | Behind the widgets: the MFD itself, and the gaps between widgets.                                                               |
| `surface`              | semantic  | color                     | `background`           | Widget surfaces: inside a widget's outline. Unless set, widgets sit on the background.                                          |
| `text`                 | semantic  | color                     | `neutral.9`            | Text.                                                                                                                           |
| `text.dim`             | semantic  | color                     | `neutral.7`            | Labels and secondary text.                                                                                                      |
| `line`                 | semantic  | color                     | `neutral.4`            | Outlines.                                                                                                                       |
| `accent`               | semantic  | color                     | `primary.8`            | Accent, e.g. the focus ring.                                                                                                    |
| `accent.text`          | semantic  | color                     | `neutral.1`            | Text on the accent.                                                                                                             |
| `status.on`            | semantic  | color                     | `primary.8`            | On, nominal.                                                                                                                    |
| `status.on.text`       | semantic  | color                     | `accent.text`          | Text on "on".                                                                                                                   |
| `status.off`           | semantic  | color                     | `primary.2`            | Off, inactive.                                                                                                                  |
| `status.off.text`      | semantic  | color                     | `text.dim`             | Text on "off".                                                                                                                  |
| `status.warning`       | semantic  | color                     | `warning.8`            | Warning.                                                                                                                        |
| `status.warning.text`  | semantic  | color                     | `neutral.1`            | Text on warning.                                                                                                                |
| `status.critical`      | semantic  | color                     | `critical.8`           | Critical.                                                                                                                       |
| `status.critical.text` | semantic  | color                     | `neutral.1`            | Text on critical.                                                                                                               |
| `light.on`             | component | color                     | `status.on`            | Light: legend and rim when on.                                                                                                  |
| `light.on.text`        | component | color                     | `light.on`             | Light: legend when on, if not the colour of its rim.                                                                            |
| `light.off`            | component | color                     | `surface`              | Light: lens when off.                                                                                                           |
| `light.warning`        | component | color                     | `status.warning`       | Light: legend and rim when warning.                                                                                             |
| `light.warning.text`   | component | color                     | `light.warning`        | Light: legend when warning, if not the colour of its rim.                                                                       |
| `light.critical`       | component | color                     | `status.critical`      | Light: fill when critical.                                                                                                      |
| `light.critical.text`  | component | color                     | `status.critical.text` | Light: label when critical.                                                                                                     |
| `bar.fill`             | component | color                     | `status.on`            | Bar: fill.                                                                                                                      |
| `bar.fill.warning`     | component | color                     | `status.warning`       | Bar: fill, warning.                                                                                                             |
| `bar.fill.critical`    | component | color                     | `status.critical`      | Bar: fill, critical.                                                                                                            |
| `bar.fill.radius`      | component | length                    | `bar.track.radius`     | Bar: corner radius of the fill's leading end. Unless set, as round as the track.                                                |
| `bar.range.radius`     | component | length                    | `bar.fill.radius`      | Bar: corner radius of the recent range's ends. Unless set, as round as the fill.                                                |
| `bar.threshold.radius` | component | length                    | `bar.fill.radius`      | Bar: corner radius of a threshold's part where it starts. Unless set, as round as the fill.                                     |
| `bar.track`            | component | color                     | `status.off`           | Bar: empty track.                                                                                                               |
| `bar.track.radius`     | component | length                    | `radius`               | Bar: corner radius of its tracks, the bar's own and those beside it. Unless set, the theme's radius.                            |
| `bar.value`            | component | color                     | `text`                 | Bar: value.                                                                                                                     |
| `readout.value`        | component | color                     | `text`                 | Readout: value.                                                                                                                 |
| `readout.unit`         | component | color                     | `text.dim`             | Readout: unit.                                                                                                                  |
| `readout.label`        | component | color                     | `text.dim`             | Readout: label.                                                                                                                 |
| `readout.zeros`        | component | color                     | `neutral.5`            | Readout: leading zeros, dimmer than the digits that count.                                                                      |
| `history`              | component | color                     | `text.dim`             | A value's history under a widget's value; beyond a threshold, it takes the status colour.                                       |
| `press.cue`            | component | color                     | `text.dim`             | Pressable widgets: the corners that show they can be pressed.                                                                   |
| `press.accepted`       | component | color                     | `status.on`            | Pressable widgets: the corners once the game accepted the press.                                                                |
| `press.pending`        | component | color                     | `accent`               | Pressable widgets: waiting for the game to answer.                                                                              |
| `press.ripple`         | component | color                     | `text`                 | Pressable widgets: the ripple from where they were touched.                                                                     |
| `press.failed`         | component | color                     | `status.critical`      | Pressable widgets: the game refused the press.                                                                                  |

## Rules

- **Dark themes only** in this exploration: cockpits are dark.
- **Colours are hex only**: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. No names, `rgb()`, `oklch()` or references to other tokens.
- **Lengths** are in units, a thousandth of the screen's shorter side, written as `cqmin` (`0.1cqmin` is one unit, about a pixel on most screens), or `0`. No `calc()`, and no `px`: everything scales with the screen (0022). `label.tracking` is the exception, in `em`. Usual ranges: `radius` 0–0.6cqmin (0 is square; 0.6cqmin is clearly round), `border.width` 0.13–0.26cqmin, `corner.width` 0.26–0.39cqmin, `corner.gap` about 0.39cqmin, `gap` 1–2.2cqmin, `glow` 0–0.3cqmin, `label.tracking` 0.03–0.3em.
- **The Bar's roundness** follows `radius` unless set: `bar.track.radius` (its tracks) → `bar.fill.radius` (the fill's leading end) → `bar.range.radius` and `bar.threshold.radius` (the recent range and the threshold parts). Set one only to make it differ, e.g. round widgets with square bars.
- **Warning and critical are meanings, not hues.** Warning needs attention soon, critical means act now. Amber and red are the defaults, not a rule: pick whatever shouts the right amount on brand, as long as on, warning and critical stand out from each other and from the background. If a brand colour sits near amber or red (e.g. a red brand), move the alarms (a hot magenta critical, a yellow warning) or keep the brand colour off the lit states.
- **Readable**, checked by the tests with WCAG contrast after resolving fallbacks (at least the given ratio):

```ts
const pairs: [front: TokenName, back: TokenName, least: number][] = [
  ['text', 'surface', 4.5],
  ['readout.value', 'surface', 4.5],
  ['bar.value', 'surface', 4.5],
  ['text.dim', 'surface', 3],
  ['readout.label', 'surface', 3],
  ['status.warning', 'surface', 3],
  ['status.critical.text', 'status.critical', 4.5],
  ['light.on.text', 'light.off', 3],
  ['light.warning.text', 'light.off', 3],
  ['light.critical.text', 'light.critical', 4.5],
  ['light.on', 'background', 3],
  ['light.warning', 'background', 3],
  ['light.critical', 'background', 3],
  ['bar.fill', 'bar.track', 2],
  ['press.cue', 'background', 3]
];

/** Colours that must never be mistaken for each other. */
const apart: [TokenName, TokenName][] = [
  ['light.on', 'light.warning'],
  ['light.on', 'light.critical'],
  ['light.warning', 'light.critical'],
  ['status.warning', 'status.critical']
];
```

Each `apart` pair must be at least **0.12** apart by `distance` (OKLab, in the appendix; about 0.02 is barely visible, 0.1 clearly different). Also: neighbouring steps of every scale must differ by more than 0.03 in OKLCH lightness (the builders do this unless you pick an extreme step 8, e.g. near-white or near-black; then pick a slightly less extreme one).

- **Names and trademarks:** the theme is named after the manufacturer **for this exploration only**; shipped themes get names of their own. Use the brand's colours and feel, never its logo, artwork or proprietary fonts.

## Fonts

A theme picks a **text font** (`font.text`, labels and text) and a **number font** (`font.numeric`, values). Only these are available (all free, from Google Fonts; every one does text and numbers with tabular digits, and covers Latin Extended). Choose from them only, nearest in feel to the brand's type; for a preview you can load them from Google Fonts.

| Font             | Kind                            | Digit width (em)             | Character                             |
| ---------------- | ------------------------------- | ---------------------------- | ------------------------------------- |
| Martian Mono     | mono, width and weight          | 0.65 at 87.5 % width         | the house font                        |
| JetBrains Mono   | mono, weight                    | 0.6                          | neutral, technical                    |
| IBM Plex Mono    | mono (400 only here)            | 0.6                          | precise, engineered                   |
| Space Mono       | mono (400, 700)                 | 0.612                        | retro-futurist, quirky                |
| Azeret Mono      | mono, weight                    | 0.65                         | wide, airy                            |
| Saira            | sans, width 75–125 % and weight | 0.62 at 100 %, 0.482 at 75 % | condensed industrial to expanded      |
| Barlow Condensed | sans, condensed (400–700)       | 0.434 (0.457 at 500)         | DIN-like, utilitarian                 |
| Oxanium          | sans, weight                    | 0.578                        | angular sci-fi                        |
| Jost             | sans, weight                    | 0.58 (0.568 at 300)          | geometric, elegant                    |
| Space Grotesk    | sans, weight                    | 0.62                         | quirky grotesk, pairs with Space Mono |

A pairing sets one `stretch` (width) and one `weight` for both fonts. `advance` is the **number font's** digit width at that width and weight, from the table; values are sized by it, so it must be right. For a width or weight not in the table, estimate it and say so: we'll measure it.

## What to return

1. A short description of the look (one or two sentences, for the comment above the theme).
2. The theme, exactly in this form, with the manufacturer's variable and theme name as in the current file below (set only the tokens you need):

```ts
/** <the description> */
const mirai = theme('Mirai', {
  critical: '#…',
  neutral: [hue, chroma, lift],
  primary: '#…',
  secondary: '#…',
  warning: '#…',
  tokens: {
    background: '#…',
    surface: '#…',
    …
  }
});
```

3. The font pairing, exactly in this form:

```ts
  Mirai: { advance: 0.6, labels: 'Saira', numbers: 'JetBrains Mono', stretch: '112.5%', weight: 500 },
```

4. The contrast check: each pair above with its ratio, from the scales your Look produces, and anything that fails with how you'd fix it.
5. Optionally, an HTML preview (as an artifact) of the Flight page in the theme: a rough sketch with the fonts from Google Fonts, enough to judge colour and type. It's approximate; the real check happens in our Storybook.

Here's the current state, to start from.

### The pairing type, and every current pairing

```ts
export type FontPairing = {
  /** Its number font's digits' width as this pairing sets it (width, weight), measured. */
  advance: number;
  labels: string;
  numbers: string;
  stretch?: string;
  /** The research's pairing this replaces, as one of its fonts no longer qualifies. */
  was?: string;
  weight?: number;
};

/** A pairing per manufacturer theme, by the theme's name. */
export const fontPairings: Record<string, FontPairing> = {
  'Aegis Dynamics': {
    advance: 0.578,
    labels: 'Saira',
    numbers: 'Oxanium',
    stretch: '112.5%',
    was: 'Chakra Petch labels, then Michroma'
  },
  'Anvil Aerospace': {
    advance: 0.6,
    labels: 'Barlow Condensed',
    numbers: 'JetBrains Mono',
    was: 'Big Shoulders Stencil labels',
    weight: 600
  },
  AopoA: { advance: 0.58, labels: 'Jost', numbers: 'Jost', was: 'Quicksand and Recursive' },
  'ARGO Astronautics': { advance: 0.457, labels: 'Barlow Condensed', numbers: 'Barlow Condensed', weight: 500 },
  Banu: { advance: 0.62, labels: 'Space Grotesk', numbers: 'Space Grotesk', was: 'Recursive' },
  'Consolidated Outland': { advance: 0.612, labels: 'Space Grotesk', numbers: 'Space Mono' },
  'Crusader Industries': { advance: 0.6, labels: 'Saira', numbers: 'IBM Plex Mono', was: 'B612 and B612 Mono' },
  'Drake Interplanetary': {
    advance: 0.612,
    labels: 'Barlow Condensed',
    numbers: 'Space Mono',
    was: 'Rajdhani and Share Tech Mono',
    weight: 700
  },
  Esperia: { advance: 0.62, labels: 'Saira', numbers: 'Saira', stretch: '100%', was: 'Exo 2' },
  'Gatac Manufacture': { advance: 0.65, labels: 'Jost', numbers: 'Azeret Mono', was: 'Quicksand labels' },
  'Greycat Industrial': { advance: 0.482, labels: 'Saira', numbers: 'Saira', stretch: '75%' },
  'Kruger Intergalactic': { advance: 0.6, labels: 'Azeret Mono', numbers: 'IBM Plex Mono', was: 'Michroma labels' },
  MISC: { advance: 0.65, labels: 'Saira', numbers: 'Azeret Mono' },
  Mirai: { advance: 0.578, labels: 'Oxanium', numbers: 'Oxanium' },
  'Origin Jumpworks': { advance: 0.568, labels: 'Jost', numbers: 'Jost', weight: 300 },
  'Roberts Space Industries': {
    advance: 0.65,
    labels: 'Martian Mono',
    numbers: 'Martian Mono',
    stretch: '87.5%'
  },
  'Tumbril Land Systems': {
    advance: 0.6,
    labels: 'Saira',
    numbers: 'JetBrains Mono',
    stretch: '125%',
    was: 'Share Tech Mono numbers'
  }
};
```

### Every current manufacturer theme

```ts
import { THEME_SCHEMA_VERSION, type Theme, type TokenValues } from '@mfdiy/schema';

import { colourScale, neutralScale, scaleTokens } from './scales.js';

/*
 * Exploration only, never shipped: one theme per ship and vehicle manufacturer in Star Citizen,
 * in its brand colours, to see how far the theme contract (0022) can take a look. They're named
 * after the manufacturers for this exploration only; themes we ship get names of their own that
 * nod to them, and never use a game's trademarks.
 *
 * Each theme pins one colour per scale (its step 8) and a tinted neutral; `scales.ts` builds the
 * other steps. What makes a brand is mostly in its semantic and component tokens: a background
 * and widget surface that pair two colours, lines, labels or digits in a brand colour, or one
 * colour for everything. Warning and critical are whatever shouts the right amount on brand
 * (0022), not always amber and red. All are dark: cockpits are.
 */

type Look = {
  critical: string;
  /** The neutral's hue (OKLCH, degrees), how strongly it's tinted, and how far its dark steps are lifted. */
  neutral: [hue: number, chroma: number, lift?: number];
  primary: string;
  secondary: string;
  tokens?: TokenValues;
  warning: string;
};

function theme(name: string, look: Look): Theme {
  return {
    schema: THEME_SCHEMA_VERSION,
    name,
    tokens: {
      ...scaleTokens('neutral', neutralScale(look.neutral[0], look.neutral[1], { lift: look.neutral[2] })),
      ...scaleTokens('primary', colourScale(look.primary)),
      ...scaleTokens('secondary', colourScale(look.secondary)),
      ...scaleTokens('warning', colourScale(look.warning)),
      ...scaleTokens('critical', colourScale(look.critical)),
      ...look.tokens
    }
  };
}

/**
 * Military, imperial: navy panels on a deeper navy, ice-blue light, and the red rule as red
 * labels. Sharp and widely spaced. Critical is a hot orange-red, louder than the labels.
 */
const aegis = theme('Aegis Dynamics', {
  critical: '#ff5a1f',
  neutral: [262, 0.06, 0.035],
  primary: '#b4ccf5',
  secondary: '#e8414b',
  warning: '#ffc24a',
  tokens: {
    'press.cue': '#6b7fae',
    background: '#070b17',
    surface: '#111a31',
    line: '#2c3b62',
    'readout.label': '#f0525b',
    'text.dim': '#f0525b',
    'label.tracking': '0.22em',
    radius: '0'
  }
});

/** Military, rugged: olive drab panels on black-olive, stencil white, khaki labels; heavy lines. */
const anvil = theme('Anvil Aerospace', {
  critical: '#ff4433',
  neutral: [120, 0.045, 0.04],
  primary: '#c7e39a',
  secondary: '#d7c38c',
  warning: '#ffb02e',
  tokens: {
    background: '#0c1009',
    surface: '#283020',
    line: '#4f5a3a',
    text: '#ecebdc',
    'text.dim': '#bcb38b',
    'readout.label': '#bcb38b',
    'readout.zeros': '#4f5a3a',
    'border.width': '0.26cqmin',
    'corner.width': '0.39cqmin',
    'label.tracking': '0.16em',
    radius: '0'
  }
});

/**
 * Xi'an: bronze panels on dark aubergine, gold outlines and labels, jade light; rounded, labels as
 * typed. Warning saffron, critical a coral pink.
 */
const aopoa = theme('AopoA', {
  critical: '#ff4f7a',
  neutral: [30, 0.035, 0.03],
  primary: '#4fe0b0',
  secondary: '#d9b46a',
  warning: '#ffb347',
  tokens: {
    background: '#120b10',
    surface: '#261a16',
    line: '#8a6a3e',
    text: '#f6ecdc',
    'text.dim': '#d9b46a',
    'readout.label': '#d9b46a',
    history: '#4fe0b0',
    'label.case': 'none',
    'label.tracking': '0.03em',
    radius: '0.5cqmin'
  }
});

/** Utility: grey panels on a darker grey, everything drawn in safety orange; thick lines, roomy. */
const argo = theme('ARGO Astronautics', {
  critical: '#ff2e5b',
  neutral: [250, 0.01, 0.03],
  primary: '#ff7a1a',
  secondary: '#e6e9ee',
  warning: '#ffe14a',
  tokens: {
    background: '#16181b',
    surface: '#24272b',
    line: '#ff7a1a',
    'text.dim': '#ff9a4d',
    'readout.label': '#ff9a4d',
    'readout.unit': '#ff9a4d',
    'press.cue': '#ff7a1a',
    'border.width': '0.26cqmin',
    gap: '2cqmin',
    'label.tracking': '0.14em',
    radius: '0'
  }
});

/**
 * Banu: a bazaar, plum panels with turquoise lines, saffron labels and a saffron history; soft and
 * round. Warning a hot orange, critical magenta.
 */
const banu = theme('Banu', {
  critical: '#ff2d8f',
  neutral: [335, 0.06, 0.035],
  primary: '#35e0cf',
  secondary: '#ffb21a',
  warning: '#ff8a1a',
  tokens: {
    background: '#14071a',
    surface: '#2a1131',
    line: '#2a9c93',
    'text.dim': '#ffbf47',
    'readout.label': '#ffbf47',
    history: '#ffb21a',
    'label.case': 'none',
    'label.tracking': '0.04em',
    radius: '0.6cqmin'
  }
});

/** The upstart for everyone: plain charcoal, no outlines, the numbers themselves in sky cyan. */
const consolidatedOutland = theme('Consolidated Outland', {
  critical: '#ff3b30',
  neutral: [50, 0.014],
  primary: '#4cc9f0',
  secondary: '#ff8a2a',
  warning: '#ff9f1c',
  tokens: {
    background: '#121212',
    surface: '#1f1f1f',
    line: '#1f1f1f',
    'readout.value': '#4cc9f0',
    'bar.value': '#4cc9f0',
    'readout.zeros': '#24566a',
    history: '#ff8a2a',
    'label.tracking': '0.1em',
    radius: '0.16cqmin'
  }
});

/**
 * Orison's skies: a saturated corporate blue, panels a step lighter, white light and sky-blue
 * labels.
 */
const crusader = theme('Crusader Industries', {
  critical: '#ff4b4b',
  neutral: [262, 0.09, 0.08],
  primary: '#e6efff',
  secondary: '#9cc8ff',
  warning: '#ffc23d',
  tokens: {
    background: '#0a1d45',
    surface: '#12306b',
    line: '#2f5fb3',
    'text.dim': '#9cc8ff',
    'readout.label': '#9cc8ff',
    'readout.zeros': '#2f5fb3',
    'light.off': '#183a7a',
    'bar.track': '#183a7a',
    history: '#9cc8ff',
    'status.on.text': '#0a1d45',
    gap: '1.8cqmin',
    'label.tracking': '0.1em',
    radius: '0.16cqmin'
  }
});

/**
 * Industrial hazard: hazard-yellow widgets on black, drawn in black. Warning a dark burnt
 * orange and critical red, deep enough to read on the yellow; lights on black get brighter ones.
 */
const drake = theme('Drake Interplanetary', {
  critical: '#ff1a5a',
  neutral: [65, 0.02],
  primary: '#f5c400',
  secondary: '#8c8c8c',
  warning: '#ff6a00',
  tokens: {
    background: '#0b0b0a',
    surface: '#f5c400',
    line: '#f5c400',
    text: '#141208',
    'text.dim': '#4a3d00',
    'readout.label': '#4a3d00',
    'readout.unit': '#4a3d00',
    'readout.value': '#141208',
    'readout.zeros': '#bf9900',
    'bar.value': '#141208',
    'bar.track': '#d4a900',
    'bar.fill': '#141208',
    history: '#141208',
    'light.off': '#2a2306',
    'light.critical.text': '#141208',
    'press.cue': '#f5c400',
    'press.ripple': '#141208',
    'status.warning': '#7a2e00',
    'status.critical': '#d0101a',
    'status.critical.text': '#ffffff',
    'light.warning': '#ff6a00',
    'light.critical': '#ff1a5a',
    'border.width': '0.26cqmin',
    'corner.width': '0.39cqmin',
    'label.tracking': '0.14em',
    radius: '0'
  }
});

/** Tevarin heritage: indigo panels, violet lines and light, teal labels; flowing, labels as typed. */
const esperia = theme('Esperia', {
  critical: '#ff3d6e',
  neutral: [292, 0.065, 0.035],
  primary: '#b98cff',
  secondary: '#48e0d2',
  warning: '#ffc857',
  tokens: {
    background: '#100b22',
    surface: '#1d1640',
    line: '#5b46a8',
    'text.dim': '#5fe6da',
    'readout.label': '#5fe6da',
    history: '#48e0d2',
    'label.case': 'none',
    'label.tracking': '0.05em',
    radius: '0.3cqmin'
  }
});

/** Xi'an commercial: sandstone panels with no outlines, aqua numbers and labels; rounded, as typed. */
const gatac = theme('Gatac Manufacture', {
  critical: '#ff5470',
  neutral: [75, 0.03, 0.03],
  primary: '#5fe6ff',
  secondary: '#e8c99a',
  warning: '#ffb347',
  tokens: {
    background: '#17130c',
    surface: '#2e261a',
    line: '#2e261a',
    text: '#f3e6cc',
    'text.dim': '#5fe6ff',
    'readout.label': '#5fe6ff',
    'readout.value': '#9ff0ff',
    'bar.value': '#9ff0ff',
    'readout.zeros': '#4a5a52',
    'label.case': 'none',
    'label.tracking': '0.04em',
    radius: '0.4cqmin'
  }
});

/**
 * Chrome yellow and industrial grey: a mid-grey MFD with darker inset panels, yellow lines and
 * labels. Warning orange, clear of the yellow.
 */
const greycat = theme('Greycat Industrial', {
  critical: '#ff3b30',
  neutral: [250, 0.004, 0.06],
  primary: '#ffd60a',
  secondary: '#c8ccd2',
  warning: '#ff8c1a',
  tokens: {
    background: '#33363a',
    surface: '#1a1b1d',
    line: '#ffd60a',
    'text.dim': '#ffd60a',
    'readout.label': '#ffd60a',
    'press.cue': '#ffd60a',
    'border.width': '0.26cqmin',
    'label.tracking': '0.12em',
    radius: '0'
  }
});

/**
 * Silver and white since the Wolf: monochrome white on black, precise and wide. Its old red and
 * yellow come back only as the alarms.
 */
const kruger = theme('Kruger Intergalactic', {
  critical: '#e5333a',
  neutral: [240, 0.008],
  primary: '#e4e9ef',
  secondary: '#9aa3ad',
  warning: '#ffcf33',
  tokens: {
    background: '#0a0b0d',
    line: '#c3cad2',
    'text.dim': '#9aa3ad',
    'readout.label': '#9aa3ad',
    'readout.zeros': '#3b4148',
    'label.tracking': '0.3em',
    radius: '0'
  }
});

/** Industrial and practical: one colour, teal on teal-black, like a monochrome screen. */
const misc = theme('MISC', {
  critical: '#ff5a5a',
  neutral: [185, 0.06, 0.02],
  primary: '#2fd0b8',
  secondary: '#e9dcc0',
  warning: '#ffd166',
  tokens: {
    background: '#051214',
    text: '#b9f6ec',
    'readout.value': '#2fd0b8',
    'bar.value': '#2fd0b8',
    'text.dim': '#1f9e8c',
    'readout.label': '#1f9e8c',
    line: '#14524a',
    'label.tracking': '0.1em',
    radius: '0.1cqmin'
  }
});

/**
 * MISC's performance brand: neon magenta outlines on pure black, cyan labels, tight. Warning an
 * electric yellow-green, critical orange-red.
 */
const mirai = theme('Mirai', {
  critical: '#ff3b1f',
  neutral: [275, 0.045, 0.02],
  primary: '#ff3fae',
  secondary: '#3fe6ff',
  warning: '#e6ff3d',
  tokens: {
    background: '#000000',
    surface: '#000000',
    line: '#ff3fae',
    'text.dim': '#3fe6ff',
    'readout.label': '#3fe6ff',
    history: '#3fe6ff',
    'press.cue': '#3fe6ff',
    gap: '1cqmin',
    'label.tracking': '0.18em',
    radius: '0.2cqmin'
  }
});

/**
 * Luxury: black with soft graphite panels, champagne-gold hairlines and labels, warm white light;
 * airy, labels as typed.
 */
const origin = theme('Origin Jumpworks', {
  critical: '#ff4040',
  neutral: [85, 0.012],
  primary: '#f2ece0',
  secondary: '#c9a868',
  warning: '#ff9f1c',
  tokens: {
    background: '#0b0b0b',
    surface: '#1b1a18',
    line: '#8f7444',
    'text.dim': '#c9a868',
    'readout.label': '#c9a868',
    'readout.zeros': '#4a4436',
    history: '#c9a868',
    'press.cue': '#c9a868',
    gap: '2.2cqmin',
    'label.case': 'none',
    'label.tracking': '0.08em',
    radius: '0.06cqmin'
  }
});

/** The founder: the classic look, blue-black with RSI blue light and blue labels. */
const rsi = theme('Roberts Space Industries', {
  critical: '#ff4d3d',
  neutral: [255, 0.04, 0.025],
  primary: '#2f8bff',
  secondary: '#5fd3ff',
  warning: '#ffb547',
  tokens: {
    background: '#060c17',
    surface: '#0d1a2e',
    line: '#24497a',
    'text.dim': '#6aa9ff',
    'readout.label': '#6aa9ff',
    'label.tracking': '0.12em',
    radius: '0.1cqmin'
  }
});

/** Ground forces in the dunes: a lifted sand-brown MFD with darker panels, rust labels, khaki light. */
const tumbril = theme('Tumbril Land Systems', {
  critical: '#ff2e5b',
  neutral: [70, 0.04, 0.04],
  primary: '#d9c08a',
  secondary: '#e2733d',
  warning: '#ff8a00',
  tokens: {
    background: '#2b2217',
    surface: '#1c160e',
    line: '#8a6a43',
    text: '#efe2c6',
    'text.dim': '#ec8550',
    'readout.label': '#ec8550',
    history: '#e2733d',
    'border.width': '0.26cqmin',
    'label.tracking': '0.12em',
    radius: '0.06cqmin'
  }
});

/** Every manufacturer's theme, in alphabetical order. */
export const manufacturerThemes: Theme[] = [
  aegis,
  anvil,
  aopoa,
  argo,
  banu,
  consolidatedOutland,
  crusader,
  drake,
  esperia,
  gatac,
  greycat,
  kruger,
  misc,
  mirai,
  origin,
  rsi,
  tumbril
];
```

## Appendix: the scale builder and colour maths (run this)

```ts
import { scaleSteps, type ScaleName, type ScaleTokenName } from '@mfdiy/schema';

/*
 * Exploration only: builds a theme's colour scales in OKLCH from one pinned colour per scale, so
 * neighbouring steps stay clearly distinct (0022). A first sketch of what the theme editor's
 * generator could do; not part of the contract.
 */

type Oklch = { c: number; h: number; l: number };

function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function fromLinear(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map(index => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255)) as [
    number,
    number,
    number
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
  };
}

function oklchToLinearRgb({ c, h, l }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1
  ];
}

/** The colour as hex, losing chroma until it fits in sRGB, so its lightness and hue stay put. */
export function oklchToHex(colour: Oklch): string {
  let c = colour.c;
  let rgb = oklchToLinearRgb({ ...colour, c });

  while (rgb.some(channel => channel < -0.0001 || channel > 1.0001) && c > 0) {
    c = Math.max(0, c - 0.002);
    rgb = oklchToLinearRgb({ ...colour, c });
  }

  return `#${rgb
    .map(channel =>
      Math.round(Math.min(1, Math.max(0, fromLinear(Math.min(1, Math.max(0, channel))))) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

/** Relative luminance, for WCAG contrast. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(index => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255)) as [
    number,
    number,
    number
  ];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours, 1 to 21. */
export function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];

  return (light + 0.05) / (dark + 0.05);
}

type ScaleOptions = {
  /** A light theme: steps count contrast away from a light background, so the scale runs dark. */
  light?: boolean | undefined;
};

type NeutralOptions = ScaleOptions & {
  /**
   * Raises the dark steps (OKLCH lightness, e.g. 0.03), most at the background and fading out by
   * the text, so a strongly tinted surface shows its colour: near black, there's little room for it.
   */
  lift?: number | undefined;
};

/**
 * A neutral scale: a tinted grey of one hue, from background to brightest text. `chroma` is the
 * tint at its strongest (around 0.01 for a near-grey, 0.05 for a strongly coloured neutral).
 */
export function neutralScale(hue: number, chroma: number, { lift = 0, light = false }: NeutralOptions = {}): string[] {
  const lightness = light
    ? [0.975, 0.935, 0.89, 0.83, 0.75, 0.64, 0.53, 0.36, 0.22]
    : [0.13, 0.19, 0.255, 0.32, 0.39, 0.46, 0.54, 0.75, 0.95];
  const tint = light ? [0.25, 0.4, 0.55, 0.7, 0.8, 0.9, 1, 1, 0.9] : [0.45, 0.6, 0.75, 0.9, 1, 1, 1, 0.8, 0.45];

  return lightness.map((l, index) =>
    oklchToHex({ c: chroma * (tint[index] ?? 1), h: hue, l: light ? l : l + lift * Math.max(0, 1 - index / 7) })
  );
}

/**
 * A colour scale pinned at step 8 (solid: lit, selected, primary) to `solid`, the brand colour
 * as given. Steps 1–7 climb evenly towards it in its hue; step 9 is a pale tint of it for the
 * brightest text.
 */
export function colourScale(solid: string, { light = false }: ScaleOptions = {}): string[] {
  const pinned = hexToOklch(solid);
  const first = light ? 0.97 : 0.13;
  const seventh = light ? Math.max(pinned.l + 0.1, 0.62) : Math.min(pinned.l - 0.09, 0.66);
  const ninth = light ? Math.min(pinned.l - 0.18, 0.3) : Math.max(0.95, Math.min(0.995, pinned.l + 0.05));
  const tint = [0.22, 0.33, 0.46, 0.58, 0.7, 0.82, 0.92];

  const steps = tint.map((share, index) =>
    oklchToHex({ c: pinned.c * share, h: pinned.h, l: first + ((seventh - first) * index) / 6 })
  );

  return [...steps, solid, oklchToHex({ c: pinned.c * (light ? 0.8 : 0.3), h: pinned.h, l: ninth })];
}

/** A scale's nine values as its tokens, e.g. `{ 'primary.1': …, …, 'primary.9': … }`. */
export function scaleTokens(name: ScaleName, values: string[]): Record<ScaleTokenName, string> {
  return Object.fromEntries(scaleSteps.map((step, index) => [`${name}.${step}`, values[index]])) as Record<
    ScaleTokenName,
    string
  >;
}

/** How far apart two hex colours are in OKLab: about 0.02 is barely visible, 0.1 clearly different. */
export function distance(first: string, second: string): number {
  const [a, b] = [hexToOklch(first), hexToOklch(second)].map(({ c, h, l }) => [
    l,
    c * Math.cos((h * Math.PI) / 180),
    c * Math.sin((h * Math.PI) / 180)
  ]) as [[number, number, number], [number, number, number]];

  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
```
