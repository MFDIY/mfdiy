# ADR-0048: Suggest actions with a hosted classification model behind MFDIY's own service, which holds its key

Date: 2026-12-11
Knowledge: [Paid offerings](../knowledge/product/paid-offerings.md)

## Status

Accepted

## Context

Players struggle to remember which control does what. MFDIY's answer is a co-pilot: a widget that
offers one to three actions fitting the moment, which the player then presses. Players say in their own
words when they want suggestions ("when I'm in a dogfight and my front shield is failing, suggest
rebalancing"), as MFDIY asks them to write no code and no rules.

Jev (TypeSafe AI) is a hosted classification model: given text and a set of candidate answers, it picks
one, with a confidence, rather than writing text. Given the actions the bridge offers right now, plus
"nothing", it can't suggest an action that doesn't exist. A call of about 300 tokens costs a small
fraction of a cent, as only input is charged. Latency of a few hundred milliseconds is fine for a
suggestion a person then acts on. The question is how bridges reach the model.

### Approach 1: Players bring their own key

Each player makes an account with the model's provider and pastes a key into the bridge. No service
for MFDIY to run, but every player needs a developer account and must manage a key, the key sits on
their PC, and MFDIY can't control usage or switch models.

### Approach 2: MFDIY's service holds the key

Bridges call a service of MFDIY's, which checks the player has paid, applies a usage limit, and calls
the model with MFDIY's key.

## Decision

Approach 2. Players get the co-pilot with nothing to set up, the key never ships in the bridge or the
app, and MFDIY controls usage and cost. As the service costs money to run, the co-pilot is part of a
paid plan ([ADR-0045](ADR-0045-charge-only-people-who-earn-with-mfdiy-and-for-features-that.md)).

- **The player always presses.** The co-pilot only suggests; it never triggers an action.
- **Candidates are the actions the bridge allows right now**, plus "nothing", and suggestions show only
  above a confidence threshold.
- **It's asked when the situation changes** (debounced, at most about once a second), never per frame,
  with a compact snapshot of the relevant signals and recent events.
- **Opt-in**: game data leaves the PC only when the co-pilot is on, and the player can see exactly what
  is sent.
- The model sits behind an interface in the service, so it can be replaced.

**Exceptions:**

- Acting on the player's behalf is not part of this decision. It would need a record of its own, the
  game's terms allowing automated actions, and strict safeguards.
- Which plan holds the co-pilot is decided when plans are packaged.

## Consequences

**Benefits**

- The co-pilot works out of the box, for players who never heard of an API key.
- Credentials stay on MFDIY's servers.
- Only real, allowed actions can be suggested.

**Disadvantages**

- A service every co-pilot user depends on: it authenticates subscribers, limits usage and proxies to
  the model. _Mitigation:_ it shares infrastructure with the relay for other paid features, and the
  co-pilot is optional, so an outage never touches the MFD.
- It needs accounts and billing. _Mitigation:_ Stripe as merchant of record
  ([ADR-0047](ADR-0047-bill-through-stripe-managed-payments-with-stripe-as-merchant.md)).
- Game data passes through MFDIY's service. _Mitigation:_ opt-in, shown to the player, and the service
  keeps nothing beyond what it needs to answer.
- The model's price and latency come from its launch and may differ. _Mitigation:_ measure both before
  launch; the interface lets the model be replaced.
