---
paths:
  - 'packages/schema/src/tokens.ts'
  - 'packages/instruments/src/theme/**'
  - 'packages/builder/src/themeEditor/**'
  - 'packages/builder/src/themes/**'
  - 'apps/app/src/themes/**'
  - 'apps/app/src/routes/theme{,s}.tsx'
  - 'apps/bridge/src/themeLibrary.ts'
---

# Themes

A theme is every look on an MFD: its colours, fonts, lengths and the blink. Players choose one, make their
own and share them as files. The tokens, their tiers, types and fallbacks are `tokens` in
`packages/schema/src/tokens.ts`; see them drawn in `Theme / ThemePreview` in the instruments' Storybook.
What's particular to one part is in its doc comment, so read that before changing it; making and keeping a
player's themes is the `theme-editor` rule.

- A new token: the `add-theme-token` skill; a new standard theme: `create-standard-theme`; a font:
  `add-font`.

## The contract

- Build every look on an MFD from a token (`--mfd-*`), never a value a widget holds itself, so a theme
  reaches every widget without touching its code (ADR-0004).
- Keep a theme data, shared as JSON: it names values and never carries CSS, and a value its token doesn't
  accept never reaches the MFD, so a shared theme can't break a widget, load anything from elsewhere or
  reach the chrome. A theme may set any token, at any tier, but never adds its own.
- Keep the three tiers. **Primitive**: the palette and other raw values (fonts, lengths, the blink), the
  only tokens with values of their own, all set by every theme (ADR-0014). **Semantic**: what something
  means (`text.dim`, `status.warning`), falling back to a primitive. **Component**: one part of one widget
  (`bar.track.radius`), falling back to a token of its own part or to a semantic one.
- Make nearly everything themable, one part at a time (ADR-0006): give a part a player may change alone a
  component token following a shared one (`bar.fill.radius` → `bar.track.radius` → `radius`), so a theme
  sets few and can still change one part.
- Resolve fallbacks where a token is used, through `token()` (the `instruments` rule), never once on the
  MFD's root: there a primitive overridden on one widget wouldn't reach the tokens that follow it.
- Keep the graph layered; `tokenGraph.test.ts` holds it to this:
  - a token falls back to its own part's tokens or to the tier above, never sideways into another
    widget's;
  - each widget reads only its own component tokens; where two show the same kind of thing, each has a
    token of its own following a shared semantic one (`readout.zeros` and `bar.zeros` → `zeros`);
  - two semantic tokens don't start at the same step unless they only start out alike: a theme may give
    its background a mid tone while text on a filled warning needs the far end of the scale;
  - every token is read by something, the builder's chrome included, so a token for a feature arrives with
    it.
- Adding a token keeps the schema version. Renaming or removing one, or changing what it means, bumps
  `THEME_SCHEMA_VERSION`, with a migration in `packages/schema/src/migrations.ts`, as shared themes depend
  on the names.
