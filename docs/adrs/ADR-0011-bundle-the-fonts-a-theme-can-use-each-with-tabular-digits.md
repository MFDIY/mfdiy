# ADR-0011: Bundle the fonts a theme can use, each with tabular digits

Date: 2026-12-11
Knowledge: none

## Status

Accepted

## Context

A font pairing changes a theme's character more than its colours do: in an exploration of a theme per
ship manufacturer, a stencil for a military maker or a wide face for a precise one did more than any
palette. So themes need a choice of fonts. But an MFD's fonts carry constraints most text doesn't.

- **It must look the same on every screen.** A font left to what a device has installed falls back to
  something else on most phones.
- **It must work offline.** The bridge serves the app on the local network, so fonts can't come from a
  CDN.
- **Numbers must hold still.** Digits roll on drums, one column per place, numbers are right-aligned,
  and values are sized to fill their width; all depend on every digit being the same width, and on
  knowing that width.
- **Players type their own labels**, in their own languages.

### Approach 1: Any font, by name or stack

Let a theme name any font family or font stack. Flexible, but it shows differently on every device,
fails offline, and nothing guarantees tabular digits.

### Approach 2: Fonts players supply

Let a theme carry its own font files. Full control, but files must be stored, shared and checked, and
each needs its licence and digit width (issue #68).

### Approach 3: A set of bundled fonts

MFDIY bundles a limited set of fonts, each checked, measured and licensed to share, and a theme names
one for words and one for numbers.

## Decision

Approach 3. A theme names a bundled font for text and one for numbers (`font.text`, `font.numeric`),
never a stack, and the theme editor offers them in a picker. To be bundled, a font must be licensed to
share (SIL Open Font License), have exactly tabular digits (a font whose digits are even slightly
uneven is left out rather than made to fit), and cover Latin Extended. The set favours fonts that do
both text and numbers, so players can pair any two. Each font records its digits' width and baseline
beside its name, so values fill their width in any font.

**Exceptions:**

- Cyrillic isn't required.
- Which fonts ship is open: every candidate that passes is bundled on trial
  ([Fonts](https://github.com/MFDIY/mfdiy/blob/e93e880/docs/knowledge/themes/fonts.md)).

## Consequences

**Benefits**

- An MFD looks the same on every screen, online or not.
- Drums, right-aligned numbers and sized values work in every font.
- Themes can differ in character, not only colour.

**Disadvantages**

- Players can't use a font MFDIY doesn't ship. _Mitigation:_ several fonts of different characters, and
  issue #68 for players' own.
- Each font must be measured and given a drum blur strip before it's bundled. _Mitigation:_ the
  research note says how, and a script generates the strip.
