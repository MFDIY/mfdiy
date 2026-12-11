# ADR-0040: Give a widget one action, and let the bridge hold the game's key

Date: 2026-12-11
Knowledge: [Pressing a widget](../knowledge/widgets/pressing.md), [Signals and sources](../knowledge/bridge/signals-and-sources.md), [Connecting data and alerts](../knowledge/builder/connecting-data.md)

## Status

Accepted

## Context

Players come from HOTAS sticks and throttles, which have too few buttons, so each one does several
things: a press, a hold, a double press. Players memorise these, and the same habit could carry over to
the MFD. But an MFD has screen space, and dedicated, labelled buttons are its point: a player shouldn't
have to remember what a long press does. Some game actions do need a key held for a while, though, and
some are dangerous to fire by mistake.

### Approach 1: Several gestures per widget

Let a widget fire one action on a tap, another on a hold, a third on a double tap, as HOTAS do. Fewer
widgets for more functions, but it brings back the memorising MFDIY exists to end, and a hold or a
double tap is slow and unreliable in a fight.

### Approach 2: One action per widget, holds made by the bridge

A widget fires at most one action, on a single touch. An action that needs a key held is set up in the
builder to hold for a time, and the bridge holds the game's key that long (`holdMs`). A dangerous action
uses a guarded button, the cockpit idiom: the first touch lifts a cover, a second fires, and the cover
closes by itself after a few seconds.

## Decision

Approach 2. Every interaction stays a simple tap, while held and dangerous actions are still possible. A
function that needs another action gets a widget of its own, or goes on another page.

- An action says whether the game lets it be held. A profile's action is to carry its hold time and
  whether it's guarded, and a press its hold, which the bridge performs.
- Gestures on the MFD never edit it; editing is a deliberate control
  ([ADR-0026](ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)).

**Exceptions:**

- Guarded buttons: agreed, not built (issue [#87](https://github.com/MFDIY/mfdiy/issues/87)).
- Holds: agreed, not built beyond the protocol. Whether any allowed game action needs one is known only
  once the bridge connects to the game ([Connecting data](../knowledge/builder/connecting-data.md)).

## Consequences

**Benefits**

- Every widget does one thing, which its label says.
- Held actions need no held finger.
- Dangerous actions can be guarded without a hold or a double tap.

**Disadvantages**

- More widgets for the same functions. _Mitigation:_ pages and shared subgrids give room for them.
- The bridge must hold keys for the game. _Mitigation:_ the hold is capped in the protocol.
