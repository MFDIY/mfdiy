# ADR-0016: Let any widget take an action

Date: 2026-12-11
Knowledge: [Pressing a widget](../knowledge/widgets/pressing.md), [Widget types](../knowledge/widgets/widget-types.md), [The Light](../knowledge/widgets/light.md), [The Label](../knowledge/widgets/label.md)

## Status

Accepted

## Context

Players press things on their MFD: a key that toggles the gear, a button that shows another page, a
key with only a legend for an action the game doesn't report. Most of these also show a state: the gear
is down, decoupled is on, this page is the one shown.

Two conventions point one way. On real MFDs, the bezel's keys are separate from the screen, and the
screen only labels them. In interface kits, a button is a component of its own. MFDIY runs on a touch
screen, with no bezel, so its buttons are on the screen.

The game shapes the rest. It answers a press only with whether it took the action (`action-result`),
never with what changed; what changed comes back through the signals, like any data. So a button that
shows its state has to be bound to a signal anyway.

### Approach 1: A Button widget

A widget type of its own, with a legend and an action. Familiar, but a button that shows a state (a
lit push-button, a page button lit while its page is shown) then needs a pressable twin of every type
that shows one: a Light that can be pressed, a Readout that can be pressed.

### Approach 2: Pressing apart from the type

A widget type is defined by how it shows its signal (a light, a number, a bar), and pressing is
separate: any widget without a touch interaction of its own can take an action. A Label with an action
is a button; a Light with one is a lit push-button.

## Decision

Approach 2. One set of types covers every kind of button, and a pressed widget's state always comes
from the game's signals, as the game's answer can't carry it. An action is never set by default: a
widget becomes pressable only when its author gives it one. Hold and guard are options of the action,
so every pressable widget has them.

**Exceptions:**

- Widgets with a touch interaction of their own (sliders, knobs, XY pads, lists that page) can't take
  an action.
- There is no Button widget, and no migration from the one built before: nothing was live, so a saved
  profile that used it shows it as unknown.

## Consequences

**Benefits**

- No pressable twins: a new type can be pressed from the start.
- A button shows the game's real state, never a guess from the press.
- The properties panel has one Action tab for every widget.

**Disadvantages**

- On a touch screen, nothing shows what can be pressed by pointing at it. _Mitigation:_ a pressable
  widget shows corners at rest ([Pressing a widget](../knowledge/widgets/pressing.md)).
- Giving a widget an action mustn't move its contents. _Mitigation:_ every widget keeps a corner box,
  empty without an action.
- A stateless action has no state to show. _Mitigation:_ a Label is its key, never lit.
