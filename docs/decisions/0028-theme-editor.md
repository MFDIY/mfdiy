# 0028: The theme editor

- **Status:** Proposed (the layout is being tried; what's below is agreed)
- **Scope:** in the first public beta (0020)
- **Date:** 2026-12-02 (updated 2026-12-02: one column, the reference screen, drawings; 2026-12-03: the order of sections, the palette, the head's width)

## Context

Themes are data (0002), with a fixed contract of tokens in three tiers (0022), and the player picks which one each profile and page wears (0027). Players need a way to make their own, without writing a theme file. Importing and exporting themes come later; this record covers making and changing one.

## Decision

- **Seeded first.** A theme editor never opens on a blank theme. A new theme starts from a seed: its colour palette, a roundness and a thickness.
  - **Palette:** the core colours only, one per scale, and a **Dark / Light** switch, dark by default. The generator builds each scale's nine steps from its colour (0022). Warning and critical may be left out: then they take sensible defaults for a dark or a light theme.
  - **Roundness** sets `radius`.
  - **Thickness** sets every thickness the contract has (`border.width`, `corner.width`, `light.rim.width`) to the same value. Each can then be thickened or thinned on its own in the editor.
  - **Seeding again** is allowed from inside the editor. It regenerates what the seed sets, overwriting edits to those tokens, and can be undone.
- **One column on every device** (the maintainer, 2026-12-02), as wide as the narrowest phone supported, 320 px (`size.column`, padding included), so it's laid out the same everywhere. Where two such columns fit (`size.columns`, 640 px, from a 700 px wide screen), each section's title, widget and drawing sit in a column of their own beside its fields, and stay in view while the section's fields scroll (the maintainer, 2026-12-02). That column is a panel wide and a third of the rest, leaving the fields two thirds (the maintainer, 2026-12-03). A side-by-side layout was tried first, a page of widgets beside a panel; the page becomes a **preview** of its own, later (on a desktop perhaps the right half of the screen), and the theme editor comes first.
- **Sections** follow the token graph (0022), each the tokens of one thing, with every token in exactly one (`sections.test.ts`). The box's sizes have a section of their own, apart from its colours, so the drawing stays in view while they change. Spacing (`gap`) is headed by four widgets two by two, seen through a patch one widget in size centred where they meet, so the space between them shows (the maintainer, 2026-12-03). Only those four follow the theme's gap: every other widget, the drawings and the patches of page they sit on keep Phosphor's, so changing the gap moves nothing else. Warning and critical is headed by a Shield Readout at both, one above the other: at 14 %, warning, and at 4 %, critical, so the difference shows (critical fills the widget, warning colours its digits). Interaction is headed by every state of a press at once, held still (`frozen`, and a `ripple` held partway spread, on `Pressable`), each a key named by its state, 3 × 2 and two to a row, so the six fit the narrowest phone: idle, pressed, waiting, accepted, refused and unavailable (the maintainer, 2026-12-03).
- **The theme builds up** (the maintainer, 2026-12-03): what gives it its identity comes first, the broad choices next, and the widgets last, as they mostly refine what came before. In order: Palette, Colours (the background, the box and its line, text, the accent), Typography (fonts, case and tracking, no colours), Warning and critical, Shape (roundness, corners, outlines and padding), Spacing, Interaction (how a pressable widget answers a press), then one section per widget (Readout, Bar, Light, Label), each with every token only it reads. The widgets' sections sit under a heading of their own, Widgets, with a line saying they follow the choices above and can change any of them for one kind of widget.
- **The palette is a table** across the whole width, on every device (the maintainer, 2026-12-03): a row per scale, named at its start, under a header numbering the steps, so a step a field follows (`neutral.5`) is found without counting.
- **A field without a value of its own shows the token it follows** as its placeholder (`neutral.4`, `background`), and a colour's swatch shows what that resolves to (the maintainer, 2026-12-03).
- **Each section is headed by its widget, as it looks on the reference screen**: a 16:10 screen of 1024 × 640 px with the default 24 × 16 grid, a cell of 40 px, as the instruments' stories use, and a unit of 0.64 px (the maintainer, 2026-12-02). The same on every device, so a theme looks the same while it's made on a phone or a PC. The widget is never magnified, which would show its labels larger than they can be; it's given as many cells as fit the narrowest phone's column instead, 7 × 4 (4 × 3 for a Light or a key) (the maintainer, 2026-12-03).
- **A technical drawing points at each length a section sets** (the maintainer, 2026-12-02): the widget's top left corner magnified 6×, cut off where a row per length starts under it, each dimension's ends running up in solid lines into the edges it measures, and a dashed leader to the token's name after it; a length that spans the others (the box's radius) goes above, its lines running down into the box's top edge. Drawn from the theme's values, so it changes in proportion as they're edited, while the widget above shows the result at its size. The theme's colours are only in the widget; the measuring is in the interface's. The first is the box model (corners, air, the box's line, roundness and padding); the Bar and the Light are to follow. Before it, close-ups at 1× and 3× of each section's widget were tried: the 3× crops didn't explain what each token sets.
- **Clicking a part of the preview** (a Bar's track, a Light's rim) opens its token.
- **Colours are picked with the browser's own picker** for now, beside the hex value.
- **Contrast checks run live** as values change, like the checks the manufacturer themes are held to (`manufacturers.test.ts`): text and lit legends against what they sit on, and steps distinct from their neighbours.

## Open questions

- Which sections get a drawing after the box model, and how a preview opens from the theme editor.
- The words fields are labelled with: token names for now, in the drawing and the fields alike.

## Consequences

- "Theme editor" and "seed" are in the vocabulary (0025); "editor" never stands on its own.
