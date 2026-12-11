# ADR-0019: Steady a number with an adaptive deadband and a ratchet

Date: 2026-12-11
Knowledge: [Steady numbers](../knowledge/widgets/steady-numbers.md)

## Status

Accepted

## Context

Fast-changing values are hard to read on an MFD. Speed is the worst: its last digit flickers while the
value holds, as the game's telemetry jitters, and its digits change faster than anyone can read them.
How noisy a signal is differs per signal and per game, and a player glancing mid-flight needs the
number shown to be the value now, above all when it's changing quickly or crossing an alert level.

The usual fix for a noisy number is to smooth it. MFDIY compared the options on the same live values
(`Widgets/Steadying`): the simulator's speed, a slow climb with 1.6 m/s of jitter, and the same climb
without.

### Approach 1: Averaging or smoothing

Show a moving average of the value. It hides jitter, but lags exactly when it matters, as the value
moves fast, and shows a number that isn't the current one.

### Approach 2: A fixed deadband

Change the number shown only once the value moves further than a set amount from it. Wide enough for
the jitter, it moves a slow climb in jumps; narrower, it only slows the flicker down.

### Approach 3: An adaptive deadband with a ratchet

Measure how far the value strays from its own trend, and change the number only once it has moved
further than that; up to a limit the player sets. A number that keeps moving the way it last moved
changes as soon as it has moved one digit; only turning back needs the deadband, as jitter turns back
and forth.

## Decision

Approach 3, which felt best on all three values: a noisy signal gets the whole limit, a quiet one
hardly any, and a slow climb counts up digit by digit. It's **Reduce jitter by _n_**, beside **Max
updates per second**, both set per input and off by default. Never averaging: the number shown is
never more than _n_ from the value, alerts are judged on the value itself, and a Bar's fill follows
the value.

**Exceptions:**

- Fewer digits while moving fast (rounding to tens) was ruled out, as it hides the digits a player is
  reading.

## Consequences

**Benefits**

- A held value stops flickering, and a moving one still counts.
- Warning and critical come on at once, whatever the number shown.
- A quiet signal is barely changed.

**Disadvantages**

- Two more settings on every number input. _Mitigation:_ off by default, and switched on they start
  from the adapter's guess for the signal, so most players only switch them on.
- The number shown can differ from the value. _Mitigation:_ never by more than the limit the player
  set, and never by lag.
