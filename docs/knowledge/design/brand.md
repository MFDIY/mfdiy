---
code:
  - packages/ui/src/styles/
  - packages/ui/src/components/Logomark/
  - packages/ui/src/components/Icon/
  - packages/ui/scripts/generate-icons.ts
  - site/src/
decisions:
  - ADR-0005
  - ADR-0032
  - ADR-0033
---

# The brand

MFDIY's own look, worn by the builder's chrome and the landing page: **Panel white**, flat and
colourless, so the player's MFD is the most colourful thing on screen. It speaks the same token
vocabulary as MFD themes, but a player's theme never reaches it ([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)). See `packages/ui`'s
Storybook (`npm run dev -w @mfdiy/ui`) and https://mfdiy.app.

## How it works

### One vocabulary, two scopes

- **Shared with MFD themes:** the semantic names (`surface`, `text.dim`, `accent`, `status.warning`)
  and the colour scales ([Theme contract](../themes/contract.md)), typography, borders, radius and
  glow. One set of names to learn, document and build the theme editor for.
- **Not shared:** spacing and sizing. An MFD's sizes scale with its cell and the screen; the chrome's
  are in pixels and rem, with touch-sized targets.
- **The brand theme, `mfdiy`** (`packages/ui/src/styles/themes/mfdiy.ts`), sets the shared primitives.
  It's dark only, with no light and dark colour schemes, and never changes.
- **Separate variables.** The chrome uses its own prefix, `--ui-*`, never `--mfd-*`, so a player's
  theme can't reach it, not even the editing controls drawn over an MFD.
- **Resolved at build time.** As `mfdiy` never changes, each shared token is resolved once along its
  fallback chain (`resolveToken`) into `chromeTokens` (`themes/chrome.ts`), and the chrome gets plain
  values, with no `var()` chains.
- **Private chrome tokens** sit in the same namespace, never in the theme contract: interaction states
  (hover, pressed, focus, disabled), lines a step brighter for emphasis and hover (`line.strong`, then
  `line.bright`), danger tints, the canvas's editing overlay, spacing, sizes (`size.control`,
  `size.column`, `size.page`), a hairline, and square corners. Style props expose them by role (the
  `ui` rule).

### Panel white

- **Flat.** No elevation and no shadows: structure comes from hairlines and tone, as on the MFDs,
  which are flat too.
- **No hue of its own**: warm white on near-black, so the theme a player picks is the most colourful
  thing on screen and the chrome never clashes with it. The MFD feel comes from structure (mono type,
  hairlines, inversion, flatness), never from phosphor green, the look most MFD tools share. Selection and the primary action invert
  to solid white with dark ink. Colour is kept for meaning (warning, critical) and for the player's MFD.
- **The logomark is the one exception**: in the header over a profile, in the profile editor and in the theme editor, it takes the accent of what's shown or edited, fading from one page's to the next. Without one, it's white.
- **Floating layers** (dialogs, sheets, menus) sit on `surface.raised`, one tone step lighter than the
  page, never on a shadow. Only one step, as the next is the hover fill and would hide hovered rows.

### Type

- **Martian Mono at 87.5% width**, mono and condensed, bundled like every font
  ([Fonts](../themes/fonts.md)).
- **Uppercase only for short labels and buttons**; names, values, descriptions and headings in mixed
  case, for readability.
- **A few sizes** (`font.size.*` in `chromeTokens`): label, body, value and heading (bold), and
  `display`, the landing page's headline, the one text larger than a heading.
- **No italics anywhere.** Martian Mono has none, so the reset sets `font-style: normal` on everything a
  browser italicises.

### Icons

Material Symbols, Sharp, weight 300: square ends to match the square controls, strokes about as thick as
the text and the hairlines, one size, made for controls. Only the icons the chrome uses are bundled,
generated as paths (`npm run icons -w @mfdiy/ui`), so they work offline like the fonts. An icon-only
button always has a name, shown as a tooltip with a mouse or a keyboard.

### Editing on the canvas

- **Editing controls** (the ghost of a move, the plus) use a hue MFD themes are unlikely to use, blue,
  the same in every theme (`canvas.*` in `chromeTokens`).
- **The selection is black and white**: marching ants, white dashes over black, just outside the widget,
  marching clockwise, and handles filled white in a black rim, so one of the two shows on any theme,
  light or dark. The ants stand still with reduced motion (`canvas.selection.light`,
  `canvas.selection.dark`).

### The landing page

The landing page (`site/`) wears the brand too. Its content is at most `size.page` wide. Colour on it
comes from the MFD in its hero, and its logomark takes the accent of the theme that MFD wears.

### How the chrome is built

The chrome's mechanics came from an earlier design system, Bonsai: a vanilla-extract theme contract
(`createGlobalThemeContract`), Sprinkles, `Box` with style props, and Storybook
([ADR-0032](../../adrs/ADR-0032-style-with-vanilla-extract-and-build-every-screen-from-box.md)). Its
looks were replaced by the shared semantic tokens and the `mfdiy` theme, and its components by
MFDIY's own on Base UI ([Controls](controls.md), the `ui` and `styling` rules). Sprinkles only
multiply what's used: layout props respond to container widths, colour and interaction props to the
pointer and the element's state, and type to nothing.
