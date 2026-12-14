---
code:
  - packages/instruments/src/widgets/steady.ts
  - packages/instruments/src/widgets/useSteadyNumber.ts
  - packages/instruments/src/widgets/useShownNumber.ts
  - packages/builder/src/properties/SteadyFields.tsx
decisions:
  - ADR-0019
---

# Steady numbers

Fast-changing values, speed in particular, are hard to read: the last digit flickers while a value holds
(jitter), and digits change faster than they can be read. Two settings steady the number shown, without
ever showing one that isn't the value's. See `Widgets/Steadying` in the instruments' Storybook; the code
starts at `useShownNumber`.

## How it works

### Two settings per input

Both are **off by default**, since how noisy a signal is differs per signal and per game. They're set
per input, like alerts, as they describe the signal rather than the widget, in the input's Steady numbers
section of the properties panel.

- **Reduce jitter by _n_**, in the signal's unit ("2 m/s"): the number shown is never more than _n_ from
  the value. Switched on, it starts from the signal's own guess, from the adapter, which knows roughly
  how noisy each signal is, so most players only switch it on.
- **Max updates per second, _n_:** a new number at most _n_ times a second, always the latest when it's
  time.

### Reduce jitter: an adaptive deadband and a ratchet

([ADR-0019](../../adrs/ADR-0019-steady-a-number-with-an-adaptive-deadband-and-a-ratchet.md))

- **The deadband adapts to the jitter**: the number shown changes only once the value has moved further
  than its usual jitter, up to _n_. A noisy signal gets the whole limit, a quiet one hardly any, so it
  stays close to the value. A fixed deadband wide enough for the jitter moves a slow climb in jumps.
- **A ratchet.** A number that keeps moving the way it last moved changes as soon as it has moved one
  digit, so a slow climb counts up (400, 401, 402) instead of stepping by the deadband. Only turning back
  needs the deadband, as jitter turns back and forth.

### What it never does

- **Never averages or smooths**: that lags exactly when it matters, and shows a number that isn't the
  current one.
- **Alerts are judged on the value itself**, never on the number shown, so warning and critical come on
  at once. The Steady numbers section of the properties panel says so.
- **A Bar's fill always follows the value itself**; only its number is steadied.

### One way for every widget

Every widget that shows a value as a number steadies it the same way, so the Readout and the Bar can't
drift apart. Steadying happens before a number is formatted, never in the drums, which only draw the
number they're given ([Digits](digits.md)).
