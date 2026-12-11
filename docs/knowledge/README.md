# Knowledge base

How each part of MFDIY works now: one page per thing, grouped by area, changed in the same pull request
as the behaviour it describes. Write pages with the `write-knowledge-page` skill. Why things were
decided is in [`docs/adrs/`](../adrs/) ([ADR-0001](../adrs/ADR-0001-keep-shared-context-in-the-repository-and-load-it.md)).

Areas still to move from the legacy records in [`docs/decisions/`](../decisions/) are set out in
[the plan](../plans/ai-first.md); until then, search [`_inbox.md`](_inbox.md).

## Themes

How an MFD's look is themed, and how players choose and make themes.

- [The theme contract](themes/contract.md): the tokens, their tiers and what they mean.
- [Theme values](themes/values.md): what each token's value may be; lengths in units.
- [Fonts](themes/fonts.md): the bundled fonts and what a font must do.
- [Standard themes](themes/standard-themes.md): the themes MFDIY ships, and their checks.
- [Choosing a theme](themes/choosing-a-theme.md): which theme an MFD wears, and theme previews.
- [The theme editor](themes/theme-editor.md): making and changing a theme.
- [The theme library](themes/theme-library.md): the Themes tab, new themes, saving and files.

## Widgets

What MFDs are built from, and how each widget shows its data.

- [Widget types](widgets/widget-types.md): primitives, manifests, the types and their previews.
- [Pressing a widget](widgets/pressing.md): actions, corners, the game's answer and page buttons.
- [The Light](widgets/light.md), [the Label](widgets/label.md), [the Readout](widgets/readout.md) and
  [the Bar](widgets/bar.md).
- [Digits](widgets/digits.md): drums, motion blur, smaller decimals.
- [Steady numbers](widgets/steady-numbers.md): reducing jitter and updates per second.
- [History](widgets/history.md): a number's recent past, recorded and drawn.
- [Labels and legends](widgets/labels-and-legends.md): the marquee, and legends on two lines.
- [Sizing and fitting](widgets/sizing.md): sizes in the page's cell, outlines, and small cells.
- [How widgets show alerts](widgets/alerts.md): warning, critical, glows and the blink.

## Design

MFDIY's own look, worn by the builder's chrome and the landing page.

- [The brand](design/brand.md): Panel white, the `mfdiy` theme and the chrome's tokens.
- [Controls](design/controls.md): how the chrome's components behave.
- [Numbers](design/numbers.md): how numbers and units are written, on the MFD and in the chrome.
