---
code:
  - packages/schema/src/tokens.ts
  - packages/instruments/src/theme/contract.css.ts
  - packages/instruments/src/theme/token.ts
  - packages/instruments/src/theme/applyTokens.ts
  - packages/instruments/src/theme/pageToken.ts
  - packages/instruments/src/theme/tokenGraph.test.ts
decisions:
  - ADR-0004
  - ADR-0014
  - ADR-0005
  - ADR-0006
  - ADR-0007
  - ADR-0008
  - ADR-0010
---

# The theme contract

The tokens a theme sets, and how the MFD reads them, so a theme restyles every widget without touching
its code. The tokens, tiers and fallbacks are `tokens` in `packages/schema/src/tokens.ts`; what each
value may be is in [Theme values](values.md).

## How it works

### Every look is a token

- A widget never hard-codes a visual value; it reads tokens (`--mfd-*`), so a theme reaches every
  widget
  ([ADR-0004](../../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)).
- A theme is data, shared as JSON: it names values, never carries CSS, and a value its token doesn't
  accept never reaches the MFD. It may set any token, at any tier, but can't add its own.

### Three tiers

1. **Primitive**: the palette and other raw values (fonts, lengths, the blink). The only tokens with
   values of their own; every theme sets them all
   ([ADR-0014](../../adrs/ADR-0014-make-every-theme-set-every-primitive-itself.md)).
2. **Semantic**: what something means (`text.dim`, `status.warning`), falling back to a primitive.
3. **Component**: one part of one widget (`bar.track.radius`), falling back to a token of its own part
   or to a semantic one.

A primitive overridden on one widget reaches every token that follows it there, so fallbacks are
resolved where a token is used, never once on the MFD's root (read tokens through `token()`, the
`instruments` rule).

**Nearly everything is themable, one part at a time**
([ADR-0006](../../adrs/ADR-0006-layer-tokens-in-three-tiers-with-a-token-of-its-own-for.md)).
A part a player may change alone has a component token following a shared one (`bar.fill.radius` →
`bar.track.radius` → `radius`), so themes set few.

### The graph stays layered

`tokenGraph.test.ts` holds the fallbacks to these rules:

- A token falls back to its own part's tokens or to the tier above, never sideways into another
  widget's.
- Each widget reads only its own component tokens. Where two widgets show the same kind of thing, each
  has a token of its own following a shared semantic one (`readout.zeros` and `bar.zeros` → `zeros`).
- Two semantic tokens don't start at the same step, unless they only start out alike: a theme may give
  its background a mid tone while text on a filled warning needs the far end of the scale.
- Every token is read by something, the builder chrome included; a token for a feature arrives with it.
  Renaming or removing one needs a migration ([Theme values](values.md#versions)).

### The colour scales

Four scales of nine steps, `.1` to `.9`: `neutral`, `accent` (the theme's colour, and whatever is on),
`warning` and `critical`
([ADR-0007](../../adrs/ADR-0007-name-colour-scales-by-role-and-warning-and-critical-by.md)). They're
named by role, never by hue: Amber CRT's `neutral` is amber. Steps count contrast away from the
background, so a light theme reverses a scale rather than renaming it, and each is clearly distinct from
its neighbours.

### What the semantic tokens mean

- **`background`** is the MFD itself, behind its widgets and in the gaps between them. **`surface`** is
  what a widget's outline encloses, and follows the background unless a theme pairs two colours (yellow
  widgets on black). Text must read on both.
- **`accent`** marks rather than reports: the focus ring, tap to engage, a press waiting for the game.
  What's on follows it unless set.
- **Warning and critical are meanings, not hues**
  ([ADR-0007](../../adrs/ADR-0007-name-colour-scales-by-role-and-warning-and-critical-by.md)):
  warning needs attention soon, critical means act now. Each must stand out from what's on, from the
  other and from the background. Critical also blinks.
- **Something other than colour may tell them apart**
  ([ADR-0008](../../adrs/ADR-0008-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)).
  With `warning.fill` on, warning fills as critical does and may share the colour of what's lit, and
  critical, which blinks, may share warning's: so a theme can be monochrome. With reduced motion critical
  doesn't blink, so there it looks like warning, and a player who needs reduced motion picks another
  theme.
- **`track`** is the empty part of anything that fills; **`zeros`** the leading zeros that pad a number
  ([Numbers](../design/numbers.md)); **`history`** what a widget remembers of past values.
- **`text.glow`** makes text bloom like a CRT's phosphor. At 0 nothing is drawn, as a glow of no width
  still draws the text twice, heavier.

### Overrides

A profile, a page and a widget can each override token values, nearest first (`pageToken` for chrome
showing a page's colour).

### What isn't in a theme

- **The space between widgets is** (`gap`), as players control it like any other part of the look.
- **A screen's safe area isn't**: it belongs to the screen, not a look shared between screens (issue
  #66).
- **Motion isn't**, except the blink's timing
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).
- **Hover and pressed states aren't**: the MFD is used by touch ([Pressing](../widgets/pressing.md)).
- **Nothing a player's theme sets reaches the chrome**
  ([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)).

## Open

- Whether a theme should hold layout-level choices, such as a widget's frame style, or only its look.
- Raw custom CSS in themes: issue #69.
- Editing the profile's, a page's and a widget's overrides in the builder (issue
  [#98](https://github.com/MFDIY/mfdiy/issues/98)).
