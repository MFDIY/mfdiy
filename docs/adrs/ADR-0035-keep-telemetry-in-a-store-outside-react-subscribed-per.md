# ADR-0035: Keep telemetry in a store outside React, subscribed per signal

Date: 2026-12-11
Knowledge: [The protocol](../knowledge/bridge/protocol.md)

## Status

Accepted

## Context

The game sends its telemetry about 20 times a second, and an MFD may show dozens of widgets, each
bound to a few signals. Most frames change only some signals. In React, wherever the values live
decides what re-renders: on a phone or an old tablet, re-rendering every widget 20 times a second costs
battery and frames, and makes animations such as the drums and history traces stutter.

The values also outlive any one component: the connection, the history of each number, and the
library share one WebSocket, which must keep running while pages and editors come and go.

### Approach 1: Values in React state

Keep the latest frame in a context or state at the top of the app, and let widgets read from it. It's
the usual React pattern and simple to write, but every frame changes the value the whole tree reads,
so every widget re-renders, bound to a changed signal or not.

### Approach 2: An external store, subscribed per signal

Keep the connection and the values in a plain class outside React. Widgets subscribe to the signals
they're bound to with `useSyncExternalStore`, and a frame notifies only the subscribers of signals
whose values changed.

## Decision

Approach 2. Only widgets bound to a changed signal re-render, so the cost of a frame follows what
changed, not how many widgets a page has.

- `TelemetryStore` holds the connection, the values and their histories, outside React; the library's
  store shares its connection.
- Widgets subscribe per signal, and a subscription returns the same values until one of them changes.

## Consequences

**Benefits**

- A frame that changes one signal re-renders only the widgets bound to it.
- The connection, values and histories survive navigation between pages and the editor.
- The store can be tested without React.

**Disadvantages**

- A second pattern beside React state, which contributors must learn. _Mitigation:_ it's confined to
  the telemetry and library stores, behind hooks.
- Subscriptions must return stable values, or React re-renders anyway. _Mitigation:_ the store caches
  each selection until one of its signals changes.