- Let a profile, a page and a widget each override token values, nearest first (`pageToken` for chrome
  showing a page's colour).

## Colours

- Keep four scales of nine steps, `.1` to `.9`: `neutral`, `accent` (the theme's colour, and whatever is
  on), `warning` and `critical`. Name them by role, never by hue (ADR-0007): Amber CRT's `neutral` is
  amber. Steps count contrast away from the background, so a light theme reverses a scale rather than
  renaming it, and each step is clearly distinct from its neighbours.
- Give a colour as hex, or, for any colour that isn't a palette step, as the name of a step
  (`line: 'neutral.5'`), which then follows the step when the palette changes (ADR-0013). Keep the steps
  themselves hex, so references can't loop, and let nothing else in a theme refer to another token. Hex
  stays accepted for any colour, for a player's own changes.
- **`background`** is the MFD itself, behind its widgets and in the gaps; **`surface`** is what a widget's
  outline encloses, following the background unless a theme pairs two colours (yellow widgets on black).
  Text must read on both.
- **`accent`** marks rather than reports: the focus ring, tap to engage, a press waiting for the game.
  What's on follows it unless set.
- **Warning and critical are meanings, not hues** (ADR-0007): warning needs attention soon, critical means
  act now. Each must stand out from what's on, from the other and from the background. Critical also
  blinks.
- Let something other than colour tell them apart (ADR-0008): with `warning.fill` on, warning fills as
  critical does and may share the colour of what's lit, and critical, which blinks, may share warning's,
  so a theme can be monochrome. With reduced motion critical doesn't blink and looks like warning there;
  a player who needs reduced motion picks another theme.
- **`track`** is the empty part of anything that fills; **`zeros`** the leading zeros that pad a number;
  **`history`** what a widget remembers of past values. **`text.glow`** makes text bloom like a CRT's
  phosphor; at 0 nothing is drawn, as a glow of no width still draws the text twice, heavier.

## Lengths, padding and the blink

- Give every length (gaps, radii, line widths, corners, glows) in units, thousandths of the screen's
  shorter side (ADR-0009). A unit is about a pixel on most screens, so the numbers feel familiar, and a
  theme looks the same on a phone, on a large screen and on the canvas at any zoom.
  - The schema accepts a length only in units (`cqmin`), so a shared theme can't bring pixels back.
  - Show plain numbers in the interface, never a CSS unit. The brand theme's lengths are units too; the
    builder's own sizes stay in pixels.
  - Measure units once, against the screen: every widget is a container, so a unit measured where it's
    used would mean something else in each. The page's grid works the theme's lengths out and hands them
    to everything inside; Storybook's frames measure them the same way.
  - Let hairlines scale: a browser never rounds a non-zero border away, so an outline is one device pixel
    on a small screen and more on a large one.
  - Draw a widget outside a page on the reference screen (`packages/instruments/src/layout/referenceScreen.ts`),
    so it looks as it will on an MFD.
- Give padding as a share of the page's cell, not units, so it keeps its proportion to the widget's
  labels, which measure the cell too.
- Keep `label.case`, so players who read mixed case more easily can turn uppercase off.
- Make the blink the only motion a theme times (ADR-0010), in whole steps of one beat every MFD shares
  (`BLINK_STEPS`). `blink.on` is how long critical stays lit and `blink.fade` how long it fades into its
  wink; together they never exceed the beat, so whatever a theme or a widget picks still winks in step
  with every other blinking widget. Transitions, rolling digits and a tap's ripple take the same time on
  every MFD.

## What isn't in a theme

- The space between widgets is (`gap`): players control it like any other part of the look.
- A screen's safe area isn't: it belongs to the screen, not to a look shared between screens.
- Motion isn't, except the blink's timing (ADR-0010).
- Hover and pressed states aren't: the MFD is used by touch.
- Nothing a player's theme sets reaches the builder's chrome (ADR-0005).

## Fonts

- Bundle every font a theme can use (ADR-0011), never leaving it to the fonts a viewer has installed and
  never fetching from a CDN, as the bridge serves the app on the local network and an MFD works offline.
- Let a theme name a font (`font.text` for words, `font.numeric` for numbers), never a font stack, offered
  in a picker, never a text field. A browser fetches a font's files only when a theme wears it.
- Take a font only if it passes every check, measured in `docs/research/mfd-fonts.md`: free to bundle
  (SIL Open Font License); exactly tabular digits, as digits roll on drums, numbers are right-aligned and
  values are sized to their width, so a font whose digits are even slightly uneven is left out rather than
  made to fit; good for text and numbers both, so players can pair any two; and Latin Extended, as players
  type their own labels (Cyrillic isn't required).
- Martian Mono is the house font, the brand's too. Bundling one is the `add-font` skill: its digits'
  width and baseline in `fonts.ts`, and its own drum blur.

## Standard themes

- Ship standard themes so the theming shows from the first launch and every player has a look to start
  from. Each is in `packages/instruments/src/theme/themes.ts`, with a doc comment saying what it's after,
  listed in the order players see them.
- Name a standard theme evocatively, after what makes its light or its surface (Cherenkov, Phosphor CRT,
  Paper), never with a plain colour word. Offer a short, grouped shortlist with a recommendation, and
  avoid the game's own terms and well-known brands.
- A theme may take its colours from a manufacturer in the game, but never its name, logo, artwork or
  fonts, and is never promoted as that manufacturer's theme: it gets a name of its own, as Kitty Cat does.
- Keep a monochrome theme truly monochrome (ADR-0008): every scale is the one colour at full strength or
  dimmer, never lighter or whiter, as a lighter shade reads as another colour. Warning fills, critical is
  told from it by its blink, and a lit Light stays unfilled.
- Make every theme whole (ADR-0014): it sets every primitive itself, never built on another theme's
  values, so none changes when another does and a copy or an export is whole too.
- Take every colour of a standard theme from its palette (ADR-0013): hex only on the steps, any other
  colour names a step, as the theme editor's fields do. So each is one the theme editor could make, and a
  copy keeps working when its palette is seeded again.
- Cherenkov is the default and the net under every MFD: its values sit beneath whatever theme is worn,
  only to catch a theme file that leaves something out.
- `themes.test.ts` holds every standard theme to its checks: valid values, every primitive set, colours
  from the palette, each scale's steps clearly distinct and running away from the background, text and lit
  legends readable by WCAG contrast, and warning, critical and what's on clearly apart unless a fill or the
  blink tells them apart. The brand theme, `mfdiy`, is checked for validity only, as it isn't an MFD's.

## Which theme an MFD wears

- Never put a theme, or a pointer to one, in a profile (ADR-0012). Every choice of theme is the player's,
  kept beside the profile in their library on the bridge, so a profile shared with another player wears
  that player's themes and never depends on themes they don't have.
- A page wears its own theme, else its profile's, else Cherenkov (`shownTheme`); a theme that no longer
  exists counts as not chosen. Every device showing a profile wears the same theme: there's no choice per
  device.
