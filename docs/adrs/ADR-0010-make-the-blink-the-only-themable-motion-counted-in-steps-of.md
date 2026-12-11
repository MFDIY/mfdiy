# ADR-0010: Make the blink the only themable motion, counted in steps of one beat

Date: 2026-12-11
Knowledge: [Theme values](../knowledge/themes/values.md), [The theme contract](../knowledge/themes/contract.md), [How widgets show alerts](../knowledge/widgets/alerts.md), [Digits](../knowledge/widgets/digits.md), [Pressing a widget](../knowledge/widgets/pressing.md)

## Status

Accepted

## Context

An MFD moves in a few ways: transitions between states, digits rolling on drums, a ripple where it's
tapped, and critical blinking. If every look is a token
([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)), timing could be
too. For a while it was: a duration token, renamed and split as it went (`transition`, `digits.roll`,
then each widget's own roll), meant partly to let a CRT theme fade slowly. No theme set them, and the
CRT's fading ended up on the blink's clock instead.

The blink is different. Several widgets can be critical at once, on one screen, and if each blinks at
its own rate the screen flickers out of step, which reads as noise rather than an alarm. Yet the blink
is part of a theme's character: a phosphor flash that decays, a hard half-on flash, a soft pulse.

### Approach 1: Every duration a token, in milliseconds

Transitions, rolls and the blink all themable. Most flexible, but nothing used the freedom, and blinks
at arbitrary rates drift out of step with each other.

### Approach 2: Fixed motion, a themable blink on one beat

Transitions, rolls and the ripple take fixed times. Only the blink is themable, counted in steps of one
shared beat rather than in milliseconds.

## Decision

Approach 2. Motion takes `TRANSITION_MS` on every MFD, and a tap's ripple twice that; no theme changes
them. The blink's timing is two tokens counted in steps of one shared beat (`blink.on` and
`blink.fade`, which together never exceed the beat), so whatever a theme or a widget picks, every
blinking widget still winks in step on one clock.

**Exceptions:**

- With reduced motion, nothing blinks
  ([ADR-0008](ADR-0008-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)).

## Consequences

**Benefits**

- Every MFD moves the same way, so motion can be tuned once, by feel.
- Blinking widgets never drift out of step, whatever their themes set.
- Fewer tokens for players to understand.

**Disadvantages**

- A theme can't slow its transitions, for a CRT's sluggishness. _Mitigation:_ the blink's fade carries
  that character, and a token can come back if a theme needs one.
- Steps are a coarser control than milliseconds. _Mitigation:_ the beat has enough steps to give every
  standard theme its own blink, and the theme editor keeps the pair within it.
