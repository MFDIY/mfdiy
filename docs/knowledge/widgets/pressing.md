---
code:
  - packages/instruments/src/primitives/Pressable.tsx
  - packages/instruments/src/primitives/Pressable.css.ts
  - packages/instruments/src/primitives/CornerBox.tsx
  - packages/instruments/src/primitives/pressHandlers.ts
  - packages/schema/src/pageSignals.ts
decisions:
  - ADR-0016
  - ADR-0017
  - ADR-0039
  - ADR-0040
---

# Pressing a widget

How a widget takes an action, shows that it can, and shows the game's answer. See
`Primitives / Pressable` (Pressing, States) in the instruments' Storybook.

## How it works

### Any widget can take an action

- A widget without a touch interaction of its own can take an action: a game action, or showing a
  page ([ADR-0016](../../adrs/ADR-0016-let-any-widget-take-an-action.md)). A widget never has one by
  default; it becomes pressable when its author gives it one.
- **One action per widget**, with no double-tap or press-and-hold variants: a function that needs
  another action gets a widget of its own, or goes on another page
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)).
- **Actions fire on touch** (`pressHandlers`), not on release
  ([ADR-0039](../../adrs/ADR-0039-fire-a-widget-s-action-when-it-s-touched.md)). Each finger fires on
  its own, so several widgets can be pressed at once, and a finger resting on the screen fires too.
  Assistive technology, which clicks without a pointer, still fires it, and a press never gives the
  widget the focus, or a stray Space or Enter would fire it again.
- A pressable widget is named by the label it shows (`label` on `Pressable`), so assistive technology
  can announce it.
- **Gestures on the MFD never edit it**: editing takes the Edit button
  ([Showing a profile](../app/showing-a-profile.md#edit)).
- **Actions are only input.** The game answers a press with whether it took it (`action-result`),
  never with what changed; that comes back through the signals. So a widget shows the state its action
  changes by being bound to it, like any data: a gear button is a Light bound to the gear signal, whose
  action toggles the gear.

### Corners show what can be pressed

On a touch screen nothing can be found by pointing at it, and pressing to find out does something in
the game. So a pressable widget shows **corners** at rest: a fixed look, never a hover or pressed
state, which touch doesn't have (the theme contract has none).

- **Every widget has a corner box**, as in a CSS box model: corner box, then border, then padding. A
  pressable widget draws its corners in it; one without an action keeps it empty (`CornerBox`). So the
  two line up, and giving a widget an action moves nothing.
- The corners' thickness and their gap from the border are theme tokens (`corner.width`,
  `corner.gap`), in the theme's units; their arms are a share of the page's cell. So the corner box
  scales with the screen. Their colour is `press.cue`.
- **Corners follow a round widget**: the corners and the rim curve around it at the same distance,
  never rounder than twice the widget's radius, so square stays square.
- Not in the accent: it can't be told apart from an accepted press.

### A press and the game's answer

All within the corner box, with nothing solid beyond it (only glows):

- **Tap:** a ripple from the touch point (`press.ripple`), clipped by the widget's border. Every widget clips its
  content there.
- **Waiting** for the game: the corner box becomes a rim with two lights chasing around it
  (`press.pending`), shown only after a moment, so the usual quick answer doesn't flash.
- **Accepted:** the rim turns solid in `press.accepted` and fades out.
- **Refused:** the rim turns solid in `press.failed` and pulses three times in the time accepted takes
  to fade.
- The answer shows for a moment, then the rim fades out as the corners fade back in. The corners hide
  while any rim shows.
- **Unavailable** (not connected, not in the game's list of actions, a deleted page): the corners hide,
  while the widget's data stays as it is, since it's still true. Pressing it shows it refused, without
  sending it.
- **Reduced motion:** no ripple; the rim is still, nothing pulses, and an accepted rim holds until the
  answer clears.
- **Page actions** never wait for an answer: a page button ripples and the page changes. A page button
  sets `aria-current` while its page is shown (`current`), which changes nothing visible; its Light's
  binding shows it.

The ripple takes twice `TRANSITION_MS`; the rim has fixed timings of its own (in `Pressable.css.ts`).
No theme changes either
([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).

### Page buttons

Which page the MFD shows is the one state that doesn't come from the game, so **the MFD provides it
as signals** ([ADR-0017](../../adrs/ADR-0017-provide-the-page-shown-as-signals-the-mfd-provides.md)):
one on/off signal per page, on while it's shown, `mfd.page.<id>`, in a "Pages" group, named after the
page (`pageSignals`). Signals the MFD provides start with `mfd.`, which game adapters don't use.

- **A page button that marks the shown page** is a Light bound to that page's signal, with Show page
  as its action. It lights through the Light's own tokens; its corners tell it from a status light.
- Giving a page action to a widget whose input asks for it (`pageShown`, the Light's) while it has no
  data binds the page's signal too, which can still be changed.
- A Label with a page action is a page button that doesn't mark it.
- The MFD has no page tabs of its own, so a profile with more than one page needs page buttons, usually
  in a [shared subgrid](../builder/shared-subgrids.md). The starter profile's are Lights.

## Open

- **Held actions**: a game action that needs its key held would be held by the bridge for a set time,
  so a single touch still does it. Agreed, not built: neither a profile's action nor a press carries a
  hold yet ([Connecting data](../builder/connecting-data.md)).
- **Guarded actions**, for dangerous ones: agreed, not built (issue
  [#87](https://github.com/MFDIY/mfdiy/issues/87)).
- **Feeling a press**, not only seeing it (issue [#86](https://github.com/MFDIY/mfdiy/issues/86)).
