# 0028: The theme editor

- **Status:** Proposed (the layout is still to be tried; the rest is agreed)
- **Scope:** in the first public beta (0020)
- **Date:** 2026-12-02

## Context

Themes are data (0002), with a fixed contract of tokens in three tiers (0022), and the player picks which one each profile and page wears (0027). Players need a way to make their own, without writing a theme file. Importing and exporting themes come later; this record covers making and changing one.

## Decision

- **Seeded first.** A theme editor never opens on a blank theme. A new theme starts from a seed: its colour palette, a roundness and a thickness.
  - **Palette:** the core colours only, one per scale, and a **Dark / Light** switch, dark by default. The generator builds each scale's nine steps from its colour (0022). Warning and critical may be left out: then they take sensible defaults for a dark or a light theme.
  - **Roundness** sets `radius`.
  - **Thickness** sets every thickness the contract has (`border.width`, `corner.width`, `light.rim.width`) to the same value. Each can then be thickened or thinned on its own in the editor.
  - **Seeding again** is allowed from inside the editor. It regenerates what the seed sets, overwriting edits to those tokens, and can be undone.
- **A specimen and a panel.** Widgets and swatches drawn in the theme, updated live, beside a panel of the theme's fields.
- **Clicking a part of the specimen** (a Bar's track, a Light's rim) opens its token in the panel.
- **Colours are picked with the browser's own picker** for now, beside the hex value.
- **Contrast checks run live** as values change, like the checks the manufacturer themes are held to (`manufacturers.test.ts`): text and lit legends against what they sit on, and steps distinct from their neighbours.

## Open questions

- **The layout**, on desktops and phones alike. To try in Storybook: each section of the panel headed by the thing it edits, at 1× and 3×, sticking while its fields scroll under it, with a full specimen beside the panel where there's room. A canvas that pans and zooms (0024) is the fallback, though simpler is preferred.
- The panel's sections, which follow the token graph (0022). A test keeps that graph layered (`tokenGraph.test.ts`, 0022), and it passes with no known violations.

## Consequences

- "Theme editor" and "seed" are in the vocabulary (0025); "editor" never stands on its own.
