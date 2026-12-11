# ADR-0039: Fire a widget's action when it's touched

Date: 2026-12-11
Knowledge: [Pressing a widget](../knowledge/widgets/pressing.md)

## Status

Accepted

## Context

On a web page, a button acts when it's released (`click`): a finger can still slide off to cancel, and
nothing fires while the page scrolls. On an MFD in a fight, a button must act the instant it's touched;
players used to physical buttons and HOTAS find acting on release laggy. An MFD page never scrolls
([ADR-0022](ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)), so there's no
scroll to tell apart from a press, and a pilot often presses two buttons at once.

The choice also touches accessibility and the keyboard. Screen readers and switch devices activate a
button with a `click` that has no pointer, and a button that takes the focus when pressed fires again
on a stray Space or Enter, which on an MFD presses something in the game.

### Approach 1: Fire on release

Use `click`, as the web does. Accessible and familiar, and a finger can slide off to cancel, but every
press waits for the finger to lift, and the press doesn't happen when the finger moves.

### Approach 2: Fire on touch

Fire on `pointerdown`, with immediate feedback, each pointer on its own. The press happens the instant
the screen is touched, and several buttons can be pressed together.

## Decision

Approach 2. An MFD answers the instant it's touched, like the physical buttons it replaces.

- Each finger fires on its own, so several widgets can be pressed at once.
- Assistive technology, which clicks without a pointer, still fires a widget.
- Pressing never gives a widget the focus, so a stray Space or Enter can't fire it again.
- Showing another page is an action too, and fires on touch.

**Exceptions:**

- Tap to engage, which isn't a widget, answers a whole tap: browsers only count one as the gesture they
  need ([Keeping the screen on](../knowledge/app/keeping-the-screen-on.md)).

## Consequences

**Benefits**

- No lag between touching and acting.
- Several buttons can be pressed at once.

**Disadvantages**

- A press can't be cancelled by sliding off, and a finger resting on the screen fires. _Mitigation:_
  dangerous actions get a guard
  ([ADR-0040](ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md), issue
  [#87](https://github.com/MFDIY/mfdiy/issues/87)).
- It departs from how web buttons behave, so ui's `Button` can't be used on the MFD. _Mitigation:_
  instruments' pressable widgets share one set of handlers (`pressHandlers`).
