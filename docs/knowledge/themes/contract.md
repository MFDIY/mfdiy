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
  - ADR-0005
  - ADR-0007
  - ADR-0008
  - ADR-0009
  - ADR-0011
  - ADR-0014
---

# The theme contract

The set of tokens a theme sets, and how the MFD reads them: every colour, font, line, corner, glow and
space on an MFD comes from one of them, so a theme restyles every widget without touching its code.
The tokens, their tiers, types and fallbacks are in `tokens` in `packages/schema/src/tokens.ts`. What
each value type accepts is in [Theme values](values.md); the themes MFDIY ships are in
[Standard themes](standard-themes.md).

## How it works

### Every look is a token

- A widget never hard-codes a visual value. It reads tokens, which are CSS custom properties
  (`--mfd-*`, `vars` in `contract.css.ts`), so a theme reaches every widget, those not built yet
  included ([ADR-0004](../../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)).
- A theme is data: a schema version, a name and token values (`ThemeSchema`), saved, exported and
  shared as JSON. A theme names its values; it never carries CSS.
- `applyTokens` turns token values into CSS variables on an element, dropping any value its token
  doesn't accept. Themes are checked against the schema when they're read; this is the last line.
- The set of tokens is fixed by the contract. A theme may set any of them, at any tier, but can't add
  its own.

### Three tiers

1. **Primitive**: the palette and other raw values (fonts, lengths, the blink). The only tokens with
   values of their own; every theme sets them all ([ADR-0017](../../adrs/ADR-0017-make-every-theme-whole-never-built-on-another.md)).
2. **Semantic**: what something means (`text.dim`, `status.warning`), falling back to a primitive.
3. **Component**: one part of one widget (`bar.track.radius`), falling back to a token of its own part
   or to a semantic one.

Semantic and component tokens have no value on the MFD's root: `token()` resolves each fallback chain
where the token is used, so a primitive overridden on one widget still reaches the tokens that follow
it there. Read MFD tokens through `token()`, never `vars` directly (the `instruments` rule).

**Nearly everything is themable, one part at a time** ([ADR-0007](../../adrs/ADR-0007-layer-tokens-in-three-tiers-with-a-token-of-its-own-for.md)). Standard themes set mostly shared
tokens, so a theme has one roundness and one set of colours; each part a player may want to change
on its own has a component token that falls back to the shared one (`bar.fill.radius` →
`bar.track.radius` → `radius`), so changing it changes nothing else.

### The graph stays layered

`tokenGraph.test.ts` holds the fallbacks to these rules, run by lint-staged whenever code that reads
tokens changes (`npm run test:tokens -w @mfdiy/instruments`):

- A token falls back to its own part's tokens or to the tier above, never sideways into another
  widget's.
- Each widget reads only its own component tokens. Where two widgets show the same kind of thing, each
  has a token of its own following a shared semantic one (`readout.zeros` and `bar.zeros` → `zeros`).
- Two semantic tokens don't start at the same step side by side, unless they mean different things
  that only start out alike (`sharedDefaults` lists them: `background` and `status.critical.text` both
  start at `neutral.1`, as a theme may give its background a mid tone while text on a fill needs the
  far end of the scale).
- Every token is read by something, directly or as a fallback, the builder chrome included. A token
  nothing reads is removed; a token for a feature arrives with the feature. Adding a token is never a
  breaking change; renaming or removing one is, and needs a `THEME_SCHEMA_VERSION` bump and a
  migration ([Theme values](values.md)).

### The colour scales

Four scales of nine steps, `.1` to `.9`: `neutral`, `accent` (the theme's colour, and whatever is on),
`warning` and `critical` ([ADR-0008](../../adrs/ADR-0008-name-colour-scales-by-role-and-warning-and-critical-by.md)). They're named by role, never by hue, so a theme recolours a scale
without its name becoming wrong: Amber CRT's `neutral` is amber. Steps count contrast away from the
background, so a light theme reverses a scale rather than renaming it. Every step stays clearly
distinct from its neighbours. Themes use far fewer steps than nine; all are there so a player's
changes stay consistent.

### What the semantic tokens mean

- **`background`** is the MFD itself, behind its widgets and in the gaps between them. **`surface`** is
  what a widget's outline encloses (a boxed Readout, a Bar, a pressable Label), and falls back to the
  background, so widgets sit on it unless a theme pairs two colours (yellow widgets on black). Text
  tokens apply to both, so a theme whose surface and background differ keeps its text readable on
  each; an unboxed Readout sits on the background.
- **`accent`** is the scale's solid step, `accent.8`, unless set: the theme's colour where it marks
  rather than reports (the focus ring, tap to engage, a press waiting for the game). What's on,
  `status.on`, follows it unless set.
- **Warning and critical are meanings, not hues** ([ADR-0008](../../adrs/ADR-0008-name-colour-scales-by-role-and-warning-and-critical-by.md)): warning needs attention soon, critical
  means act now. Amber and red are the defaults; a theme may pick others, as long as each stands out
  from what's on, from the other and from the background. Critical also blinks, on a timing the theme
  sets ([Theme values](values.md), [ADR-0011](../../adrs/ADR-0011-keep-motion-fixed-and-theme-only-the-blink-in-steps-of-one.md)).
- **Something other than colour may tell them apart** ([ADR-0009](../../adrs/ADR-0009-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)). With `warning.fill` on, a Readout, a
  Bar or a Light at warning fills as critical does, its text in `status.warning.text`; warning may then
  share the colour of what's lit, and critical, which blinks, may share warning's. `themes.test.ts`
  lets colours be alike only where a fill or the blink tells them apart. This is what lets a theme be
  monochrome, like the CRT themes. With reduced motion critical doesn't blink, so in a monochrome theme
  it looks like warning: a player who needs reduced motion can choose another theme.
- **`track`** is the empty part of anything that fills; **`zeros`** the leading zeros that pad a
  number, following `text.faint` ([Numbers](../design/numbers.md)); **`history`** what a widget
  remembers of past values.
- **`text.glow`** makes letters and digits bloom in their own colour, like a CRT's phosphor. At 0, the
  default, nothing is drawn at all, as even a glow of no width draws the text twice and makes it look
  heavier.

### Overrides

A document, each page and each widget can carry token values of their own (`tokens` in
`packages/schema/src/document.ts`), which the MFD applies over the theme it wears, nearest first.
`pageToken` resolves a token for a page the same way, for chrome that shows a page's colour outside
the MFD, like the logomark taking its accent. The builder doesn't edit these overrides yet.

### What isn't in a theme

- **The space between widgets is** (`gap`), as players control it like any other part of the look.
- **A screen's safe area isn't**: insets for a screen behind a frame belong to that screen, not to a
  look shared between screens (issue #66).
- **Motion isn't**, except the blink's timing ([ADR-0011](../../adrs/ADR-0011-keep-motion-fixed-and-theme-only-the-blink-in-steps-of-one.md)).
- **Hover and pressed states aren't**: MFD widgets answer a tap, not a pointer ([ADR-0014](../../adrs/ADR-0014-answer-a-tap-on-the-mfd-with-no-hover-or-pressed-state.md)). The states
  the builder's chrome needs are its own ([The brand](../design/brand.md)).
- **Nothing a player's theme sets reaches the chrome** ([ADR-0005](../../adrs/ADR-0005-share-one-token-vocabulary-with-the-brand-but-keep-players.md)).

## Open

- Whether a theme should hold layout-level choices, such as a widget's frame style, or only its look.
- Raw custom CSS in themes: issue #69.
- Editing the document's, a page's and a widget's overrides in the builder.
