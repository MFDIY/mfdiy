# Knowledge base

What's agreed about each part of MFDIY that the code can't say. These pages are being retired one area at
a time, in favour of doc comments, scoped rules and issues
([ADR-0050](../adrs/ADR-0050-keep-what-the-code-can-t-say-beside-the-code-and-retire-the.md)): an area
missing here has no pages, and none are added. Until its area's turn, a page changes in the same pull
request as the behaviour it describes, and takes no new open work, which goes in an issue. Write pages with the `write-knowledge-page` skill. Why things were
decided is in [`docs/adrs/`](../adrs/) ([ADR-0001](../adrs/ADR-0001-keep-shared-context-in-the-repository-and-load-it.md)).

## Themes

How an MFD's look is themed, and how players choose and make themes.

- [The theme contract](themes/contract.md): the tokens, their tiers and what they mean.
- [Theme values](themes/values.md): what each token's value may be; lengths in units.
- [Fonts](themes/fonts.md): the bundled fonts and what a font must do.
- [Standard themes](themes/standard-themes.md): the themes MFDIY ships, and their checks.
- [Choosing a theme](themes/choosing-a-theme.md): which theme an MFD wears, and theme previews.
- [The theme editor](themes/theme-editor.md): making and changing a theme.
- [The theme library](themes/theme-library.md): the Themes tab, new themes, saving and files.

## The builder

How a player builds a profile in the profile editor.

- [The profile editor](builder/profile-editor.md): one editor for every host; the header, pages, Save,
  undo and leaving.
- [Panels and sheets](builder/panels-and-sheets.md): the library and properties as sidebars or sheets,
  and side tasks.
- [Shapes and grids](builder/shapes-and-grids.md): a profile's shape, a page's grid, overlap and
  stacking.
- [Adding and arranging widgets](builder/arranging-widgets.md): adding, moving, resizing, copying and
  pasting.
- [Panning and zooming](builder/pan-and-zoom.md): the canvas's view, by fingers, mouse and keys.
- [The properties panel](builder/properties-panel.md): a widget's, a page's and the profile's settings.
- [Connecting data and alerts](builder/connecting-data.md): a slot's signal, its alerts and Reset.
- [Shared subgrids](builder/shared-subgrids.md): widgets on every page, and entering a subgrid.

## The app

The app around the MFD and the editor: showing it, keeping it on, connecting and saving.

- [Showing a profile](app/showing-a-profile.md): its address, the header strip, Fullscreen and Edit,
  and fitting the screen.
- [Keeping the screen on](app/keeping-the-screen-on.md): tap to engage, Wake Lock and the silent video.
- [Connecting a device](app/connecting-a-device.md): the QR codes and the Connect a device page.
- [Saving profiles](app/saving-profiles.md): the Profiles tab, Save, revisions and conflicts, and the
  library on the bridge.

## The bridge

The app on the gaming PC that serves the app, holds the game's data and keeps the library.

- [Running the bridge](bridge/running-the-bridge.md): serving the app, ports, the console, addresses
  and its folder.
- [The protocol](bridge/protocol.md): what the bridge and the app say over the WebSocket.
- [Signals and sources](bridge/signals-and-sources.md): the catalogue, adapters, the simulator and the
  game.
- [Who can reach the bridge](bridge/security.md): which connections it takes and what it checks.
- [The Windows download](bridge/windows-download.md): the zip, its launcher, and Windows' prompts.

## Design

MFDIY's own look, worn by the builder's chrome and the landing page.

- [The brand](design/brand.md): Panel white, the `mfdiy` theme and the chrome's tokens.
- [Controls](design/controls.md): how the chrome's components behave.
- [Numbers](design/numbers.md): how numbers and units are written, on the MFD and in the chrome.
- [The glossary](design/glossary.md): one word for each thing, in everything a player reads.

## Product

What MFDIY offers, and who pays for what.

- [Paid offerings](product/paid-offerings.md): what stays free, who pays, and the plans to come.

## The site

The landing page at https://mfdiy.app, and the mailing list.

- [The landing page](site/landing-page.md): its copy, sections, accent, resting out of view and the
  social preview.
- [The hero](site/hero.md): the live MFD, its two pages, their flights and the themes.
- [The played editor](site/played-editor.md): the profile editor playing itself, and `/try/`.
- [The mailing list](site/mailing-list.md): signing up, confirming, and the privacy page.

## Development

How the repository is built and checked.

- [The packages](development/packages.md): the workspaces, who uses whom, and what lint enforces.
- [Testing](development/testing.md): stories as tests, screenshots, and the commands.
