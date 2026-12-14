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
`Primitives / Pressable` (Pressing, States) in the instruments' Storybook; the code starts at
`Pressable`.

## How it works

### Any widget can take an action

- A widget without a touch interaction of its own can take an action: a game action, or showing a page
  ([ADR-0016](../../adrs/ADR-0016-let-any-widget-take-an-action.md)). A widget never has one by
  default; it becomes pressable when its author gives it one.
- **One action per widget**, with no double-tap or press-and-hold variants: a function that needs
  another action gets a widget of its own, or goes on another page
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)).
- **Actions fire on touch**, not on release
  ([ADR-0039](../../adrs/ADR-0039-fire-a-widget-s-action-when-it-s-touched.md)), each finger on its own,
  a resting one too. Assistive technology still fires it, and a press never takes the focus, or a stray
  Space or Enter would fire it again.
- A pressable widget is named by the label it shows, so assistive technology can announce it.
- **Gestures on the MFD never edit it** ([Showing a profile](../app/showing-a-profile.md#edit)).
- **Actions are only input.** The game answers a press with whether it took it, never with what
  changed; that comes back through the signals. So a widget shows the state its action changes by being
  bound to it, like any data: a gear button is a Light bound to the gear signal, whose action toggles
  the gear.

### Corners show what can be pressed

On a touch screen nothing can be found by pointing at it, and pressing to find out does something in
the game. So a pressable widget shows **corners** at rest, never a hover or pressed state.

- **Every widget has a corner box**, outside its border, as in a CSS box model. A pressable widget draws
  its corners in it; one without an action keeps it empty. So the two line up, and giving a widget an
  action moves nothing.
- The corners scale with the screen, their thickness and gap set by the theme.
- **Corners follow a round widget**: the corners and the rim curve around it at the same distance, never
  rounder than twice the widget's radius, so square stays square.
- Not in the accent, which an accepted press uses.

### A press and the game's answer

All within the corner box, with nothing solid beyond it (only glows):

- **Tap:** a ripple from the touch point, clipped by the widget's border.
- **Waiting** for the game: the corner box becomes a rim with two lights chasing around it, shown only
  after a moment, so the usual quick answer doesn't flash.
- **Accepted:** the rim turns solid and fades out.
- **Refused:** the rim turns solid in its own colour and pulses a few times in the time accepted takes to fade.
- The answer shows for a moment, then the rim fades out as the corners fade back in. The corners hide
  while any rim shows.
- **Unavailable** (not connected, an unknown action, a deleted page): the corners hide, and the data
  stays, as it's still true. Pressing it shows it refused, without sending it.
- **Reduced motion:** no ripple; the rim is still, nothing pulses, and an accepted rim holds until the
  answer clears.
- **Page actions** never wait for an answer: a page button ripples and the page changes.

No theme changes the ripple's or the rim's timings
([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).

### Page buttons

Which page the MFD shows is the one state that doesn't come from the game, so **the MFD provides it as
signals** ([ADR-0017](../../adrs/ADR-0017-provide-the-page-shown-as-signals-the-mfd-provides.md)): one
on/off signal per page, on while it's shown, in a "Pages" group, named after the page. Signals the MFD
provides start with `mfd.`, which game adapters don't use.

- **A page button that marks the shown page** is a Light bound to that page's signal, with Show page as
  its action. It lights through the Light's own tokens; its corners tell it from a status light.
- Giving a page action to a Light with no data binds the page's signal too, which can still be changed.
- A Label with a page action is a page button that doesn't mark it.
- The MFD has no page tabs of its own, so a profile with more than one page needs page buttons, usually
  in a [shared subgrid](../builder/shared-subgrids.md). The starter profile's are Lights.

## Open

- **Held actions**: a game action that needs its key held would be held by the bridge for a set time,
  so a single touch still does it. Agreed, not built: a press can carry a hold, but a profile's action can't set one yet ([Connecting data](../builder/connecting-data.md)).
- **Guarded actions**, for dangerous ones: agreed, not built (issue
  [#87](https://github.com/MFDIY/mfdiy/issues/87)).
- **Feeling a press**, not only seeing it (issue [#86](https://github.com/MFDIY/mfdiy/issues/86)).
