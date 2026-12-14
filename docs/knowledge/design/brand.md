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
vocabulary as MFD themes, but a player's theme never reaches it
([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)). See
`packages/ui`'s Storybook and https://mfdiy.app; the brand's theme is
`packages/ui/src/styles/themes/mfdiy.ts`.

## How it works

### One vocabulary, two scopes

- **Shared with MFD themes:** the semantic names (`surface`, `text.dim`, `accent`, `status.warning`)
  and the colour scales ([Theme contract](../themes/contract.md)), typography, borders, radius and glow.
  One set of names to learn, document and build the theme editor for.
- **Not shared:** spacing and sizing. An MFD's sizes scale with its cell and the screen; the chrome's
  are in pixels and rem, with touch-sized targets.
- **The brand theme, `mfdiy`**, sets the shared primitives. It's dark only, with no light and dark
  colour schemes, and never changes.
- **Separate variables.** The chrome uses its own prefix, `--ui-*`, never `--mfd-*`, so a player's theme
  can't reach it, not even the editing controls drawn over an MFD.
- **Plain values.** As `mfdiy` never changes, the chrome gets each shared token's value directly, never
  through a chain of fallbacks.
- **Private chrome tokens** sit in the same namespace, never in the theme contract: interaction states,
  stronger lines for emphasis and hover, danger tints, the canvas's editing overlay, spacing, sizes, a
  hairline, and square corners. Style props expose them by role (the `ui` rule).

### Panel white

- **Flat.** No elevation and no shadows: structure comes from hairlines and tone, as on the MFDs, which
  are flat too.
- **No hue of its own**: warm white on near-black, so the theme a player picks is the most colourful
  thing on screen and the chrome never clashes with it. The MFD feel comes from structure (mono type,
  hairlines, inversion, flatness), never from phosphor green, the look most MFD tools share. Selection
  and the primary action invert to solid white with dark ink. Colour is kept for meaning (warning,
  critical) and for the player's MFD.
- **The logomark is the one exception**: in the header over a profile, in the profile editor and in the
  theme editor, it takes the accent of what's shown or edited, fading from one page's to the next.
  Without one, it's white.
- **Floating layers** (dialogs, sheets, menus) sit one tone step lighter than the page, never on a
  shadow. Only one step, as the next is the hover fill and would hide hovered rows.

### Type

- **Martian Mono, condensed**, mono, bundled like every font ([Fonts](../themes/fonts.md)).
- **Uppercase only for short labels and buttons**; names, values, descriptions and headings in mixed
  case, for readability.
- **A few sizes**: label, body, value and heading (bold), and the landing page's headline, the one text
  larger than a heading.
- **No italics anywhere.** Martian Mono has none, so nothing a browser would italicise is.

### Icons

Material Symbols, Sharp, weight 300: square ends to match the square controls, strokes about as thick as
the text and the hairlines, one size, made for controls. Only the icons the chrome uses are bundled, so
they work offline like the fonts (`npm run icons -w @mfdiy/ui` adds one). An icon-only button always has
a name, shown as a tooltip with a mouse or a keyboard.

### Editing on the canvas

- **Editing controls** (the ghost of a move, the plus) use a hue MFD themes are unlikely to use, blue,
  the same in every theme.
- **The selection is black and white**: marching ants, white dashes over black, just outside the widget,
  marching clockwise, and handles filled white in a black rim, so one of the two shows on any theme,
  light or dark. The ants stand still with reduced motion.

### The landing page

The landing page wears the brand too, its content no wider than `size.page`. Colour on it comes
from the MFD in its hero, and its logomark takes the accent of the theme that MFD wears.

### How the chrome is built

With vanilla-extract, and every screen from `Box` with style props
([ADR-0032](../../adrs/ADR-0032-style-with-vanilla-extract-and-build-every-screen-from-box.md)); its
components are MFDIY's own, on Base UI
([ADR-0033](../../adrs/ADR-0033-build-interactive-components-on-base-ui-wrapped-in-packages.md), [Controls](controls.md),
the `ui` and `styling` rules). Its looks come only from the shared semantic tokens and the `mfdiy` theme:
no component tokens and no colour schemes of its own. Style props multiply only what's used: layout props
respond to container widths, colour and interaction props to the pointer and the element's state, and
type to nothing.
