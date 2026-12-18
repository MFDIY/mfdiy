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
colourless, so the player's MFD is the most colourful thing on screen. See `packages/ui`'s Storybook and
https://mfdiy.app; the brand's theme is `packages/ui/src/styles/themes/mfdiy.ts`. The chrome is built
from `Box` and MFDIY's own components on Base UI
([ADR-0032](../../adrs/ADR-0032-style-with-vanilla-extract-and-build-every-screen-from-box.md),
[ADR-0033](../../adrs/ADR-0033-build-interactive-components-on-base-ui-wrapped-in-packages.md)), which
behave as [Controls](controls.md) says.

## How it works

### One vocabulary, two scopes

- **Choosing a theme never changes the chrome**, unless designed to, as the logomark takes the theme's
  accent. The chrome borrows the names MFD themes use for what it shares with them, so there's one set
  of names to learn, never a promise that the two look alike
  ([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)).
- **Not shared:** spacing and sizing. An MFD's sizes scale with its cell and the screen; the chrome's
  don't, and its targets are touch-sized.
- **The brand theme, `mfdiy`**, is dark only, with no light and dark colour schemes, and never changes.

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

- **Martian Mono, condensed.**
- **Uppercase only for short labels and buttons**; names, values, descriptions and headings in mixed
  case, for readability.
- **A few sizes**; only the landing page's headline is larger than a heading.
- **No italics anywhere.** Martian Mono has none, so nothing a browser would italicise is.

### Icons

Material Symbols, Sharp, weight 300: square ends to match the square controls, strokes about as thick as
the text and the hairlines, one size, made for controls. An icon-only button always has a name, shown as
a tooltip with a mouse or a keyboard.

### Editing on the canvas

- **Editing controls** (the ghost of a move, the plus) use a hue MFD themes are unlikely to use, blue,
  the same in every theme.
- **The selection is black and white**: marching ants, white dashes over black, just outside the widget,
  marching clockwise, and handles filled white in a black rim, so one of the two shows on any theme,
  light or dark. The ants stand still with reduced motion.

### The landing page

The landing page wears the brand too. Colour on it comes from the MFD in its hero, and its logomark takes
the accent of the theme that MFD wears.
